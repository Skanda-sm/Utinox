/* ==========================================================================
   ULTINOX — Client Wireframe Storefront + 3D Scroll Background + Razorpay Flow
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (id) => document.getElementById(id);

  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const formatINRFromPaise = (paise) =>
    "₹" + Math.round(Number(paise || 0) / 100).toLocaleString("en-IN");

  function showToast(msg) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), 2700);
  }

  // Fallback dataset in case file:// is opened without running server.js
  const FALLBACK_DATA = {
    paymentMode: "sandbox",
    products: [
      { sku: "ULT-RC-AT1", name: "ULTINOX AeroTrainer Mk-I", category: "RC Trainer Aircraft", badge: "High-Wing", price_paise: 1380000, gst_rate: 18, stock_qty: 14, primary_image: "WhatsApp Image 2026-12-15 at 13.58.40.jpeg", specs: { Wing: "1,180 mm", Radio: "6-Ch 2.4 GHz" }, summary: "High-wing RC aircraft built for first solo flights." },
      { sku: "ULT-RC-CAD1", name: "ULTINOX SkyGlide Wing-02", category: "RC Trainer Aircraft", badge: "Student Build", price_paise: 1120000, gst_rate: 18, stock_qty: 9, primary_image: "assets/ghibli-craft-cad.jpg", specs: { Span: "1,050 mm", Control: "4-Ch" }, summary: "Aerodynamic trainer platform for runway trials." },
      { sku: "ULT-TD-F450", name: "ULTINOX F450 STEM Trainer Drone", category: "Trainer Drone", badge: "Beginner Quad", price_paise: 1490000, gst_rate: 18, stock_qty: 22, primary_image: "WhatsApp Image 2026-12-15 at 13.58.39 (1).jpeg", specs: { Frame: "450 mm", FC: "Pixhawk + GPS" }, summary: "GPS-loiter quadcopter trainer for pilot schools." },
      { sku: "ULT-TD-AGX4", name: "ULTINOX Agri-Pulse X4 Utility", category: "Trainer Drone", badge: "Heavy Payload", price_paise: 18500000, gst_rate: 18, stock_qty: 5, primary_image: "WhatsApp Image 2026-12-15 at 13.58.37.jpeg", specs: { Payload: "10L Tank", Radar: "Terrain Hold" }, summary: "Foldable commercial & agri training multirotor." },
      { sku: "ULT-4D-F35", name: "ULTINOX 4D Falcon-35 Aerobatic", category: "4D RC Aerobatic", badge: "4D Reverse Thrust", price_paise: 1950000, gst_rate: 18, stock_qty: 8, primary_image: "WhatsApp Image 2026-12-15 at 13.58.39 (2).jpeg", specs: { Thrust: "4D Bidirectional", Control: "Elevons" }, summary: "Twin-tail 4D aerobatic jet for hover & flat-spins." },
      { sku: "ULT-4D-PRO", name: "ULTINOX 4D Edge-X Aerobatic", category: "4D RC Aerobatic", badge: "Competition", price_paise: 2480000, gst_rate: 18, stock_qty: 6, primary_image: "assets/ghibli-craft-trainer.png", specs: { Ratio: "2.4 : 1", Envelope: "Unlimited 4D" }, summary: "Competition-tuned 4D aerobatic fixed-wing aircraft." },
      { sku: "ULT-FPV-AP5", name: "ULTINOX Apex-5 Carbon FPV", category: "FPV Drone", badge: "5-Inch True-X", price_paise: 2950000, gst_rate: 18, stock_qty: 12, primary_image: "WhatsApp Image 2026-12-15 at 13.58.37 (1).jpeg", specs: { Carbon: "T700 5mm", Battery: "6S LiPo" }, summary: "High-speed freestyle FPV quad with 55A ESC stack." },
      { sku: "ULT-FPV-HD3", name: "ULTINOX Freestyle Pro HD", category: "FPV Drone", badge: "Digital HD", price_paise: 4400000, gst_rate: 18, stock_qty: 7, primary_image: "WhatsApp Image 2026-12-15 at 13.58.38 (1).jpeg", specs: { Video: "1080p 120fps", Range: "4.2 km" }, summary: "Digital HD cine-freestyle FPV quadcopter rig." }
    ],
    courses: [
      { id: 1, code: "CRS-BEG-01", title: "Beginner Flight & Quadcopter Fundamentals", level: "Beginner", duration: "2 Days", schedule: "Every Sat–Sun", venue: "ULTINOX Airfield", seats_left: 14, max_seats: 20, fee_paise: 249900, cover_image: "WhatsApp Image 2026-12-15 at 13.58.40 (1).jpeg", syllabus: ["Flight Physics & LiPo Safety", "F450 Assembly", "Stabilized Hover Practice"], summary: "Build and fly your first quadcopter safely." },
      { id: 2, code: "CRS-INT-02", title: "Fixed-Wing Aerodynamics & Avionics Calibration", level: "Intermediate", duration: "Weekend Intensive", schedule: "1st & 3rd Sat–Sun", venue: "ULTINOX Hangar", seats_left: 11, max_seats: 16, fee_paise: 349900, cover_image: "WhatsApp Image 2026-12-15 at 13.58.41.jpeg", syllabus: ["Airfoil & CG Balance", "ESC Calibration", "Guided Runway Circuits"], summary: "Master fixed-wing builds and runway flying." },
      { id: 3, code: "CRS-ADV-03", title: "Advanced FPV Acro, 4D Aerobatics & Mission Ops", level: "Advanced", duration: "3 Days", schedule: "Next Cohort Open", venue: "ULTINOX Test Field", seats_left: 8, max_seats: 12, fee_paise: 499900, cover_image: "WhatsApp Image 2026-12-15 at 13.58.39.jpeg", syllabus: ["PID Blackbox Tuning", "Goggle Gate Slalom", "4D Thrust Reversal"], summary: "Raw FPV goggle immersion and 4D aerobatic mastery." }
    ],
    rdProjects: [
      { id: 1, title: "Fixed-Wing VTOL Hybrid Prototype", stage: "CAD Validation", eta: "Q2 2026", tag: "GARAGE R&D 01", image: "WhatsApp Image 2026-12-15 at 13.58.38.jpeg", summary: "Vertical-takeoff fixed-wing platform for long-range mapping." },
      { id: 2, title: "Hexa-Heavy 25L Autonomous Field Rig", stage: "Live Field Trials", eta: "Next Release", tag: "GARAGE R&D 02", image: "WhatsApp Image 2026-12-15 at 13.58.41 (1).jpeg", summary: "Six-rotor heavy agricultural utility drone in field calibration." },
      { id: 3, title: "ULTINOX Avionics Test Bench & ESC Array", stage: "Bench QA", eta: "Beta Batch", tag: "GARAGE R&D 03", image: "WhatsApp Image 2026-12-15 at 13.58.37 (2).jpeg", summary: "Rugged indigenous flight controller stack with terrain radar." }
    ]
  };

  let state = {
    catalog: { ...FALLBACK_DATA },
    searchQuery: "",
    activeCategory: null,
    cart: JSON.parse(localStorage.getItem("ultinox_cart_v1") || "[]"),
    checkoutTab: "cart",
    pendingOrder: null,
    bgStarted: false,
    onRevealStarted: null
  };

  // =========================================================================
  // 1. OPENING 3-PLANE GHIBLI FLY-BY + WAVING FLAG + PLAIN WINDOW REVEAL
  // =========================================================================
  function initBannerFlagWave(overlay) {
    const img = $("bannerPlaneSource");
    const canvas = $("bannerPlaneCanvas");
    if (!img || !canvas || prefersReducedMotion) return () => {};

    const ctx = canvas.getContext("2d");
    if (!ctx) return () => {};

    let rafId = 0;
    const padY = 22;

    const setupAndDraw = () => {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      if (!iw || !ih) return;

      canvas.width = iw;
      canvas.height = ih + padY * 2;
      canvas.hidden = false;
      img.hidden = true;

      const splitX = Math.floor(iw * 0.431);
      const startTs = performance.now();

      const drawFrame = (now) => {
        if (!overlay || overlay.classList.contains("done")) {
          rafId = 0;
          return;
        }
        const t = (now - startTs) * 0.001;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Gently float the airplane + tow bridle on the right
        const planeBob = Math.sin(t * 3.4) * 3.0;
        ctx.drawImage(img, splitX, 0, iw - splitX, ih, splitX, padY + planeBob, iw - splitX, ih);

        // Smooth 2px cloth-wave columns trailing left from the spreader bar
        const step = 2;
        for (let sx = 0; sx < splitX; sx += step) {
          const w = Math.min(step, splitX - sx);
          const distRatio = (splitX - sx) / splitX;
          const amp = Math.pow(distRatio, 1.15) * 18;
          const dy = planeBob * (1 - distRatio * 0.4) + Math.sin(t * 8.2 - distRatio * 6.5) * amp;
          ctx.drawImage(img, sx, 0, w, ih, sx, padY + dy, w, ih);
        }

        rafId = requestAnimationFrame(drawFrame);
      };

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawFrame);
    };

    if (img.complete && img.naturalWidth > 0) setupAndDraw();
    else img.addEventListener("load", setupAndDraw, { once: true });

    return () => {
      if (img.complete && img.naturalWidth > 0 && !rafId) setupAndDraw();
    };
  }

  function initFlightIntro() {
    const overlay = $("flightIntroOverlay");
    const skipBtn = $("introSkipBtn");
    const replayBtn = $("replayIntroBtn");
    if (!overlay) {
      if (typeof state.onRevealStarted === "function") state.onRevealStarted();
      return;
    }

    const resumeFlagWave = initBannerFlagWave(overlay);
    let timers = [];
    const clearTimers = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };

    const finishIntro = () => {
      clearTimers();
      document.body.classList.remove("intro-active");
      overlay.classList.remove("playing", "window-phase", "reveal-inside", "expand-full");
      overlay.classList.add("done");
      if (typeof state.onRevealStarted === "function") state.onRevealStarted();
    };

    const startIntro = () => {
      clearTimers();
      if (prefersReducedMotion) {
        finishIntro();
        return;
      }

      document.body.classList.add("intro-active");
      overlay.classList.remove("done", "playing", "window-phase", "reveal-inside", "expand-full");
      resumeFlagWave();
      void overlay.offsetWidth;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          overlay.classList.add("playing");
        });
      });

      timers.push(setTimeout(() => overlay.classList.add("window-phase"), 2850));
      timers.push(
        setTimeout(() => {
          overlay.classList.add("reveal-inside");
          if (typeof state.onRevealStarted === "function") state.onRevealStarted();
        }, 3300)
      );
      timers.push(setTimeout(() => overlay.classList.add("expand-full"), 4000));
      timers.push(setTimeout(finishIntro, 4600));
    };

    if (skipBtn) skipBtn.addEventListener("click", finishIntro);
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        closeDrawer();
        window.scrollTo({ top: 0, behavior: "instant" });
        startIntro();
      });
    }

    startIntro();
  }

  // =========================================================================
  // 2. PERSISTENT 3D THREE.JS SCROLL BACKGROUND (4 REALISTIC ROTATING MODELS)
  // =========================================================================
  function createSpinningRotorTexture(bladeCount) {
    const THREE = window.THREE;
    const size = 512;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    const cx = size / 2;

    // Very faint natural aerodynamic prop-wash ring (no artificial neon glow)
    const wash = ctx.createRadialGradient(cx, cx, 20, cx, cx, cx - 10);
    wash.addColorStop(0.0, "rgba(0, 0, 0, 0)");
    wash.addColorStop(0.55, "rgba(180, 198, 224, 0.04)");
    wash.addColorStop(0.92, "rgba(210, 224, 245, 0.11)");
    wash.addColorStop(1.0, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = wash;
    ctx.beginPath();
    ctx.arc(cx, cx, cx - 8, 0, Math.PI * 2);
    ctx.fill();

    // Realistic physical dark carbon-fiber scimitar blades + subtle motion blur trail
    for (let i = 0; i < bladeCount; i++) {
      const baseAngle = (i * Math.PI * 2) / bladeCount;
      ctx.save();
      ctx.translate(cx, cx);
      ctx.rotate(baseAngle);

      // Soft trailing shutter-motion blur wedge behind the spinning carbon blade
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.arc(0, 0, cx - 14, -0.42, 0.02, false);
      ctx.closePath();
      const blurGrad = ctx.createLinearGradient(0, -cx * 0.4, cx - 16, 0);
      blurGrad.addColorStop(0, "rgba(24, 30, 42, 0.02)");
      blurGrad.addColorStop(1, "rgba(35, 45, 62, 0.28)");
      ctx.fillStyle = blurGrad;
      ctx.fill();

      // Main dark satin carbon-fiber blade
      const bladeGrad = ctx.createLinearGradient(16, -18, cx - 12, 18);
      bladeGrad.addColorStop(0.0, "#1c222d");
      bladeGrad.addColorStop(0.5, "#12161e");
      bladeGrad.addColorStop(1.0, "#242c3a");
      ctx.fillStyle = bladeGrad;
      ctx.beginPath();
      ctx.moveTo(16, -8);
      ctx.quadraticCurveTo(cx * 0.48, -32, cx - 16, -8);
      ctx.quadraticCurveTo(cx - 10, 2, cx - 16, 12);
      ctx.quadraticCurveTo(cx * 0.44, 18, 16, 9);
      ctx.closePath();
      ctx.fill();

      // Subtle leading-edge specular highlight & crisp pale-silver safety tip
      ctx.strokeStyle = "rgba(205, 220, 240, 0.48)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(22, -7);
      ctx.quadraticCurveTo(cx * 0.48, -30, cx - 22, -8);
      ctx.stroke();

      ctx.fillStyle = "rgba(225, 234, 246, 0.88)";
      ctx.beginPath();
      ctx.moveTo(cx - 28, -9);
      ctx.lineTo(cx - 16, -6);
      ctx.lineTo(cx - 16, 11);
      ctx.lineTo(cx - 28, 12);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    // Center CNC titanium rotor nut cap
    const hubGrad = ctx.createRadialGradient(cx - 3, cx - 3, 2, cx, cx, 16);
    hubGrad.addColorStop(0, "#e2ebf8");
    hubGrad.addColorStop(0.65, "#6b788c");
    hubGrad.addColorStop(1, "#1e2530");
    ctx.fillStyle = hubGrad;
    ctx.beginPath();
    ctx.arc(cx, cx, 15, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  const BG_MODEL_CATALOG = [
    {
      key: "quad",
      label: "MODEL 01 // TACTICAL QUAD UAV",
      image: "assets/drone-tactical-quad.png",
      rotors: [
        { u: 0.165, v: 0.415, r: 0.148, rx: 1.18, ry: 0.0, blades: 3, dir: 1, speed: 0.27 },
        { u: 0.427, v: 0.200, r: 0.132, rx: 1.18, ry: 0.0, blades: 3, dir: -1, speed: 0.31 },
        { u: 0.832, v: 0.312, r: 0.142, rx: 1.18, ry: 0.0, blades: 3, dir: 1, speed: 0.29 },
        { u: 0.654, v: 0.608, r: 0.165, rx: 1.18, ry: 0.0, blades: 3, dir: -1, speed: 0.25 }
      ]
    },
    {
      key: "vtol",
      label: "MODEL 02 // HYBRID VTOL WING",
      image: "assets/drone-hybrid-vtol.png",
      rotors: [
        { u: 0.238, v: 0.466, r: 0.128, rx: 0.48, ry: -0.68, blades: 3, dir: 1, speed: 0.29 },
        { u: 0.550, v: 0.616, r: 0.138, rx: 0.48, ry: -0.68, blades: 3, dir: -1, speed: 0.27 },
        { u: 0.468, v: 0.295, r: 0.088, rx: 1.20, ry: 0.0, blades: 2, dir: -1, speed: 0.33 },
        { u: 0.754, v: 0.402, r: 0.088, rx: 1.20, ry: 0.0, blades: 2, dir: 1, speed: 0.31 }
      ]
    }
  ];

  function initBackgroundDrone() {
    if (state.bgStarted) return;
    state.bgStarted = true;
    const THREE = window.THREE;
    const canvas = $("bg-drone-canvas");
    if (!canvas || !THREE) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040507, 0.03);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.42, 8.8);

    const grid = new THREE.GridHelper(32, 34, 0x2f74ff, 0x0f1a2d);
    grid.position.y = -2.45;
    grid.material.transparent = true;
    grid.material.opacity = 0.28;
    scene.add(grid);

    const pCount = 700;
    const pArr = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pArr[i * 3] = (Math.random() - 0.5) * 26;
      pArr[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pArr[i * 3 + 2] = (Math.random() - 0.5) * 24 - 2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pArr, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0x7cc4ff, size: 0.05, transparent: true, opacity: 0.48 })
    );
    scene.add(particles);

    const flightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.1, 0.26, 0.72),
      new THREE.Vector3(-1.35, -0.22, 2.35),
      new THREE.Vector3(1.55, 0.65, -2.05),
      new THREE.Vector3(-1.05, 0.44, 1.85),
      new THREE.Vector3(1.25, -0.14, -0.95),
      new THREE.Vector3(0.45, 0.52, -2.35)
    ]);
    const pathLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(flightCurve.getPoints(140)),
      new THREE.LineBasicMaterial({ color: 0x4e7ab8, transparent: true, opacity: 0.16 })
    );
    scene.add(pathLine);

    const shCanvas = document.createElement("canvas");
    shCanvas.width = 128;
    shCanvas.height = 128;
    const shCtx = shCanvas.getContext("2d");
    if (shCtx) {
      const shGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
      shGrad.addColorStop(0, "rgba(78, 122, 184, 0.28)");
      shGrad.addColorStop(0.55, "rgba(18, 34, 62, 0.12)");
      shGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      shCtx.fillStyle = shGrad;
      shCtx.fillRect(0, 0, 128, 128);
    }
    const shadowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 3.0),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(shCanvas),
        transparent: true,
        depthWrite: false
      })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.set(1.1, -2.43, 0.72);
    scene.add(shadowDisc);

    const rotorTex2 = createSpinningRotorTexture(2);
    const rotorTex3 = createSpinningRotorTexture(3);
    const texLoader = new THREE.TextureLoader();

    const loadedTextures = {};
    BG_MODEL_CATALOG.forEach((spec) => {
      const tex = texLoader.load(spec.image);
      if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
      loadedTextures[spec.key] = tex;
    });

    // Cycle cleanly between the verified blade-free models on every refresh
    let activeIdx = 0;
    try {
      const saved = localStorage.getItem("ultinox_bg_model_idx");
      activeIdx = saved === null ? 0 : (Number(saved) + 1) % BG_MODEL_CATALOG.length;
      if (!Number.isInteger(activeIdx) || activeIdx < 0 || activeIdx >= BG_MODEL_CATALOG.length) activeIdx = 0;
      localStorage.setItem("ultinox_bg_model_idx", String(activeIdx));
    } catch {
      activeIdx = 0;
    }

    const PLANE_W = 6.8;
    const PLANE_H = PLANE_W * (756 / 1344);
    let aircraft = null;
    const chip = $("bgModelChip");

    function mountBgModel(idx) {
      if (aircraft && aircraft.root) scene.remove(aircraft.root);
      const spec = BG_MODEL_CATALOG[idx];
      const root = new THREE.Group();

      const bodyMat = new THREE.MeshBasicMaterial({
        map: loadedTextures[spec.key],
        transparent: true,
        alphaTest: 0.03,
        side: THREE.DoubleSide
      });
      const bodyPlane = new THREE.Mesh(new THREE.PlaneGeometry(PLANE_W, PLANE_H), bodyMat);
      root.add(bodyPlane);

      const rotors = spec.rotors.map((rCfg) => {
        const holder = new THREE.Group();
        holder.position.set((rCfg.u - 0.5) * PLANE_W, (0.5 - rCfg.v) * PLANE_H, 0.14);
        holder.rotation.set(rCfg.rx, rCfg.ry, 0);

        const dia = rCfg.r * PLANE_W * 2;
        const discMat = new THREE.MeshBasicMaterial({
          map: rCfg.blades === 2 ? rotorTex2 : rotorTex3,
          transparent: true,
          depthWrite: false,
          opacity: 0.96,
          side: THREE.DoubleSide
        });
        const disc = new THREE.Mesh(new THREE.PlaneGeometry(dia, dia), discMat);
        disc.rotation.z = Math.random() * Math.PI;
        holder.add(disc);
        root.add(holder);
        return { mesh: disc, dir: rCfg.dir, speed: rCfg.speed || 0.29 };
      });

      scene.add(root);
      aircraft = { root, rotors };
      if (chip) chip.textContent = spec.label + " ↻";
    }

    mountBgModel(activeIdx);

    if (chip) {
      chip.addEventListener("click", () => {
        activeIdx = (activeIdx + 1) % BG_MODEL_CATALOG.length;
        try {
          localStorage.setItem("ultinox_bg_model_idx", String(activeIdx));
        } catch {}
        mountBgModel(activeIdx);
      });
    }

    function resize() {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      pathLine.scale.x = Math.min(1, Math.max(0.5, camera.aspect * 0.85));
    }
    window.addEventListener("resize", resize);
    resize();

    const progressBar = $("headerProgressBar");
    const gaugeMarker = $("gaugeMarker");
    const gaugeLabel = $("gaugeLabel");
    const trackedSections = Array.from(document.querySelectorAll("[data-scroll-label]"));

    let scrollRatio = 0;
    function syncScrollUI() {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollRatio = Math.max(0, Math.min(1, window.scrollY / docH));
      if (progressBar) progressBar.style.width = (scrollRatio * 100).toFixed(1) + "%";
      if (gaugeMarker) gaugeMarker.style.top = (scrollRatio * 100).toFixed(1) + "%";

      const midY = window.innerHeight * 0.42;
      let label = "LANDING";
      for (const sec of trackedSections) {
        const r = sec.getBoundingClientRect();
        if (r.top <= midY && r.bottom >= midY * 0.4) {
          label = sec.dataset.scrollLabel || label;
        }
      }
      if (gaugeLabel) gaugeLabel.textContent = label;
    }
    window.addEventListener("scroll", syncScrollUI, { passive: true });
    syncScrollUI();

    let pointerX = 0;
    let pointerY = 0;
    let smoothPX = 0;
    let smoothPY = 0;
    window.addEventListener(
      "pointermove",
      (ev) => {
        pointerX = (ev.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        pointerY = (ev.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      },
      { passive: true }
    );

    let smoothScroll = 0;
    let t = 0;
    const gridCellStep = 32 / 34;
    function animate() {
      t += 0.016;
      const prevScroll = smoothScroll;
      smoothScroll += (scrollRatio - smoothScroll) * 0.075;
      const scrollVel = smoothScroll - prevScroll;
      smoothPX += (pointerX - smoothPX) * 0.06;
      smoothPY += (pointerY - smoothPY) * 0.06;

      const u = Math.max(0.001, Math.min(0.999, smoothScroll));
      const curvePos = flightCurve.getPointAt(u);
      const tangent = flightCurve.getTangentAt(u);
      const xSpan = Math.min(1, Math.max(0.5, camera.aspect * 0.85));

      if (aircraft) {
        // Real 3D spline corridor flight + banked turning along Z depth
        const floatX = Math.sin(t * 0.72) * 0.16;
        const floatY = Math.sin(t * 1.9) * 0.12 + Math.cos(t * 1.05) * 0.05;
        const floatZ = Math.cos(t * 0.64) * 0.18;
        const ax = curvePos.x * xSpan + floatX;
        const ay = curvePos.y + floatY;
        const az = curvePos.z + floatZ;
        aircraft.root.position.set(ax, ay, az);

        const rawYaw = tangent.x * 0.36 + Math.sin(t * 0.55) * 0.14 + smoothPX * 0.16;
        const rawPitch = -tangent.y * 0.26 + Math.sin(t * 1.35) * 0.05 - smoothPY * 0.08 - scrollVel * 1.3;
        const rawRoll = -tangent.x * 0.32 - Math.cos(t * 0.72) * 0.07 - smoothPX * 0.12;
        aircraft.root.rotation.y = Math.max(-0.36, Math.min(0.36, rawYaw));
        aircraft.root.rotation.x = Math.max(-0.26, Math.min(0.26, rawPitch));
        aircraft.root.rotation.z = Math.max(-0.28, Math.min(0.28, rawRoll));

        const altFactor = Math.max(0.45, 1.15 - (ay + 0.6) * 0.18);
        shadowDisc.position.set(ax, -2.43, az);
        shadowDisc.scale.set(altFactor, altFactor, 1);

        const throttleBoost = Math.min(0.18, Math.abs(scrollVel) * 4.2 + smoothScroll * 0.1);
        aircraft.rotors.forEach((r) => {
          r.mesh.rotation.z += (r.speed + throttleBoost) * r.dir;
        });
      }

      const posAttr = pGeo.getAttribute("position");
      const zSpeed = 0.02 + Math.min(0.18, Math.abs(scrollVel) * 6.5);
      for (let i = 0; i < pCount; i++) {
        let pz = posAttr.array[i * 3 + 2] + zSpeed;
        if (pz > 10) pz -= 24;
        posAttr.array[i * 3 + 2] = pz;
      }
      posAttr.needsUpdate = true;

      grid.position.z = ((t * 1.15 + smoothScroll * 6) % gridCellStep);
      const camBaseZ = camera.aspect < 0.8 ? 11.2 : 8.8;
      camera.position.set(
        curvePos.x * 0.32 * xSpan + smoothPX * 0.85,
        0.44 + curvePos.y * 0.25 - smoothPY * 0.42 + Math.sin(smoothScroll * Math.PI) * 0.35,
        camBaseZ - Math.sin(smoothScroll * Math.PI) * 0.9
      );
      camera.lookAt(curvePos.x * 0.42 * xSpan, curvePos.y * 0.32, curvePos.z * 0.32);
      renderer.render(scene, camera);

      if (!prefersReducedMotion) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  // =========================================================================
  // 3. FLIPKART-STYLE DRONE CATEGORIES + SHELF + SEPARATE COURSES + R&D
  // =========================================================================
  const CATEGORY_META = [
    { name: "RC Trainer Aircraft", code: "01 / FIXED-WING", desc: "Beginner high-wing airframes built for stable solo flights." },
    { name: "Trainer Drone", code: "02 / MULTI-ROTOR", desc: "GPS-stabilized quadcopters and utility payload trainers." },
    { name: "4D RC Aerobatic", code: "03 / 4D AEROBATIC", desc: "Variable-pitch reverse-thrust jets for extreme maneuvers." },
    { name: "FPV Drone", code: "04 / DIGITAL FPV", desc: "T700 carbon freestyle racers and 1080p cine quads." }
  ];

  function renderCategoryShelf() {
    const shelf = $("categoryShelf");
    const grid = $("shelfProductGrid");
    const titleEl = $("shelfCategoryTitle");
    const pillsEl = $("shelfCatPills");
    if (!shelf || !grid || !titleEl) return;

    const q = state.searchQuery.trim().toLowerCase();
    const shouldShow = Boolean(state.activeCategory || q);
    shelf.hidden = !shouldShow;
    if (!shouldShow) return;

    const activeCat = state.activeCategory;
    titleEl.textContent = q
      ? `Search results for "${state.searchQuery.trim()}"`
      : activeCat || "All Categories";

    if (pillsEl) {
      pillsEl.innerHTML = CATEGORY_META.map(
        (c) => `<button type="button" class="mini-btn ${c.name === activeCat && !q ? "primary" : ""}" data-open-category="${esc(c.name)}">${esc(c.name)}</button>`
      ).join("");
    }

    const items = state.catalog.products.filter((p) => {
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return p.category === activeCat;
    });

    if (!items.length) {
      grid.innerHTML = `<p class="mono-dim">No matching drones found.</p>`;
      return;
    }

    grid.innerHTML = items
      .map(
        (p, i) => `
        <div class="fk-prod-card">
          <div class="fk-prod-media">
            <img src="${esc(p.primary_image)}" alt="${esc(p.name)}" loading="lazy" />
          </div>
          <div class="wf-item-info">
            <span class="mono-dim">${esc(p.sku)} · ${esc(p.category)}</span>
            <div class="wf-item-title">${i + 1}) ${esc(p.name)}</div>
            <p style="margin:2px 0;font-size:12.5px;color:var(--muted);">${esc(p.summary)}</p>
            <div class="wf-item-sub" style="margin-top:4px;">
              <strong style="font-size:16px;color:#fff;">${formatINRFromPaise(p.price_paise)}</strong>
              <span>${p.stock_qty > 0 ? `${p.stock_qty} in stock` : "OUT OF STOCK"}</span>
            </div>
            <div class="wf-item-btns" style="margin-top:8px;">
              <button type="button" class="mini-btn primary" data-add-sku="${esc(p.sku)}" ${p.stock_qty < 1 ? "disabled" : ""}>+ ADD TO CART</button>
              <button type="button" class="mini-btn" data-spec-sku="${esc(p.sku)}">DETAILS</button>
            </div>
          </div>
        </div>`
      )
      .join("");
  }

  function renderCatalog() {
    const q = state.searchQuery.trim().toLowerCase();
    const { products, courses, rdProjects } = state.catalog;

    // 4 Flipkart-style Category Cards (1 showcase drone image + category name only)
    const catGrid = $("categoryShowcaseGrid");
    if (catGrid) {
      catGrid.innerHTML = CATEGORY_META.map((cat) => {
        const catItems = products.filter((p) => p.category === cat.name);
        const leadImg = catItems[0]?.primary_image || "WhatsApp Image 2026-12-15 at 13.58.37.jpeg";
        const isActive = state.activeCategory === cat.name;
        return `
          <button type="button" class="fk-cat-card ${isActive ? "active" : ""}" data-open-category="${esc(cat.name)}">
            <div class="fk-cat-media">
              <img src="${esc(leadImg)}" alt="${esc(cat.name)}" loading="lazy" />
            </div>
            <div class="fk-cat-body">
              <span class="kicker" style="margin-bottom:2px;">${esc(cat.code)}</span>
              <h3>${esc(cat.name)}</h3>
              <p class="mono-dim" style="margin:0;line-height:1.45;">${esc(cat.desc)}</p>
              <div class="fk-cat-foot">
                <span>${catItems.length} ${catItems.length === 1 ? "MODEL" : "MODELS"}</span>
                <span>VIEW CATEGORY →</span>
              </div>
            </div>
          </button>`;
      }).join("");
    }

    renderCategoryShelf();

    // Separate Flying Courses Section (Beginner -> Intermediate -> Advanced)
    const coursesBox = $("coursesGrid");
    if (coursesBox) {
      const filteredCourses = courses.filter(
        (c) => !q || c.title.toLowerCase().includes(q) || c.level.toLowerCase().includes(q)
      );
      coursesBox.innerHTML = filteredCourses
        .map(
          (c, i) => `
          <article class="course-card">
            <div class="course-media">
              <img src="${esc(c.cover_image)}" alt="${esc(c.title)}" loading="lazy" />
            </div>
            <div class="course-body">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <span class="level-pill">${esc(c.level.toUpperCase())}</span>
                <span class="mono-dim">${c.seats_left} seats left</span>
              </div>
              <h3>${i + 1}) ${esc(c.title)}</h3>
              <p>${esc(c.summary)}</p>
              <div class="wf-item-sub">
                <strong style="font-size:16px;color:#fff;">${formatINRFromPaise(c.fee_paise)}</strong>
                <span>${esc(c.duration)}</span>
              </div>
              <div class="wf-item-btns" style="margin-top:8px;">
                <button type="button" class="chamfer-btn primary" data-book-course="${c.id}">ENROLL →</button>
                <button type="button" class="chamfer-btn" data-course-info="${c.id}">SYLLABUS</button>
              </div>
            </div>
          </article>`
        )
        .join("");
    }

    // Bottom Garage R&D Section ("Coming Next")
    const rdBox = $("rdGrid");
    if (rdBox) {
      rdBox.innerHTML = rdProjects
        .map(
          (r) => `
          <article class="rd-card">
            <div class="rd-media">
              <img src="${esc(r.image)}" alt="${esc(r.title)}" loading="lazy" />
            </div>
            <div class="rd-body">
              <span class="kicker" style="margin-bottom:2px;">${esc(r.tag)} · ${esc(r.eta)}</span>
              <h3>${esc(r.title)}</h3>
              <p>${esc(r.summary)}</p>
              <span class="mono-dim">STATUS: ${esc(r.stage.toUpperCase())}</span>
            </div>
          </article>`
        )
        .join("");
    }
  }

  // =========================================================================
  // 4. CART -> ADDRESS -> RAZORPAY CHECKOUT ENGINE (CARD 6)
  // =========================================================================
  function saveCart() {
    localStorage.setItem("ultinox_cart_v1", JSON.stringify(state.cart));
    renderCartUI();
  }

  function addToCart(sku) {
    const prod = state.catalog.products.find((p) => p.sku === sku);
    if (!prod || prod.stock_qty < 1) return;
    const line = state.cart.find((c) => c.sku === sku);
    if (line) {
      if (line.qty >= prod.stock_qty) {
        showToast("Max available stock reached for this SKU");
        return;
      }
      line.qty += 1;
    } else {
      state.cart.push({ sku: prod.sku, qty: 1 });
    }
    saveCart();
    showToast(`${prod.name} added to cart`);
  }

  function changeCartQty(sku, delta) {
    const idx = state.cart.findIndex((c) => c.sku === sku);
    if (idx === -1) return;
    const prod = state.catalog.products.find((p) => p.sku === sku);
    const next = state.cart[idx].qty + delta;
    if (next <= 0) state.cart.splice(idx, 1);
    else if (!prod || next <= prod.stock_qty) state.cart[idx].qty = next;
    saveCart();
  }

  function switchCheckoutTab(tabName) {
    state.checkoutTab = tabName;
    document.querySelectorAll(".step-pill").forEach((b) => b.classList.toggle("active", b.dataset.chkTab === tabName));
    const panes = { cart: $("pane-cart"), address: $("pane-address"), payment: $("pane-payment") };
    Object.entries(panes).forEach(([k, el]) => {
      if (el) el.hidden = k !== tabName;
    });
  }

  function renderCartUI() {
    const countEl = $("cartCount");
    const totalCount = state.cart.reduce((s, c) => s + c.qty, 0);
    if (countEl) countEl.textContent = String(totalCount);

    const listEl = $("inlineCartItems");
    const sumEl = $("inlinePriceSummary");
    if (!listEl || !sumEl) return;

    if (!state.cart.length) {
      listEl.innerHTML = `<p class="mono-dim" style="padding:10px;">Cart is empty. Click "+ ADD TO CART" on any drone above.</p>`;
      sumEl.innerHTML = `<div class="sum-row total"><span>ESTIMATED TOTAL</span><span>₹0</span></div>`;
      return;
    }

    let sub = 0;
    let gst = 0;
    listEl.innerHTML = state.cart
      .map((item) => {
        const prod = state.catalog.products.find((p) => p.sku === item.sku);
        if (!prod) return "";
        const lineSub = prod.price_paise * item.qty;
        sub += lineSub;
        gst += Math.round((lineSub * (prod.gst_rate || 18)) / 100);
        return `
          <div class="cart-line">
            <div>
              <strong>${esc(prod.name)}</strong>
              <div class="mono-dim">${formatINRFromPaise(prod.price_paise)} each</div>
            </div>
            <div class="qty-controls">
              <button type="button" data-qty-sku="${esc(prod.sku)}" data-delta="-1">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-sku="${esc(prod.sku)}" data-delta="1">+</button>
            </div>
          </div>`;
      })
      .join("");

    const shipping = sub >= 2500000 ? 0 : 25000;
    const total = sub + gst + shipping;
    sumEl.innerHTML = `
      <div class="sum-row"><span>Subtotal</span><span>${formatINRFromPaise(sub)}</span></div>
      <div class="sum-row"><span>GST (18%)</span><span>${formatINRFromPaise(gst)}</span></div>
      <div class="sum-row"><span>Courier Shipping</span><span>${shipping === 0 ? "FREE" : formatINRFromPaise(shipping)}</span></div>
      <div class="sum-row total"><span>Total Payable</span><span>${formatINRFromPaise(total)}</span></div>
    `;
  }

  async function submitCheckoutAddress(e) {
    e.preventDefault();
    if (!state.cart.length) {
      showToast("Add at least 1 drone to checkout");
      switchCheckoutTab("cart");
      return;
    }

    const payload = {
      items: state.cart,
      consentAccepted: $("chkConsent")?.checked === true,
      buyer: {
        name: $("chkName")?.value || "",
        phone: $("chkPhone")?.value || "",
        email: $("chkEmail")?.value || "",
        pincode: $("chkPincode")?.value || "",
        address: $("chkAddress")?.value || "",
        city: $("chkCity")?.value || "",
        state: $("chkState")?.value || "",
        gstin: $("chkGstin")?.value || ""
      }
    };

    try {
      const resp = await fetch("/api/orders/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Checkout failed");

      state.pendingOrder = data;
      renderPaymentStep(data, payload.buyer);
      switchCheckoutTab("payment");
    } catch (err) {
      showToast(err.message);
    }
  }

  function renderPaymentStep(orderData, buyer) {
    const box = $("paymentReviewBox");
    if (!box) return;
    box.innerHTML = `
      <div class="sum-row"><span>Order Ref</span><strong>${esc(orderData.orderNumber)}</strong></div>
      <div class="sum-row"><span>Razorpay Order</span><span>${esc(orderData.razorpayOrderId)}</span></div>
      <div class="sum-row"><span>GST Split (${esc(orderData.gstType)})</span><span>${formatINRFromPaise(orderData.gstPaise)}</span></div>
      <div class="sum-row total"><span>Payable Amount</span><span>${formatINRFromPaise(orderData.totalPaise)}</span></div>
      <div style="margin-top:12px;">
        <button type="button" class="chamfer-btn primary full-btn" id="triggerPayBtn">
          ${orderData.mode === "razorpay" ? "PAY VIA RAZORPAY (UPI / CARD) →" : "COMPLETE VERIFIED TEST PAYMENT →"}
        </button>
      </div>
      <p class="mono-dim" style="margin-top:8px;">
        Server-verified INR pricing &amp; HMAC-SHA256 payment signature check active.
      </p>
    `;

    const payBtn = $("triggerPayBtn");
    if (!payBtn) return;
    payBtn.addEventListener("click", () => launchPaymentGateway(orderData, buyer));
  }

  async function verifyPaymentWithServer(kind, razorpayOrderId, razorpayPaymentId, razorpaySignature) {
    const resp = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, razorpayOrderId, razorpayPaymentId, razorpaySignature })
    });
    const result = await resp.json();
    if (!resp.ok) throw new Error(result.error || "Signature verification failed");
    return result;
  }

  async function launchPaymentGateway(orderData, buyer) {
    if (orderData.mode === "razorpay" && window.Razorpay) {
      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.totalPaise,
        currency: "INR",
        name: "ULTINOX Aerospace",
        description: orderData.orderNumber || orderData.bookingRef,
        order_id: orderData.razorpayOrderId,
        prefill: { name: buyer.name, email: buyer.email, contact: buyer.phone },
        theme: { color: "#4e7ab8" },
        handler: async (res) => {
          try {
            const verified = await verifyPaymentWithServer(
              orderData.kind,
              res.razorpay_order_id,
              res.razorpay_payment_id,
              res.razorpay_signature
            );
            handlePaidSuccess(verified, orderData.kind);
          } catch (e) {
            showToast(e.message);
          }
        }
      });
      rzp.open();
      return;
    }

    // Verified Sandbox Payment flow (real HMAC signature issued by server.js)
    try {
      const verified = await verifyPaymentWithServer(
        orderData.kind,
        orderData.razorpayOrderId,
        orderData.sandboxPaymentId,
        orderData.sandboxSignature
      );
      handlePaidSuccess(verified, orderData.kind);
    } catch (e) {
      showToast(e.message);
    }
  }

  async function handlePaidSuccess(verified, kind) {
    if (kind === "order") {
      state.cart = [];
      saveCart();
      const box = $("paymentReviewBox");
      if (box) {
        box.innerHTML = `
          <div style="color:#7cc4ff;font-weight:700;margin-bottom:6px;">✓ PAYMENT VERIFIED &amp; ORDER CONFIRMED</div>
          <div class="sum-row"><span>Invoice Ref</span><strong>${esc(verified.orderNumber)}</strong></div>
          <div class="sum-row"><span>Status</span><strong>${esc(verified.status)}</strong></div>
          <div class="sum-row total"><span>Paid Total</span><span>${formatINRFromPaise(verified.totalPaise)}</span></div>
        `;
      }
      showToast(`Order ${verified.orderNumber} paid & logged!`);
    } else {
      closeModal();
      showToast(`Course booking ${verified.receiptRef} confirmed!`);
    }
    await loadLiveCatalog();
  }

  // =========================================================================
  // 5. MODALS (PRODUCT DETAILS + COURSE BOOKING) & DRAWER
  // =========================================================================
  function openModal(html) {
    const back = $("modalBackdrop");
    const content = $("modalContent");
    if (!back || !content) return;
    content.innerHTML = html;
    back.classList.add("open");
    document.body.classList.add("modal-open");
  }

  function closeModal() {
    const back = $("modalBackdrop");
    if (back) back.classList.remove("open");
    document.body.classList.remove("modal-open");
  }

  function openSpecModal(sku) {
    const p = state.catalog.products.find((x) => x.sku === sku);
    if (!p) return;
    const specRows = Object.entries(p.specs || {})
      .map(([k, v]) => `<div class="contact-row"><span>${esc(k.toUpperCase())}</span><strong>${esc(v)}</strong></div>`)
      .join("");
    openModal(`
      <span class="kicker">${esc(p.sku)} · ${esc(p.category)}</span>
      <h2 class="section-title" style="font-size:24px;margin-bottom:12px;">${esc(p.name)}</h2>
      <div style="background:#f3f6fb;padding:12px;margin-bottom:14px;">
        <img src="${esc(p.primary_image)}" alt="${esc(p.name)}" style="max-height:220px;margin:0 auto;object-fit:contain;" />
      </div>
      <p style="color:#c2cde0;">${esc(p.summary)}</p>
      <div class="contact-table" style="margin-bottom:16px;">${specRows}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <strong style="font-size:22px;">${formatINRFromPaise(p.price_paise)}</strong>
        <button type="button" class="chamfer-btn primary" id="mAddBtn">+ ADD TO CART</button>
      </div>
    `);
    const b = $("mAddBtn");
    if (b) {
      b.addEventListener("click", () => {
        addToCart(p.sku);
        closeModal();
      });
    }
  }

  function openCourseModal(courseId, focusBooking) {
    const c = state.catalog.courses.find((x) => x.id === Number(courseId));
    if (!c) return;
    const syl = (c.syllabus || []).map((s) => `<li>${esc(s)}</li>`).join("");
    openModal(`
      <span class="kicker">${esc(c.level.toUpperCase())} · ${esc(c.duration)}</span>
      <h2 class="section-title" style="font-size:24px;margin-bottom:10px;">${esc(c.title)}</h2>
      <p style="color:#c2cde0;">${esc(c.summary)}</p>
      <ul style="color:#dbe5f5;padding-left:18px;margin-bottom:16px;">${syl}</ul>
      <div class="contact-table" style="margin-bottom:16px;">
        <div class="contact-row"><span>SCHEDULE</span><strong>${esc(c.schedule)}</strong></div>
        <div class="contact-row"><span>VENUE</span><strong>${esc(c.venue)}</strong></div>
        <div class="contact-row"><span>SEATS AVAILABLE</span><strong>${c.seats_left} / ${c.max_seats}</strong></div>
        <div class="contact-row"><span>COURSE FEE (EX-GST)</span><strong>${formatINRFromPaise(c.fee_paise)}</strong></div>
      </div>
      ${
        focusBooking
          ? `<form id="courseBookForm" class="checkout-pane">
              <div class="mini-grid">
                <div class="field"><label for="cbName">STUDENT NAME</label><input id="cbName" required placeholder="Full name" /></div>
                <div class="field"><label for="cbPhone">WHATSAPP NUMBER</label><input id="cbPhone" type="tel" required placeholder="+91 9XXXXXXXXX" /></div>
              </div>
              <div class="field"><label for="cbEmail">EMAIL FOR CERTIFICATE</label><input id="cbEmail" type="email" required placeholder="student@domain.in" /></div>
              <label class="consent-row"><input type="checkbox" id="cbConsent" required /><span>DPDP Act 2023 training enrolment consent.</span></label>
              <button type="submit" class="chamfer-btn primary full-btn">PAY SEAT FEE &amp; ENROLL →</button>
            </form>`
          : `<button type="button" class="chamfer-btn primary" id="openEnrollNow">ENROLL IN THIS COURSE →</button>`
      }
    `);

    const openEnroll = $("openEnrollNow");
    if (openEnroll) openEnroll.addEventListener("click", () => openCourseModal(courseId, true));

    const form = $("courseBookForm");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const buyer = {
          name: $("cbName")?.value || "",
          email: $("cbEmail")?.value || "",
          phone: $("cbPhone")?.value || ""
        };
        try {
          const resp = await fetch("/api/courses/book", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ courseId: c.id, ...buyer, consentAccepted: $("cbConsent")?.checked === true })
          });
          const orderData = await resp.json();
          if (!resp.ok) throw new Error(orderData.error || "Booking failed");
          await launchPaymentGateway(orderData, buyer);
        } catch (err) {
          showToast(err.message);
        }
      });
    }
  }

  function openDrawer() {
    $("sideDrawer")?.classList.add("open");
    $("drawerBackdrop")?.classList.add("open");
    $("hamburgerBtn")?.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
  }

  function closeDrawer() {
    $("sideDrawer")?.classList.remove("open");
    $("drawerBackdrop")?.classList.remove("open");
    $("hamburgerBtn")?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
  }

  // =========================================================================
  // 6. CATALOG SYNC + BOOTSTRAP
  // =========================================================================
  async function loadLiveCatalog() {
    try {
      const resp = await fetch("/api/catalog", { cache: "no-store" });
      if (!resp.ok) throw new Error("offline");
      const data = await resp.json();
      state.catalog = data;
      const badge = $("paymentStatusBadge");
      if (badge) {
        badge.textContent =
          data.paymentMode === "razorpay"
            ? "RAZORPAY GATEWAY ACTIVE (LIVE/TEST)"
            : "SANDBOX CHECKOUT ACTIVE (HMAC VERIFIED)";
      }
    } catch {
      // Fall back cleanly if opened directly on file://
    }
    renderCatalog();
    renderCartUI();
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderCatalog();
    renderCartUI();
    loadLiveCatalog();

    const searchEl = $("catalogSearchInput");
    if (searchEl) {
      searchEl.addEventListener("input", () => {
        state.searchQuery = searchEl.value;
        renderCatalog();
      });
    }

    document.addEventListener("click", (e) => {
      const catBtn = e.target.closest("[data-open-category]");
      if (catBtn) {
        const name = catBtn.dataset.openCategory;
        state.searchQuery = "";
        const searchEl = $("catalogSearchInput");
        if (searchEl) searchEl.value = "";
        state.activeCategory = state.activeCategory === name && !catBtn.closest("#shelfCatPills") ? null : name;
        renderCatalog();
        if (state.activeCategory) $("categoryShelf")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      const jumpLink = e.target.closest("[data-jump-category]");
      if (jumpLink) {
        state.activeCategory = jumpLink.dataset.jumpCategory;
        renderCatalog();
      }

      const addBtn = e.target.closest("[data-add-sku]");
      if (addBtn) addToCart(addBtn.dataset.addSku);

      const specBtn = e.target.closest("[data-spec-sku]");
      if (specBtn) openSpecModal(specBtn.dataset.specSku);

      const bookBtn = e.target.closest("[data-book-course]");
      if (bookBtn) openCourseModal(bookBtn.dataset.bookCourse, true);

      const infoBtn = e.target.closest("[data-course-info]");
      if (infoBtn) openCourseModal(infoBtn.dataset.courseInfo, false);

      const qtyBtn = e.target.closest("[data-qty-sku]");
      if (qtyBtn) changeCartQty(qtyBtn.dataset.qtySku, Number(qtyBtn.dataset.delta));

      const tabBtn = e.target.closest("[data-chk-tab]");
      if (tabBtn) switchCheckoutTab(tabBtn.dataset.chkTab);
    });

    $("closeCategoryShelfBtn")?.addEventListener("click", () => {
      state.activeCategory = null;
      state.searchQuery = "";
      const searchEl = $("catalogSearchInput");
      if (searchEl) searchEl.value = "";
      renderCatalog();
    });

    $("toAddressStepBtn")?.addEventListener("click", () => {
      if (!state.cart.length) {
        showToast("Your cart is empty");
        return;
      }
      switchCheckoutTab("address");
    });

    $("pane-address")?.addEventListener("submit", submitCheckoutAddress);
    $("cartBtn")?.addEventListener("click", () => {
      $("checkout-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
      switchCheckoutTab("cart");
    });

    $("hamburgerBtn")?.addEventListener("click", openDrawer);
    $("drawerCloseBtn")?.addEventListener("click", closeDrawer);
    $("drawerBackdrop")?.addEventListener("click", closeDrawer);
    document.querySelectorAll("#sideDrawer a").forEach((a) => a.addEventListener("click", closeDrawer));

    $("modalCloseBtn")?.addEventListener("click", closeModal);
    $("modalBackdrop")?.addEventListener("click", (e) => {
      if (e.target === $("modalBackdrop")) closeModal();
    });

    const queryForm = $("queryForm");
    if (queryForm) {
      queryForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
          track: $("qType")?.value || "General",
          name: $("qName")?.value || "",
          email: $("qEmail")?.value || "",
          phone: $("qPhone")?.value || "",
          message: $("qMsg")?.value || "",
          consentAccepted: $("qConsent")?.checked === true
        };
        try {
          const resp = await fetch("/api/queries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await resp.json();
          if (!resp.ok) throw new Error(data.error || "Could not submit enquiry");
          const box = $("queryConfirmation");
          if (box) {
            box.hidden = false;
            box.innerHTML = `Enquiry #${data.id} logged under <strong>${esc(data.track)}</strong>. Our team will contact you shortly.`;
          }
          queryForm.reset();
          showToast("Enquiry saved securely!");
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    state.onRevealStarted = initBackgroundDrone;
    initFlightIntro();
  });
})();
