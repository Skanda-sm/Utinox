"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { db, hashPassword, verifyPassword } = require("./db");

// Minimal .env loader (no external dependency)
(function loadEnv() {
  for (const envPath of [path.join(__dirname, ".env"), path.resolve(__dirname, "..", ".env")]) {
    if (!fs.existsSync(envPath)) continue;
    const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      if (!(key in process.env)) process.env[key] = val;
    }
  }
})();

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "0.0.0.0";
const NODE_ENV = process.env.NODE_ENV || "development";
const SELLER_STATE = (process.env.SELLER_STATE || "Karnataka").toLowerCase();
const RZP_KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const RZP_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const RZP_WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || "";
const HAS_LIVE_RZP = Boolean(RZP_KEY_ID && RZP_KEY_SECRET);

// Ephemeral strong fallback in dev only if SESSION_SECRET is unset
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString("hex");

const FRONTEND_DIR = path.resolve(__dirname, "..", "frontend");
const UPLOADS_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

// Sliding window IP rate limiter
const rateBuckets = new Map();
function isRateLimited(bucketKey, maxHits, windowMs) {
  const now = Date.now();
  const hits = (rateBuckets.get(bucketKey) || []).filter((ts) => now - ts < windowMs);
  hits.push(now);
  rateBuckets.set(bucketKey, hits);
  return hits.length > maxHits;
}

function getClientIp(req) {
  return (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").toString().split(",")[0].trim();
}

// Signed Admin Session Cookies
function signSession(payload) {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function verifySession(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", SESSION_SECRET).update(data).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const map = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx === -1) return;
    map[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  });
  return map;
}

function getAuthUser(req) {
  const cookies = parseCookies(req);
  return verifySession(cookies.ultinox_session);
}

function recordAudit(actorEmail, action, entityType, entityId, details, ip) {
  try {
    db.prepare(
      "INSERT INTO audit_logs (actor_email, action, entity_type, entity_id, details_json, ip, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(actorEmail, action, entityType, String(entityId || ""), JSON.stringify(details || {}), ip || "", new Date().toISOString());
  } catch {
    // Audit insert failure should never expose internals
  }
}

function applySecurityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' https://checkout.razorpay.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob:",
      "connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com",
      "frame-src https://api.razorpay.com https://checkout.razorpay.com"
    ].join("; ")
  );
}

function sendJson(res, status, data, extraHeaders = {}) {
  applySecurityHeaders(res);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(JSON.stringify(data));
}

function readRawBody(req, maxBytes = 6 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error("PAYLOAD_TOO_LARGE"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function readJsonBody(req, maxBytes = 6 * 1024 * 1024) {
  const buf = await readRawBody(req, maxBytes);
  if (!buf.length) return {};
  return JSON.parse(buf.toString("utf8"));
}

function sanitizeText(val, max = 300) {
  return String(val || "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, max);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  return /^[+\d\s()-]{8,18}$/.test(phone);
}

// Compute Razorpay order (live HTTP call if keys configured, else signed sandbox order)
async function createPaymentOrder(amountPaise, receipt, notes) {
  if (HAS_LIVE_RZP) {
    const auth = Buffer.from(`${RZP_KEY_ID}:${RZP_KEY_SECRET}`).toString("base64");
    const resp = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt,
        notes
      })
    });
    if (!resp.ok) {
      const txt = await resp.text();
      throw new Error("Razorpay order creation failed: " + txt);
    }
    const order = await resp.json();
    return { mode: "razorpay", keyId: RZP_KEY_ID, razorpayOrderId: order.id, amountPaise: order.amount };
  }

  const sandboxOrderId = "order_sim_" + crypto.randomBytes(7).toString("hex");
  return { mode: "sandbox", keyId: "rzp_test_sandbox", razorpayOrderId: sandboxOrderId, amountPaise };
}

function verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, signature) {
  const secret = HAS_LIVE_RZP ? RZP_KEY_SECRET : SESSION_SECRET;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
  const a = Buffer.from(String(signature || ""));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Check safe static paths (serves frontend/ + backend/uploads/ only; blocks backend source/DB/.env)
const BLOCKED_ROOT_FILES = new Set(["server.js", "db.js", ".env", ".env.example", ".gitignore", "package.json", "package-lock.json"]);
function serveStatic(req, res, urlPath) {
  let cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  if (cleanPath === "/") cleanPath = "/index.html";
  if (cleanPath === "/admin") cleanPath = "/admin.html";

  // Serve generated SVG favicon transparently so Chrome never throws 404
  if (cleanPath === "/favicon.ico") {
    applySecurityHeaders(res);
    res.writeHead(200, { "Content-Type": "image/svg+xml" });
    res.end(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#040507"/><path d="M16 44L32 14l16 30-16-9z" fill="#2f74ff"/></svg>'
    );
    return;
  }

  const rel = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, "").replace(/^[/\\]+/, "");
  const firstSegment = rel.split(path.sep)[0];
  if (firstSegment === "data" || firstSegment === "backend" || firstSegment.startsWith(".") || BLOCKED_ROOT_FILES.has(rel)) {
    return sendJson(res, 403, { error: "Forbidden" });
  }

  let baseDir = FRONTEND_DIR;
  let targetRel = rel;
  if (firstSegment === "uploads") {
    baseDir = UPLOADS_DIR;
    targetRel = rel.slice("uploads".length).replace(/^[/\\]+/, "");
  }

  const fullPath = path.resolve(baseDir, targetRel);
  if (!fullPath.startsWith(baseDir + path.sep)) {
    return sendJson(res, 403, { error: "Forbidden" });
  }

  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    return sendJson(res, 404, { error: "Not found" });
  }

  const ext = path.extname(fullPath).toLowerCase();
  applySecurityHeaders(res);
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    "Cache-Control": [".html", ".css", ".js"].includes(ext) ? "no-store" : "public, max-age=3600"
  });
  fs.createReadStream(fullPath).pipe(res);
}

