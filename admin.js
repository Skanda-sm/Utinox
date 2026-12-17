(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const inr = (paise) => "₹" + Math.round(Number(paise || 0) / 100).toLocaleString("en-IN");

  function toast(msg) {
    const t = $("adminToast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  async function api(url, opts = {}) {
    const resp = await fetch(url, {
      ...opts,
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) }
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  async function uploadImageFile(fileInput, targetInput) {
    const file = fileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api("/api/admin/upload", {
          method: "POST",
          body: JSON.stringify({ dataUrl: reader.result })
        });
        targetInput.value = res.path;
        toast("Image uploaded securely: " + res.path);
      } catch (e) {
        toast(e.message);
      }
    };
    reader.readAsDataURL(file);
  }

  function addSpecRow(k = "", v = "") {
    const wrap = $("specRows");
    if (!wrap) return;
    const row = document.createElement("div");
    row.className = "spec-pair";
    row.innerHTML = `
      <input class="spec-k" placeholder="Spec Name (e.g. Battery)" value="${esc(k)}" />
      <input class="spec-v" placeholder="Spec Value (e.g. 6S 1300mAh LiPo)" value="${esc(v)}" />
      <button type="button" class="btn danger">✕</button>
    `;
    row.querySelector("button").addEventListener("click", () => row.remove());
    wrap.appendChild(row);
  }

  async function refreshOverview() {
    const data = await api("/api/admin/overview");
    const paidOrders = data.orders.filter((o) => o.payment_status === "PAID");
    const revPaise = paidOrders.reduce((s, o) => s + o.total_paise, 0);

    $("kpiGrid").innerHTML = `
      <div class="kpi-card"><span class="mono-kicker">DRONE SKUs</span><strong>${data.products.length}</strong></div>
      <div class="kpi-card"><span class="mono-kicker">FLYING COURSES</span><strong>${data.courses.length}</strong></div>
      <div class="kpi-card"><span class="mono-kicker">ORDERS / BOOKINGS</span><strong>${data.orders.length} / ${data.bookings.length}</strong></div>
      <div class="kpi-card"><span class="mono-kicker">PAID REVENUE</span><strong>${inr(revPaise)}</strong></div>
    `;

    // Products Table
    $("adminProductTable").innerHTML = `
      <table>
        <thead><tr><th>Photo</th><th>SKU</th><th>Title &amp; Category</th><th>Price (INR)</th><th>Stock</th><th>Action</th></tr></thead>
        <tbody>
          ${data.products
            .map(
              (p) => `
            <tr>
              <td><img src="${esc(p.primary_image)}" alt="" /></td>
              <td>${esc(p.sku)}</td>
              <td><strong>${esc(p.name)}</strong><br><span class="mono-kicker">${esc(p.category)}</span></td>
              <td>${inr(p.price_paise)}</td>
              <td><input type="number" min="0" value="${p.stock_qty}" style="width:72px;" data-stock-id="${p.id}" /></td>
              <td>
                <button type="button" class="btn" data-save-stock="${p.id}">Save Stock</button>
                <button type="button" class="btn danger" data-del-prod="${p.id}">Delete</button>
              </td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    // Courses Table
    $("adminCourseTable").innerHTML = `
      <table>
        <thead><tr><th>Code</th><th>Course Title</th><th>Level</th><th>Seats</th><th>Fee (INR)</th><th>Action</th></tr></thead>
        <tbody>
          ${data.courses
            .map(
              (c) => `
            <tr>
              <td>${esc(c.code)}</td>
              <td><strong>${esc(c.title)}</strong></td>
              <td>${esc(c.level)}</td>
              <td>${c.booked_seats} / ${c.max_seats}</td>
              <td>${inr(c.fee_paise)}</td>
              <td><button type="button" class="btn danger" data-del-course="${c.id}">Delete</button></td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    // R&D Table
    $("adminRdTable").innerHTML = `
      <table>
        <thead><tr><th>Photo</th><th>Tag</th><th>Title</th><th>Stage &amp; ETA</th><th>Action</th></tr></thead>
        <tbody>
          ${data.rdProjects
            .map(
              (r) => `
            <tr>
              <td><img src="${esc(r.image)}" alt="" /></td>
              <td>${esc(r.tag)}</td>
              <td><strong>${esc(r.title)}</strong></td>
              <td>${esc(r.stage)} · ${esc(r.eta)}</td>
              <td><button type="button" class="btn danger" data-del-rd="${r.id}">Delete</button></td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    // Orders Table
    $("adminOrdersTable").innerHTML = `
      <table>
        <thead><tr><th>Order #</th><th>Buyer &amp; Address</th><th>Payment</th><th>Total</th><th>Fulfillment</th></tr></thead>
        <tbody>
          ${data.orders
            .map(
              (o) => `
            <tr>
              <td><strong>${esc(o.order_number)}</strong></td>
              <td>${esc(o.buyer_name)} (${esc(o.buyer_phone)})<br>${esc(o.shipping_address)}, ${esc(o.city)} - ${esc(o.pincode)}</td>
              <td>${esc(o.payment_status)} (${esc(o.gst_type)})</td>
              <td><strong>${inr(o.total_paise)}</strong></td>
              <td>
                <select data-order-status="${o.id}">
                  ${["PENDING", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"]
                    .map((st) => `<option value="${st}" ${o.fulfillment_status === st ? "selected" : ""}>${st}</option>`)
                    .join("")}
                </select>
              </td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    // Bookings Table
    $("adminBookingsTable").innerHTML = `
      <table>
        <thead><tr><th>Ref</th><th>Course</th><th>Student</th><th>Payment</th><th>Amount</th></tr></thead>
        <tbody>
          ${data.bookings
            .map(
              (b) => `
            <tr>
              <td>${esc(b.booking_ref)}</td>
              <td>${esc(b.course_title)}</td>
              <td>${esc(b.student_name)} (${esc(b.student_phone)})</td>
              <td>${esc(b.payment_status)}</td>
              <td>${inr(b.amount_paise)}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    // Queries Table
    $("adminQueriesTable").innerHTML = `
      <table>
        <thead><tr><th>Track</th><th>Customer</th><th>Message</th><th>Status</th></tr></thead>
        <tbody>
          ${data.queries
            .map(
              (q) => `
            <tr>
              <td><strong>${esc(q.track)}</strong></td>
              <td>${esc(q.name)}<br>${esc(q.email)} · ${esc(q.phone)}</td>
              <td>${esc(q.message)}</td>
              <td>
                <select data-query-status="${q.id}">
                  ${["NEW", "IN_PROGRESS", "RESOLVED"]
                    .map((st) => `<option value="${st}" ${q.status === st ? "selected" : ""}>${st}</option>`)
                    .join("")}
                </select>
              </td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    // Audit Logs
    $("adminAuditTable").innerHTML = `
      <table>
        <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Entity</th><th>IP</th></tr></thead>
        <tbody>
          ${data.auditLogs
            .map(
              (a) => `
            <tr>
              <td>${esc(a.created_at)}</td>
              <td>${esc(a.actor_email)}</td>
              <td>${esc(a.action)}</td>
              <td>${esc(a.entity_type)} #${esc(a.entity_id)}</td>
              <td>${esc(a.ip)}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;
  }

  async function initSessionCheck() {
    try {
      const me = await api("/api/auth/me");
      $("loginGate").hidden = true;
      $("sellerShell").hidden = false;
      $("adminUserLabel").textContent = `${me.user.name} (${me.user.role})`;
      await refreshOverview();
    } catch {
      $("loginGate").hidden = false;
      $("sellerShell").hidden = true;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    addSpecRow("Frame / Span", "450 mm Carbon-Alloy");
    addSpecRow("Battery", "6S LiPo High-Discharge");

    $("addSpecRowBtn")?.addEventListener("click", () => addSpecRow());
    $("pFileInput")?.addEventListener("change", () => uploadImageFile($("pFileInput"), $("pImagePath")));
    $("cFileInput")?.addEventListener("change", () => uploadImageFile($("cFileInput"), $("cImagePath")));
    $("rFileInput")?.addEventListener("change", () => uploadImageFile($("rFileInput"), $("rImagePath")));

    $("loginForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      $("loginError").hidden = true;
      try {
        await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: $("loginEmail").value, password: $("loginPass").value })
        });
        await initSessionCheck();
      } catch (err) {
        $("loginError").hidden = false;
        $("loginError").textContent = err.message;
      }
    });

    $("logoutBtn")?.addEventListener("click", async () => {
      await api("/api/auth/logout", { method: "POST", body: "{}" });
      initSessionCheck();
    });

    // Tab switching
    $("adminNav")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab]");
      if (!btn) return;
      const tab = btn.dataset.tab;
      document.querySelectorAll(".sb-link").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
      document.querySelectorAll(".tab-panel").forEach((p) => (p.hidden = p.id !== `tab-${tab}`));
      $("wsTitle").textContent = btn.textContent;
    });

    // Create Product
    $("productForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const specs = {};
      document.querySelectorAll("#specRows .spec-pair").forEach((row) => {
        const k = row.querySelector(".spec-k").value.trim();
        const v = row.querySelector(".spec-v").value.trim();
        if (k && v) specs[k] = v;
      });
      try {
        await api("/api/admin/products", {
          method: "POST",
          body: JSON.stringify({
            category: $("pCategory").value,
            sku: $("pSku").value,
            name: $("pName").value,
            badge: $("pBadge").value,
            price_inr: Number($("pPrice").value),
            stock_qty: Number($("pStock").value),
            gst_rate: Number($("pGst").value),
            weight_grams: Number($("pWeight").value),
            dimensions_cm: $("pDims").value,
            primary_image: $("pImagePath").value,
            summary: $("pSummary").value,
            specs
          })
        });
        e.target.reset();
        toast("Drone published to live Storefront!");
        await refreshOverview();
      } catch (err) {
        toast(err.message);
      }
    });

    // Create Course
    $("courseForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const syllabus = $("cSyllabus").value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      try {
        await api("/api/admin/courses", {
          method: "POST",
          body: JSON.stringify({
            code: $("cCode").value,
            title: $("cTitle").value,
            level: $("cLevel").value,
            duration: $("cDuration").value,
            schedule: $("cSchedule").value,
            venue: $("cVenue").value,
            max_seats: Number($("cSeats").value),
            fee_inr: Number($("cFee").value),
            cover_image: $("cImagePath").value,
            syllabus,
            summary: $("cSummary").value
          })
        });
        e.target.reset();
        toast("Course published to Storefront!");
        await refreshOverview();
      } catch (err) {
        toast(err.message);
      }
    });

    // Create Garage R&D
    $("rdForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/admin/rd", {
          method: "POST",
          body: JSON.stringify({
            title: $("rTitle").value,
            stage: $("rStage").value,
            eta: $("rEta").value,
            tag: $("rTag").value,
            image: $("rImagePath").value,
            summary: $("rSummary").value
          })
        });
        e.target.reset();
        toast("Garage R&D prototype published!");
        await refreshOverview();
      } catch (err) {
        toast(err.message);
      }
    });

    // Delegated Actions (Stock save, Delete, Order/Query status)
    document.addEventListener("click", async (e) => {
      const saveStock = e.target.closest("[data-save-stock]");
      if (saveStock) {
        const id = saveStock.dataset.saveStock;
        const val = document.querySelector(`[data-stock-id="${id}"]`)?.value;
        await api(`/api/admin/products/${id}`, { method: "PUT", body: JSON.stringify({ stock_qty: Number(val) }) });
        toast("Stock updated");
        refreshOverview();
      }
      const delProd = e.target.closest("[data-del-prod]");
      if (delProd) {
        await api(`/api/admin/products/${delProd.dataset.delProd}`, { method: "DELETE" });
        toast("Product deleted");
        refreshOverview();
      }
      const delCourse = e.target.closest("[data-del-course]");
      if (delCourse) {
        await api(`/api/admin/courses/${delCourse.dataset.delCourse}`, { method: "DELETE" });
        toast("Course deleted");
        refreshOverview();
      }
      const delRd = e.target.closest("[data-del-rd]");
      if (delRd) {
        await api(`/api/admin/rd/${delRd.dataset.delRd}`, { method: "DELETE" });
        toast("R&D item deleted");
        refreshOverview();
      }
    });

    document.addEventListener("change", async (e) => {
      const ordSel = e.target.closest("[data-order-status]");
      if (ordSel) {
        await api(`/api/admin/orders/${ordSel.dataset.orderStatus}`, {
          method: "PATCH",
          body: JSON.stringify({ fulfillment_status: ordSel.value })
        });
        toast("Order fulfillment updated");
      }
      const qSel = e.target.closest("[data-query-status]");
      if (qSel) {
        await api(`/api/admin/queries/${qSel.dataset.queryStatus}`, {
          method: "PATCH",
          body: JSON.stringify({ status: qSel.value })
        });
        toast("Query status updated");
      }
    });

    initSessionCheck();
  });
})();
