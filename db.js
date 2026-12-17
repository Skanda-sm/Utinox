"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { DatabaseSync } = require("node:sqlite");

const DATA_DIR = path.join(__dirname, "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, "ultinox.db");
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'ADMIN',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    badge TEXT DEFAULT '',
    price_paise INTEGER NOT NULL CHECK(price_paise > 0),
    gst_rate REAL NOT NULL DEFAULT 18,
    stock_qty INTEGER NOT NULL DEFAULT 0 CHECK(stock_qty >= 0),
    weight_grams INTEGER NOT NULL DEFAULT 1200,
    dimensions_cm TEXT NOT NULL DEFAULT '45 x 45 x 22',
    primary_image TEXT NOT NULL,
    gallery_json TEXT NOT NULL DEFAULT '[]',
    specs_json TEXT NOT NULL DEFAULT '{}',
    summary TEXT NOT NULL,
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    level TEXT NOT NULL,
    duration TEXT NOT NULL,
    schedule TEXT NOT NULL,
    venue TEXT NOT NULL,
    max_seats INTEGER NOT NULL DEFAULT 20 CHECK(max_seats > 0),
    booked_seats INTEGER NOT NULL DEFAULT 0 CHECK(booked_seats >= 0),
    fee_paise INTEGER NOT NULL CHECK(fee_paise > 0),
    gst_rate REAL NOT NULL DEFAULT 18,
    cover_image TEXT NOT NULL,
    syllabus_json TEXT NOT NULL DEFAULT '[]',
    summary TEXT NOT NULL,
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS rd_projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    stage TEXT NOT NULL,
    eta TEXT NOT NULL,
    tag TEXT NOT NULL,
    image TEXT NOT NULL,
    summary TEXT NOT NULL,
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_number TEXT NOT NULL UNIQUE,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT UNIQUE,
    payment_status TEXT NOT NULL DEFAULT 'CREATED',
    fulfillment_status TEXT NOT NULL DEFAULT 'PENDING',
    subtotal_paise INTEGER NOT NULL,
    gst_paise INTEGER NOT NULL,
    shipping_paise INTEGER NOT NULL,
    total_paise INTEGER NOT NULL,
    gst_type TEXT NOT NULL,
    buyer_name TEXT NOT NULL,
    buyer_email TEXT NOT NULL,
    buyer_phone TEXT NOT NULL,
    shipping_address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    buyer_gstin TEXT DEFAULT '',
    consent_version TEXT NOT NULL,
    items_snapshot_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS course_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_ref TEXT NOT NULL UNIQUE,
    course_id INTEGER NOT NULL REFERENCES products_or_courses(id),
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT UNIQUE,
    payment_status TEXT NOT NULL DEFAULT 'CREATED',
    attendance_status TEXT NOT NULL DEFAULT 'REGISTERED',
    amount_paise INTEGER NOT NULL,
    student_name TEXT NOT NULL,
    student_email TEXT NOT NULL,
    student_phone TEXT NOT NULL,
    consent_version TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS queries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'NEW',
    consent_version TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS webhook_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    provider TEXT NOT NULL,
    event_id TEXT NOT NULL UNIQUE,
    event_type TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    processed_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_email TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT DEFAULT '',
    details_json TEXT NOT NULL DEFAULT '{}',
    ip TEXT DEFAULT '',
    created_at TEXT NOT NULL
  );
`);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${key}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, keyHex] = stored.split(":");
  const expected = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(String(password), salt, 64);
  return expected.length === derived.length && crypto.timingSafeEqual(expected, derived);
}

// Fix foreign key on course_bookings if needed cleanly
db.exec(`
  DROP TABLE IF EXISTS course_bookings;
  CREATE TABLE IF NOT EXISTS course_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_ref TEXT NOT NULL UNIQUE,
    course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT UNIQUE,
    payment_status TEXT NOT NULL DEFAULT 'CREATED',
    attendance_status TEXT NOT NULL DEFAULT 'REGISTERED',
    amount_paise INTEGER NOT NULL,
    student_name TEXT NOT NULL,
    student_email TEXT NOT NULL,
    student_phone TEXT NOT NULL,
    consent_version TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