// ============================================================================
// HTTP REQUEST ROUTER
// ============================================================================
const server = http.createServer(async (req, res) => {
  try {
    const ip = getClientIp(req);
    const urlObj = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const pathname = urlObj.pathname;
    const method = req.method || "GET";

    // Reject cross-origin writes on API routes except Razorpay webhooks
    if (pathname.startsWith("/api/") && pathname !== "/api/webhooks/razorpay" && ["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      const origin = req.headers.origin;
      const hostHdr = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
      if (origin && hostHdr) {
        try {
          const originHost = new URL(origin).hostname;
          const expectedHost = hostHdr.split(":")[0];
          if (originHost !== expectedHost) {
            return sendJson(res, 403, { error: "Origin mismatch rejected" });
          }
        } catch {
          return sendJson(res, 403, { error: "Invalid origin header" });
        }
      }
    }

    // ----------------------------------------------------------------------
    // PUBLIC STOREFRONT APIs
    // ----------------------------------------------------------------------
    if (method === "GET" && pathname === "/api/health") {
      return sendJson(res, 200, { ok: true, mode: HAS_LIVE_RZP ? "razorpay_live" : "razorpay_sandbox" });
    }

    if (method === "GET" && pathname === "/api/catalog") {
      const products = db
        .prepare("SELECT id, sku, name, category, badge, price_paise, gst_rate, stock_qty, weight_grams, dimensions_cm, primary_image, gallery_json, specs_json, summary FROM products WHERE is_published = 1 ORDER BY id ASC")
        .all()
        .map((p) => ({
          ...p,
          gallery: JSON.parse(p.gallery_json || "[]"),
          specs: JSON.parse(p.specs_json || "{}")
        }));

      const courses = db
        .prepare("SELECT id, code, title, level, duration, schedule, venue, max_seats, booked_seats, fee_paise, gst_rate, cover_image, syllabus_json, summary FROM courses WHERE is_published = 1 ORDER BY id ASC")
        .all()
        .map((c) => ({
          ...c,
          seats_left: Math.max(0, c.max_seats - c.booked_seats),
          syllabus: JSON.parse(c.syllabus_json || "[]")
        }));

      const rdProjects = db
        .prepare("SELECT id, title, stage, eta, tag, image, summary FROM rd_projects WHERE is_published = 1 ORDER BY id ASC")
        .all();

      return sendJson(res, 200, {
        paymentMode: HAS_LIVE_RZP ? "razorpay" : "sandbox",
        razorpayKeyId: HAS_LIVE_RZP ? RZP_KEY_ID : "rzp_test_sandbox",
        categories: ["RC Trainer Aircraft", "Trainer Drone", "4D RC Aerobatic", "FPV Drone"],
        products,
        courses,
        rdProjects
      });
    }

    if (method === "POST" && pathname === "/api/queries") {
      if (isRateLimited(`q:${ip}`, 10, 60_000)) return sendJson(res, 429, { error: "Too many enquiries. Wait a minute." });
      const body = await readJsonBody(req);
      const track = sanitizeText(body.track, 40);
      const name = sanitizeText(body.name, 100);
      const email = sanitizeText(body.email, 120).toLowerCase();
      const phone = sanitizeText(body.phone, 24);
      const message = sanitizeText(body.message, 1500);
      if (!["General", "R&D Solutions", "Training", "Sales", "Other"].includes(track)) {
        return sendJson(res, 400, { error: "Invalid enquiry track" });
      }
      if (!name || !isValidEmail(email) || !isValidPhone(phone) || !message) {
        return sendJson(res, 400, { error: "Complete all required contact fields properly" });
      }
      if (body.consentAccepted !== true) {
        return sendJson(res, 400, { error: "DPDP Act consent is required" });
      }

      const info = db
        .prepare(
          "INSERT INTO queries (track, name, email, phone, message, status, consent_version, created_at) VALUES (?, ?, ?, ?, ?, 'NEW', 'DPDP-2026-v1', ?)"
        )
        .run(track, name, email, phone, message, new Date().toISOString());

      return sendJson(res, 201, { ok: true, id: Number(info.lastInsertRowid), track });
    }

    // Checkout: Server authoritative INR prices, GST split, atomic stock decrement
    if (method === "POST" && pathname === "/api/orders/checkout") {
      if (isRateLimited(`ord:${ip}`, 12, 60_000)) return sendJson(res, 429, { error: "Rate limit exceeded" });
      const body = await readJsonBody(req);
      const items = Array.isArray(body.items) ? body.items : [];
      const buyer = body.buyer || {};
      if (!items.length || items.length > 20) return sendJson(res, 400, { error: "Cart is empty" });
      if (body.consentAccepted !== true) return sendJson(res, 400, { error: "Consent confirmation is required" });

      const buyerName = sanitizeText(buyer.name, 100);
      const buyerEmail = sanitizeText(buyer.email, 120).toLowerCase();
      const buyerPhone = sanitizeText(buyer.phone, 24);
      const address = sanitizeText(buyer.address, 240);
      const city = sanitizeText(buyer.city, 80);
      const state = sanitizeText(buyer.state, 80);
      const pincode = sanitizeText(buyer.pincode, 10);
      const gstin = sanitizeText(buyer.gstin, 20).toUpperCase();

      if (!buyerName || !isValidEmail(buyerEmail) || !isValidPhone(buyerPhone) || !address || !city || !state || !/^\d{6}$/.test(pincode)) {
        return sendJson(res, 400, { error: "Enter valid full name, email, phone, street address, city, state, and 6-digit pincode" });
      }

      let subtotalPaise = 0;
      let gstPaise = 0;
      let totalWeight = 0;
      const snapshot = [];

      db.exec("BEGIN IMMEDIATE");
      try {
        for (const reqItem of items) {
          const sku = sanitizeText(reqItem.sku, 40);
          const qty = Math.floor(Number(reqItem.qty));
          if (!sku || !Number.isFinite(qty) || qty < 1 || qty > 10) {
            throw Object.assign(new Error("Invalid item quantity"), { status: 400 });
          }
          const prod = db.prepare("SELECT * FROM products WHERE sku = ? AND is_published = 1").get(sku);
          if (!prod) throw Object.assign(new Error(`Product ${sku} not found`), { status: 404 });
          if (prod.stock_qty < qty) {
            throw Object.assign(new Error(`Insufficient stock for ${prod.name} (${prod.stock_qty} left)`), { status: 409 });
          }

          db.prepare("UPDATE products SET stock_qty = stock_qty - ?, updated_at = ? WHERE id = ?").run(
            qty,
            new Date().toISOString(),
            prod.id
          );

          const lineSub = prod.price_paise * qty;
          const lineGst = Math.round((lineSub * prod.gst_rate) / 100);
          subtotalPaise += lineSub;
          gstPaise += lineGst;
          totalWeight += prod.weight_grams * qty;

          snapshot.push({
            sku: prod.sku,
            name: prod.name,
            qty,
            unit_price_paise: prod.price_paise,
            gst_rate: prod.gst_rate,
            line_total_paise: lineSub + lineGst
          });
        }

        const shippingPaise = subtotalPaise >= 2500000 ? 0 : Math.max(25000, Math.ceil(totalWeight / 1000) * 18000);
        const totalPaise = subtotalPaise + gstPaise + shippingPaise;
        const gstType = state.toLowerCase() === SELLER_STATE ? "CGST+SGST" : "IGST";
        const orderNumber = "ULT-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + crypto.randomBytes(3).toString("hex").toUpperCase();

        const pOrder = await createPaymentOrder(totalPaise, orderNumber, { type: "hardware", gstType });

        db.prepare(`
          INSERT INTO orders
          (order_number, razorpay_order_id, payment_status, fulfillment_status, subtotal_paise, gst_paise, shipping_paise, total_paise, gst_type, buyer_name, buyer_email, buyer_phone, shipping_address, city, state, pincode, buyer_gstin, consent_version, items_snapshot_json, created_at)
          VALUES (?, ?, 'CREATED', 'PENDING', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DPDP-2026-v1', ?, ?)
        `).run(
          orderNumber,
          pOrder.razorpayOrderId,
          subtotalPaise,
          gstPaise,
          shippingPaise,
          totalPaise,
          gstType,
          buyerName,
          buyerEmail,
          buyerPhone,
          address,
          city,
          state,
          pincode,
          gstin,
          JSON.stringify(snapshot),
          new Date().toISOString()
        );
        db.exec("COMMIT");

        // In Sandbox mode, server pre-signs an order-scoped token so simulated verify still exercises real HMAC verification
        const sandboxSignatureToken =
          pOrder.mode === "sandbox"
            ? crypto.createHmac("sha256", SESSION_SECRET).update(`${pOrder.razorpayOrderId}|pay_sim_${orderNumber}`).digest("hex")
            : undefined;

        return sendJson(res, 201, {
          ok: true,
          kind: "order",
          orderNumber,
          razorpayOrderId: pOrder.razorpayOrderId,
          keyId: pOrder.keyId,
          mode: pOrder.mode,
          subtotalPaise,
          gstPaise,
          shippingPaise,
          totalPaise,
          gstType,
          sandboxPaymentId: pOrder.mode === "sandbox" ? `pay_sim_${orderNumber}` : undefined,
          sandboxSignature: sandboxSignatureToken
        });
      } catch (err) {
        db.exec("ROLLBACK");
        return sendJson(res, err.status || 500, { error: err.message || "Checkout error" });
      }
    }

    // Course Seat Reservation + Payment Order
    if (method === "POST" && pathname === "/api/courses/book") {
      if (isRateLimited(`crs:${ip}`, 12, 60_000)) return sendJson(res, 429, { error: "Rate limit exceeded" });
      const body = await readJsonBody(req);
      const courseId = Number(body.courseId);
      const studentName = sanitizeText(body.name, 100);
      const studentEmail = sanitizeText(body.email, 120).toLowerCase();
      const studentPhone = sanitizeText(body.phone, 24);
      if (!Number.isInteger(courseId) || !studentName || !isValidEmail(studentEmail) || !isValidPhone(studentPhone)) {
        return sendJson(res, 400, { error: "Complete valid student booking details" });
      }
      if (body.consentAccepted !== true) return sendJson(res, 400, { error: "DPDP consent required" });

      db.exec("BEGIN IMMEDIATE");
      try {
        const crs = db.prepare("SELECT * FROM courses WHERE id = ? AND is_published = 1").get(courseId);
        if (!crs) throw Object.assign(new Error("Course not found"), { status: 404 });
        if (crs.booked_seats >= crs.max_seats) throw Object.assign(new Error("Batch is full"), { status: 409 });

        db.prepare("UPDATE courses SET booked_seats = booked_seats + 1, updated_at = ? WHERE id = ?").run(
          new Date().toISOString(),
          crs.id
        );

        const totalPaise = crs.fee_paise + Math.round((crs.fee_paise * crs.gst_rate) / 100);
        const bookingRef = "CRS-" + crypto.randomBytes(3).toString("hex").toUpperCase();
        const pOrder = await createPaymentOrder(totalPaise, bookingRef, { type: "course", code: crs.code });

        db.prepare(`
          INSERT INTO course_bookings
          (booking_ref, course_id, razorpay_order_id, payment_status, amount_paise, student_name, student_email, student_phone, consent_version, created_at)
          VALUES (?, ?, ?, 'CREATED', ?, ?, ?, ?, 'DPDP-2026-v1', ?)
        `).run(bookingRef, crs.id, pOrder.razorpayOrderId, totalPaise, studentName, studentEmail, studentPhone, new Date().toISOString());
        db.exec("COMMIT");

        const sandboxPaymentId = pOrder.mode === "sandbox" ? `pay_sim_${bookingRef}` : undefined;
        const sandboxSignature =
          pOrder.mode === "sandbox"
            ? crypto.createHmac("sha256", SESSION_SECRET).update(`${pOrder.razorpayOrderId}|${sandboxPaymentId}`).digest("hex")
            : undefined;

        return sendJson(res, 201, {
          ok: true,
          kind: "course",
          bookingRef,
          courseTitle: crs.title,
          razorpayOrderId: pOrder.razorpayOrderId,
          keyId: pOrder.keyId,
          mode: pOrder.mode,
          totalPaise,
          sandboxPaymentId,
          sandboxSignature
        });
      } catch (err) {
        db.exec("ROLLBACK");
        return sendJson(res, err.status || 500, { error: err.message || "Booking failed" });
      }
    }

    // HMAC Payment Signature Verification (Server Authoritative)
    if (method === "POST" && pathname === "/api/payments/verify") {
      const body = await readJsonBody(req);
      const { kind, razorpayOrderId, razorpayPaymentId, razorpaySignature } = body;
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return sendJson(res, 400, { error: "Missing payment verification fields" });
      }
      if (!verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)) {
        return sendJson(res, 400, { error: "Invalid payment HMAC signature" });
      }

      if (kind === "course") {
        const booking = db.prepare("SELECT * FROM course_bookings WHERE razorpay_order_id = ?").get(razorpayOrderId);
        if (!booking) return sendJson(res, 404, { error: "Booking not found" });
        db.prepare("UPDATE course_bookings SET payment_status = 'PAID', razorpay_payment_id = ? WHERE id = ?").run(
          razorpayPaymentId,
          booking.id
        );
        return sendJson(res, 200, { ok: true, status: "PAID", receiptRef: booking.booking_ref, amountPaise: booking.amount_paise });
      }

      const order = db.prepare("SELECT * FROM orders WHERE razorpay_order_id = ?").get(razorpayOrderId);
      if (!order) return sendJson(res, 404, { error: "Order not found" });
      db.prepare("UPDATE orders SET payment_status = 'PAID', razorpay_payment_id = ? WHERE id = ?").run(
        razorpayPaymentId,
        order.id
      );
      return sendJson(res, 200, {
        ok: true,
        status: "PAID",
        orderNumber: order.order_number,
        totalPaise: order.total_paise,
        gstPaise: order.gst_paise,
        gstType: order.gst_type,
        items: JSON.parse(order.items_snapshot_json || "[]")
      });
    }

    // Raw-body Idempotent Razorpay Webhook (R-001, R-002, R-003)
    if (method === "POST" && pathname === "/api/webhooks/razorpay") {
      if (!RZP_WEBHOOK_SECRET) return sendJson(res, 503, { error: "Webhook secret not configured" });
      const rawBuf = await readRawBody(req);
      const sigHeader = String(req.headers["x-razorpay-signature"] || "");
      const expected = crypto.createHmac("sha256", RZP_WEBHOOK_SECRET).update(rawBuf).digest("hex");
      const a = Buffer.from(sigHeader);
      const b = Buffer.from(expected);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return sendJson(res, 401, { error: "Invalid webhook signature" });
      }

      const event = JSON.parse(rawBuf.toString("utf8"));
      const eventId = String(req.headers["x-razorpay-event-id"] || event.created_at + ":" + (event.event || ""));
      try {
        db.prepare("INSERT INTO webhook_events (provider, event_id, event_type, payload_json, processed_at) VALUES ('razorpay', ?, ?, ?, ?)").run(
          eventId,
          String(event.event || "unknown"),
          rawBuf.toString("utf8"),
          new Date().toISOString()
        );
      } catch {
        return sendJson(res, 200, { ok: true, duplicate: true });
      }

      if (event.event === "payment.captured" || event.event === "order.paid") {
        const pay = event.payload?.payment?.entity;
        if (pay?.order_id) {
          db.prepare("UPDATE orders SET payment_status = 'PAID', razorpay_payment_id = ? WHERE razorpay_order_id = ?").run(pay.id, pay.order_id);
          db.prepare("UPDATE course_bookings SET payment_status = 'PAID', razorpay_payment_id = ? WHERE razorpay_order_id = ?").run(pay.id, pay.order_id);
        }
      }
      return sendJson(res, 200, { ok: true });
    }

    // ----------------------------------------------------------------------
    // ADMIN AUTH & FLIPKART-STYLE SELLER HUB APIs
    // ----------------------------------------------------------------------
    if (method === "POST" && pathname === "/api/auth/login") {
      if (isRateLimited(`login:${ip}`, 8, 15 * 60_000)) {
        return sendJson(res, 429, { error: "Too many login attempts. Wait 15 minutes." });
      }
      const body = await readJsonBody(req);
      const email = sanitizeText(body.email, 120).toLowerCase();
      const password = String(body.password || "");
      const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
      if (!user || !verifyPassword(password, user.password_hash)) {
        recordAudit(email || "unknown", "LOGIN_FAILED", "user", "", {}, ip);
        return sendJson(res, 401, { error: "Invalid email or password" });
      }

      const token = signSession({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        exp: Date.now() + 8 * 60 * 60 * 1000
      });
      recordAudit(user.email, "LOGIN_SUCCESS", "user", user.id, { role: user.role }, ip);

      const cookieFlag = NODE_ENV === "production" ? "; Secure" : "";
      return sendJson(
        res,
        200,
        { ok: true, user: { name: user.name, email: user.email, role: user.role } },
        { "Set-Cookie": `ultinox_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800${cookieFlag}` }
      );
    }

    if (method === "POST" && pathname === "/api/auth/logout") {
      return sendJson(
        res,
        200,
        { ok: true },
        { "Set-Cookie": "ultinox_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0" }
      );
    }

    if (method === "GET" && pathname === "/api/auth/me") {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 401, { error: "Not authenticated" });
      return sendJson(res, 200, { ok: true, user: { name: user.name, email: user.email, role: user.role } });
    }

    // Protected Admin Routes Guard
    if (pathname.startsWith("/api/admin/")) {
      const admin = getAuthUser(req);
      if (!admin || !["ADMIN", "EDITOR"].includes(admin.role)) {
        return sendJson(res, 401, { error: "Admin authentication required" });
      }

      // Validated Base64 Image Upload (magic byte + size guard)
      if (method === "POST" && pathname === "/api/admin/upload") {
        const body = await readJsonBody(req, 5 * 1024 * 1024);
        const rawB64 = String(body.dataUrl || "");
        const m = rawB64.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/);
        if (!m) return sendJson(res, 400, { error: "Upload must be PNG, JPEG, or WebP base64 image" });

        const buf = Buffer.from(m[2], "base64");
        if (buf.length > 4 * 1024 * 1024) return sendJson(res, 400, { error: "Image exceeds 4MB limit" });

        const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
        const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
        const isWebp = buf.slice(0, 4).toString("ascii") === "RIFF" && buf.slice(8, 12).toString("ascii") === "WEBP";
        if (!isJpg && !isPng && !isWebp) {
          return sendJson(res, 400, { error: "Invalid image magic header" });
        }
        const ext = isPng ? ".png" : isWebp ? ".webp" : ".jpg";
        const fname = `ultinox_${Date.now()}_${crypto.randomBytes(4).toString("hex")}${ext}`;
        fs.writeFileSync(path.join(UPLOADS_DIR, fname), buf);
        recordAudit(admin.email, "UPLOAD_IMAGE", "media", fname, { bytes: buf.length }, ip);
        return sendJson(res, 201, { ok: true, path: `uploads/${fname}` });
      }

      if (method === "GET" && pathname === "/api/admin/overview") {
        const products = db.prepare("SELECT * FROM products ORDER BY id DESC").all().map((p) => ({
          ...p,
          gallery: JSON.parse(p.gallery_json || "[]"),
          specs: JSON.parse(p.specs_json || "{}")
        }));
        const courses = db.prepare("SELECT * FROM courses ORDER BY id DESC").all().map((c) => ({
          ...c,
          syllabus: JSON.parse(c.syllabus_json || "[]")
        }));
        const rdProjects = db.prepare("SELECT * FROM rd_projects ORDER BY id DESC").all();
        const orders = db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 100").all().map((o) => ({
          ...o,
          items: JSON.parse(o.items_snapshot_json || "[]")
        }));
        const bookings = db
          .prepare("SELECT cb.*, c.title AS course_title FROM course_bookings cb JOIN courses c ON c.id = cb.course_id ORDER BY cb.id DESC LIMIT 100")
          .all();
        const queries = db.prepare("SELECT * FROM queries ORDER BY id DESC LIMIT 100").all();
        const auditLogs = db.prepare("SELECT * FROM audit_logs ORDER BY id DESC LIMIT 60").all();
        return sendJson(res, 200, { ok: true, products, courses, rdProjects, orders, bookings, queries, auditLogs });
      }

      // Flipkart-style Product Create / Update / Delete
      if (method === "POST" && pathname === "/api/admin/products") {
        const b = await readJsonBody(req);
        const now = new Date().toISOString();
        const sku = sanitizeText(b.sku, 40).toUpperCase();
        const name = sanitizeText(b.name, 120);
        const category = sanitizeText(b.category, 60);
        const pricePaise = Math.round(Number(b.price_inr) * 100);
        const stockQty = Math.max(0, Math.floor(Number(b.stock_qty || 0)));
        if (!sku || !name || !category || !Number.isFinite(pricePaise) || pricePaise <= 0) {
          return sendJson(res, 400, { error: "SKU, name, category, and positive INR price required" });
        }
        const info = db
          .prepare(`
            INSERT INTO products (sku, name, category, badge, price_paise, gst_rate, stock_qty, weight_grams, dimensions_cm, primary_image, gallery_json, specs_json, summary, is_published, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `)
          .run(
            sku,
            name,
            category,
            sanitizeText(b.badge, 50),
            pricePaise,
            Number(b.gst_rate || 18),
            stockQty,
            Math.max(100, Math.floor(Number(b.weight_grams || 1200))),
            sanitizeText(b.dimensions_cm || "45 x 45 x 22", 60),
            sanitizeText(b.primary_image || "WhatsApp Image 2026-12-15 at 13.58.37.jpeg", 250),
            JSON.stringify(Array.isArray(b.gallery) ? b.gallery : []),
            JSON.stringify(b.specs && typeof b.specs === "object" ? b.specs : {}),
            sanitizeText(b.summary, 600),
            b.is_published === false ? 0 : 1,
            now,
            now
          );
        recordAudit(admin.email, "CREATE_PRODUCT", "product", info.lastInsertRowid, { sku, name }, ip);
        return sendJson(res, 201, { ok: true, id: Number(info.lastInsertRowid) });
      }

      if (method === "PUT" && pathname.startsWith("/api/admin/products/")) {
        const id = Number(pathname.split("/").pop());
        const b = await readJsonBody(req);
        const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
        if (!existing) return sendJson(res, 404, { error: "Product not found" });
        db.prepare(`
          UPDATE products SET name=?, category=?, badge=?, price_paise=?, gst_rate=?, stock_qty=?, weight_grams=?, dimensions_cm=?, primary_image=?, gallery_json=?, specs_json=?, summary=?, is_published=?, updated_at=?
          WHERE id=?
        `).run(
          sanitizeText(b.name ?? existing.name, 120),
          sanitizeText(b.category ?? existing.category, 60),
          sanitizeText(b.badge ?? existing.badge, 50),
          b.price_inr ? Math.round(Number(b.price_inr) * 100) : existing.price_paise,
          b.gst_rate !== undefined ? Number(b.gst_rate) : existing.gst_rate,
          b.stock_qty !== undefined ? Math.max(0, Math.floor(Number(b.stock_qty))) : existing.stock_qty,
          b.weight_grams !== undefined ? Math.max(100, Math.floor(Number(b.weight_grams))) : existing.weight_grams,
          sanitizeText(b.dimensions_cm ?? existing.dimensions_cm, 60),
          sanitizeText(b.primary_image ?? existing.primary_image, 250),
          b.gallery ? JSON.stringify(b.gallery) : existing.gallery_json,
          b.specs ? JSON.stringify(b.specs) : existing.specs_json,
          sanitizeText(b.summary ?? existing.summary, 600),
          b.is_published === undefined ? existing.is_published : b.is_published ? 1 : 0,
          new Date().toISOString(),
          id
        );
        recordAudit(admin.email, "UPDATE_PRODUCT", "product", id, { sku: existing.sku }, ip);
        return sendJson(res, 200, { ok: true });
      }

      if (method === "DELETE" && pathname.startsWith("/api/admin/products/")) {
        const id = Number(pathname.split("/").pop());
        db.prepare("DELETE FROM products WHERE id = ?").run(id);
        recordAudit(admin.email, "DELETE_PRODUCT", "product", id, {}, ip);
        return sendJson(res, 200, { ok: true });
      }

      // Courses CRUD
      if (method === "POST" && pathname === "/api/admin/courses") {
        const b = await readJsonBody(req);
        const now = new Date().toISOString();
        const code = sanitizeText(b.code, 30).toUpperCase();
        const title = sanitizeText(b.title, 140);
        const level = sanitizeText(b.level || "Beginner", 30);
        const feePaise = Math.round(Number(b.fee_inr) * 100);
        if (!code || !title || !Number.isFinite(feePaise) || feePaise <= 0) {
          return sendJson(res, 400, { error: "Course code, title, and positive INR fee required" });
        }
        const info = db
          .prepare(`
            INSERT INTO courses (code, title, level, duration, schedule, venue, max_seats, booked_seats, fee_paise, gst_rate, cover_image, syllabus_json, summary, is_published, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, 1, ?, ?)
          `)
          .run(
            code,
            title,
            level,
            sanitizeText(b.duration || "2 Days", 60),
            sanitizeText(b.schedule || "Next Weekend", 80),
            sanitizeText(b.venue || "ULTINOX Ground Lab", 100),
            Math.max(1, Math.floor(Number(b.max_seats || 20))),
            feePaise,
            Number(b.gst_rate || 18),
            sanitizeText(b.cover_image || "WhatsApp Image 2026-12-15 at 13.58.40 (1).jpeg", 250),
            JSON.stringify(Array.isArray(b.syllabus) ? b.syllabus : []),
            sanitizeText(b.summary, 600),
            now,
            now
          );
        recordAudit(admin.email, "CREATE_COURSE", "course", info.lastInsertRowid, { code, title }, ip);
        return sendJson(res, 201, { ok: true, id: Number(info.lastInsertRowid) });
      }

      if (method === "DELETE" && pathname.startsWith("/api/admin/courses/")) {
        const id = Number(pathname.split("/").pop());
        db.prepare("DELETE FROM courses WHERE id = ?").run(id);
        recordAudit(admin.email, "DELETE_COURSE", "course", id, {}, ip);
        return sendJson(res, 200, { ok: true });
      }

      // Upcoming Garage R&D CRUD
      if (method === "POST" && pathname === "/api/admin/rd") {
        const b = await readJsonBody(req);
        const info = db
          .prepare(
            "INSERT INTO rd_projects (title, stage, eta, tag, image, summary, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)"
          )
          .run(
            sanitizeText(b.title, 140),
            sanitizeText(b.stage || "Prototyping", 80),
            sanitizeText(b.eta || "Upcoming", 40),
            sanitizeText(b.tag || "GARAGE R&D", 40),
            sanitizeText(b.image || "WhatsApp Image 2026-12-15 at 13.58.38.jpeg", 250),
            sanitizeText(b.summary, 600),
            new Date().toISOString()
          );
        recordAudit(admin.email, "CREATE_RD", "rd_project", info.lastInsertRowid, { title: b.title }, ip);
        return sendJson(res, 201, { ok: true, id: Number(info.lastInsertRowid) });
      }

      if (method === "DELETE" && pathname.startsWith("/api/admin/rd/")) {
        const id = Number(pathname.split("/").pop());
        db.prepare("DELETE FROM rd_projects WHERE id = ?").run(id);
        recordAudit(admin.email, "DELETE_RD", "rd_project", id, {}, ip);
        return sendJson(res, 200, { ok: true });
      }

      // Order fulfillment status & query status updates
      if (method === "PATCH" && pathname.startsWith("/api/admin/orders/")) {
        const id = Number(pathname.split("/").pop());
        const b = await readJsonBody(req);
        const status = sanitizeText(b.fulfillment_status, 30);
        if (!["PENDING", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"].includes(status)) {
          return sendJson(res, 400, { error: "Invalid fulfillment status" });
        }
        db.prepare("UPDATE orders SET fulfillment_status = ? WHERE id = ?").run(status, id);
        recordAudit(admin.email, "UPDATE_ORDER_STATUS", "order", id, { status }, ip);
        return sendJson(res, 200, { ok: true });
      }

      if (method === "PATCH" && pathname.startsWith("/api/admin/queries/")) {
        const id = Number(pathname.split("/").pop());
        const b = await readJsonBody(req);
        const status = sanitizeText(b.status, 30);
        if (!["NEW", "IN_PROGRESS", "RESOLVED"].includes(status)) {
          return sendJson(res, 400, { error: "Invalid query status" });
        }
        db.prepare("UPDATE queries SET status = ? WHERE id = ?").run(status, id);
        recordAudit(admin.email, "UPDATE_QUERY_STATUS", "query", id, { status }, ip);
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 404, { error: "Admin endpoint not found" });
    }

    if (method === "GET") return serveStatic(req, res, pathname);
    return sendJson(res, 405, { error: "Method not allowed" });
  } catch (err) {
    if (err.message === "PAYLOAD_TOO_LARGE") return sendJson(res, 413, { error: "Request too large" });
    return sendJson(res, 500, { error: "Internal server error" });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`ULTINOX full-stack server running at http://${HOST}:${PORT}/`);
  console.log(`Admin portal: http://127.0.0.1:${PORT}/admin.html`);
  console.log(`Payment mode: ${HAS_LIVE_RZP ? "RAZORPAY LIVE/TEST KEYS" : "SANDBOX SIMULATOR (set RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in .env)"}`);
});