function seedInitialData() {
  const now = new Date().toISOString();

  // Seed Bootstrap Admin
  const userCount = db.prepare("SELECT COUNT(*) AS c FROM users").get().c;
  if (userCount === 0) {
    const adminName = process.env.ADMIN_BOOTSTRAP_NAME || "ULTINOX Owner";
    const adminEmail = process.env.ADMIN_BOOTSTRAP_EMAIL || "admin@ultinox.in";
    const adminPass = process.env.ADMIN_BOOTSTRAP_PASSWORD || "UltinoxAdmin!2026";
    db.prepare(
      "INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, 'ADMIN', ?)"
    ).run(adminName, adminEmail.toLowerCase(), hashPassword(adminPass), now);
  }

  // Seed 4 Wireframe Drone Categories (covering all fleet hardware + workspace photos)
  const productCount = db.prepare("SELECT COUNT(*) AS c FROM products").get().c;
  if (productCount === 0) {
    const initialProducts = [
      {
        sku: "ULT-RC-AT1",
        name: "ULTINOX AeroTrainer Mk-I",
        category: "RC Trainer Aircraft",
        badge: "High-Wing Trainer",
        price_paise: 1380000,
        gst_rate: 18,
        stock_qty: 14,
        weight_grams: 1450,
        dimensions_cm: "118 x 92 x 26",
        primary_image: "WhatsApp Image 2026-12-15 at 13.58.40.jpeg",
        gallery: ["WhatsApp Image 2026-12-15 at 13.58.40.jpeg", "assets/ghibli-craft-trainer.jpg"],
        specs: { Wing: "1,180 mm High-Dihedral", Radio: "6-Ch 2.4 GHz", Power: "2212 Brushless + 3S", Build: "Modular Crash-Safe EPO" },
        summary: "Self-stabilizing high-wing RC aircraft built for first solo flights and aero-club training."
      },
      {
        sku: "ULT-RC-CAD1",
        name: "ULTINOX SkyGlide Wing-02",
        category: "RC Trainer Aircraft",
        badge: "Student Build",
        price_paise: 1120000,
        gst_rate: 18,
        stock_qty: 9,
        weight_grams: 980,
        dimensions_cm: "105 x 78 x 22",
        primary_image: "assets/ghibli-craft-cad.jpg",
        gallery: ["assets/ghibli-craft-cad.jpg", "WhatsApp Image 2026-12-15 at 13.58.38.jpeg"],
        specs: { Airfoil: "Clark-Y Trainer Profile", Span: "1,050 mm", Control: "4-Ch Aileron/Elevator", Endurance: "24 min Glide" },
        summary: "Clean aerodynamic fixed-wing platform tailored for runway training and telemetry trials."
      },
      {
        sku: "ULT-TD-F450",
        name: "ULTINOX F450 STEM Trainer Drone",
        category: "Trainer Drone",
        badge: "Beginner Quad",
        price_paise: 1490000,
        gst_rate: 18,
        stock_qty: 22,
        weight_grams: 1350,
        dimensions_cm: "45 x 45 x 22",
        primary_image: "WhatsApp Image 2026-12-15 at 13.58.39 (1).jpeg",
        gallery: ["WhatsApp Image 2026-12-15 at 13.58.39 (1).jpeg"],
        specs: { Frame: "450 mm Glass-Nylon", FC: "Pixhawk/STM32 + GPS", Mode: "Altitude Hold + Loiter", Battery: "3S/4S LiPo Ready" },
        summary: "Rugged 450mm trainer multirotor with GPS loiter and return-to-home safety for pilot schools."
      },
      {
        sku: "ULT-TD-AGX4",
        name: "ULTINOX Agri-Pulse X4 Utility",
        category: "Trainer Drone",
        badge: "Heavy Payload",
        price_paise: 18500000,
        gst_rate: 18,
        stock_qty: 5,
        weight_grams: 8900,
        dimensions_cm: "96 x 96 x 42",
        primary_image: "WhatsApp Image 2026-12-15 at 13.58.37.jpeg",
        gallery: ["WhatsApp Image 2026-12-15 at 13.58.37.jpeg"],
        specs: { Payload: "10L Quick-Swap Tank", Endurance: "22 min Loaded", Radar: "Terrain Following", Telemetry: "2.4 / 5.8 GHz Dual" },
        summary: "Autonomous foldable agricultural & commercial operator training platform with 10L spray payload."
      },
      {
        sku: "ULT-4D-F35",
        name: "ULTINOX 4D Falcon-35 Aerobatic",
        category: "4D RC Aerobatic",
        badge: "4D Reverse Thrust",
        price_paise: 1950000,
        gst_rate: 18,
        stock_qty: 8,
        weight_grams: 1120,
        dimensions_cm: "92 x 74 x 24",
        primary_image: "WhatsApp Image 2026-12-15 at 13.58.39 (2).jpeg",
        gallery: ["WhatsApp Image 2026-12-15 at 13.58.39 (2).jpeg"],
        specs: { Airframe: "Carbon-Reinforced EPO", Thrust: "4D Bidirectional ESC", Control: "High-Torque Elevons", Maneuver: "Hover / Flat-Spin" },
        summary: "Twin-tail 4D aerobatic jet capable of variable pitch reversing, vertical hover, and precision loops."
      },
      {
        sku: "ULT-4D-PRO",
        name: "ULTINOX 4D Edge-X Aerobatic",
        category: "4D RC Aerobatic",
        badge: "Competition 3D/4D",
        price_paise: 2480000,
        gst_rate: 18,
        stock_qty: 6,
        weight_grams: 1280,
        dimensions_cm: "108 x 98 x 28",
        primary_image: "assets/ghibli-craft-trainer.png",
        gallery: ["assets/ghibli-craft-trainer.png", "WhatsApp Image 2026-12-15 at 13.58.40.jpeg"],
        specs: { Wing: "Symmetrical Aerobatic", Servos: "Metal-Gear Digital", ThrustRatio: "2.4 : 1", Envelope: "Unlimited 4D" },
        summary: "Competition-tuned 4D aerobatic aircraft engineered in ULTINOX R&D for sharp knife-edge and torque rolls."
      },
      {
        sku: "ULT-FPV-AP5",
        name: "ULTINOX Apex-5 Carbon FPV",
        category: "FPV Drone",
        badge: "5-Inch True-X",
        price_paise: 2950000,
        gst_rate: 18,
        stock_qty: 12,
        weight_grams: 610,
        dimensions_cm: "23 x 23 x 8",
        primary_image: "WhatsApp Image 2026-12-15 at 13.58.37 (1).jpeg",
        gallery: ["WhatsApp Image 2026-12-15 at 13.58.37 (1).jpeg"],
        specs: { Carbon: "T700 5mm Arms", Stack: "F7 + 55A BLHeli32", Motors: "2207 1950KV", Battery: "6S 1300mAh LiPo" },
        summary: "Ultra-responsive 5-inch freestyle FPV quad delivering razor-sharp acro handling and 145+ km/h bursts."
      },
      {
        sku: "ULT-FPV-HD3",
        name: "ULTINOX Freestyle Pro HD",
        category: "FPV Drone",
        badge: "Digital 1080p",
        price_paise: 4400000,
        gst_rate: 18,
        stock_qty: 7,
        weight_grams: 660,
        dimensions_cm: "25 x 25 x 9",
        primary_image: "WhatsApp Image 2026-12-15 at 13.58.38 (1).jpeg",
        gallery: ["WhatsApp Image 2026-12-15 at 13.58.38 (1).jpeg", "assets/ghibli-craft-fpv.jpg"],
        specs: { Video: "1080p 120fps Digital", Range: "4.2 km LOS", Mount: "CNC Action Cam Plate", Link: "ELRS 2.4GHz" },
        summary: "Digital HD freestyle & cine-chase FPV rig built for zero-jello aerial cinematography."
      }
    ];

    const stmt = db.prepare(`
      INSERT INTO products
      (sku, name, category, badge, price_paise, gst_rate, stock_qty, weight_grams, dimensions_cm, primary_image, gallery_json, specs_json, summary, is_published, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);
    for (const p of initialProducts) {
      stmt.run(
        p.sku,
        p.name,
        p.category,
        p.badge,
        p.price_paise,
        p.gst_rate,
        p.stock_qty,
        p.weight_grams,
        p.dimensions_cm,
        p.primary_image,
        JSON.stringify(p.gallery),
        JSON.stringify(p.specs),
        p.summary,
        now,
        now
      );
    }
  }

  // Seed Beginner -> Intermediate -> Advanced Courses
  const courseCount = db.prepare("SELECT COUNT(*) AS c FROM courses").get().c;
  if (courseCount === 0) {
    const initialCourses = [
      {
        code: "CRS-BEG-01",
        title: "Beginner Flight & Quadcopter Fundamentals",
        level: "Beginner",
        duration: "2 Days (14 Hours)",
        schedule: "Every Sat–Sun · 09:30 AM",
        venue: "ULTINOX Ground Lab & Airfield",
        max_seats: 20,
        booked_seats: 6,
        fee_paise: 249900,
        gst_rate: 18,
        cover_image: "WhatsApp Image 2026-12-15 at 13.58.40 (1).jpeg",
        syllabus: [
          "Flight Physics, Frames & LiPo Battery Safety",
          "Hands-On F450 Quadcopter Assembly & Soldering",
          "Simulator Orientation & First Stabilized Hover",
          "RTH Failsafe & Controlled Landing Practice"
        ],
        summary: "Zero-to-hover practical workshop where beginners build, configure, and safely fly their first quadcopter."
      },
      {
        code: "CRS-INT-02",
        title: "Fixed-Wing Aerodynamics & Avionics Calibration",
        level: "Intermediate",
        duration: "Weekend Intensive (16 Hours)",
        schedule: "1st & 3rd Sat–Sun · 09:00 AM",
        venue: "ULTINOX Aero Hangar + Runway",
        max_seats: 16,
        booked_seats: 5,
        fee_paise: 349900,
        gst_rate: 18,
        cover_image: "WhatsApp Image 2026-12-15 at 13.58.41.jpeg",
        syllabus: [
          "Airfoil Selection, CG Balancing & Control Throws",
          "Fixed-Wing & 4D Mix Programming on OpenTX/EdgeTX",
          "ESC Calibration, Telemetry Linking & Preflight Audit",
          "Live Guided Runway Takeoff, Circuits & Approach"
        ],
        summary: "Master fixed-wing build geometry, flight controller tuning, and real-world runway flying discipline."
      },
      {
        code: "CRS-ADV-03",
        title: "Advanced FPV Acro, 4D Aerobatics & Mission Ops",
        level: "Advanced",
        duration: "3 Days (24 Hours)",
        schedule: "Monthly Cohort · Next Seats Open",
        venue: "ULTINOX Test Field",
        max_seats: 12,
        booked_seats: 4,
        fee_paise: 499900,
        gst_rate: 18,
        cover_image: "WhatsApp Image 2026-12-15 at 13.58.39.jpeg",
        syllabus: [
          "PID Blackbox Tuning & Gyro Filter Optimization",
          "Goggle Immersion: Powerloops, Split-S & Gate Slalom",
          "4D Thrust Reversal & High-Alpha Aerobatic Recoveries",
          "Heavy-Payload Spray Grid & Commercial Field Checklists"
        ],
        summary: "High-skill pilot progression into raw acro FPV goggles, 4D aerobatic aircraft control, and field mission ops."
      }
    ];

    const cStmt = db.prepare(`
      INSERT INTO courses
      (code, title, level, duration, schedule, venue, max_seats, booked_seats, fee_paise, gst_rate, cover_image, syllabus_json, summary, is_published, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);
    for (const c of initialCourses) {
      cStmt.run(
        c.code,
        c.title,
        c.level,
        c.duration,
        c.schedule,
        c.venue,
        c.max_seats,
        c.booked_seats,
        c.fee_paise,
        c.gst_rate,
        c.cover_image,
        JSON.stringify(c.syllabus),
        c.summary,
        now,
        now
      );
    }
  }

  // Seed Garage R&D ("Upcoming Next")
  const rdCount = db.prepare("SELECT COUNT(*) AS c FROM rd_projects").get().c;
  if (rdCount === 0) {
    const initialRD = [
      {
        title: "Fixed-Wing VTOL Hybrid Prototype",
        stage: "CAD & Wind-Tunnel Validation",
        eta: "Q2 2026",
        tag: "GARAGE R&D 01",
        image: "WhatsApp Image 2026-12-15 at 13.58.38.jpeg",
        summary: "Long-range vertical-takeoff fixed-wing platform combining quad hover with high-efficiency forward cruise."
      },
      {
        title: "Hexa-Heavy 25L Autonomous Field Rig",
        stage: "Live Field Spray Trials",
        eta: "Next Release",
        tag: "GARAGE R&D 02",
        image: "WhatsApp Image 2026-12-15 at 13.58.41 (1).jpeg",
        summary: "Six-rotor heavy-lift agricultural & industrial utility drone undergoing payload endurance calibration."
      },
      {
        title: "ULTINOX Avionics Test Bench & Esc Array",
        stage: "Pre-Production Bench QA",
        eta: "Beta Batch",
        tag: "GARAGE R&D 03",
        image: "WhatsApp Image 2026-12-15 at 13.58.37 (2).jpeg",
        summary: "Modular indigenous flight stack + optical terrain radar designed for rugged Indian heat and dust."
      }
    ];
    const rStmt = db.prepare(
      "INSERT INTO rd_projects (title, stage, eta, tag, image, summary, is_published, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)"
    );
    for (const r of initialRD) {
      rStmt.run(r.title, r.stage, r.eta, r.tag, r.image, r.summary, now);
    }
  }
}

seedInitialData();

module.exports = {
  db,
  DB_PATH,
  hashPassword,
  verifyPassword
};
