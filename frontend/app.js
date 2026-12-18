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
  // 2. PERSISTENT 3D THREE.JS SCROLL BACKGROUND (PHOTOREALISTIC HYBRID VTOL)
  // =========================================================================
  function createStudioEnvironment(renderer) {
    const THREE = window.THREE;
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d");

    // Deep obsidian studio gradient base
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#1d2c44");
    grad.addColorStop(0.35, "#0d1422");
    grad.addColorStop(0.52, "#193052");
    grad.addColorStop(0.56, "#060910");
    grad.addColorStop(1.0, "#020305");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Overhead crisp softbox light strips for realistic brushed metal & glass reflections
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.fillRect(60, 18, 170, 26);
    ctx.fillRect(280, 22, 160, 20);

    // Cool steel-blue & cyan rim bounce cards
    const rimGrad = ctx.createRadialGradient(110, 128, 6, 110, 128, 84);
    rimGrad.addColorStop(0, "rgba(103, 194, 255, 0.85)");
    rimGrad.addColorStop(1, "rgba(47, 116, 255, 0)");
    ctx.fillStyle = rimGrad;
    ctx.fillRect(20, 44, 180, 168);

    const envTex = new THREE.CanvasTexture(c);
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    if (THREE.sRGBEncoding) envTex.encoding = THREE.sRGBEncoding;

    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromEquirectangular(envTex);
    envTex.dispose();
    pmrem.dispose();
    return envRT.texture;
  }

  function createCarbonTextureSet() {
    const THREE = window.THREE;
    const size = 256;
    const col = document.createElement("canvas");
    col.width = col.height = size;
    const ctx = col.getContext("2d");

    ctx.fillStyle = "#161b23";
    ctx.fillRect(0, 0, size, size);

    // 2x2 diagonal carbon twill weave
    const cell = 8;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const phase = ((x / cell) + (y / cell)) % 2 === 0;
        ctx.fillStyle = phase ? "#242c38" : "#11161d";
        ctx.fillRect(x, y, cell - 1, cell - 1);
        ctx.fillStyle = phase ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.22)";
        ctx.fillRect(x + 1, y + 1, cell - 3, 2);
      }
    }

    const tex = new THREE.CanvasTexture(col);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
  }

  function createTitaniumPanelTexture() {
    const THREE = window.THREE;
    const size = 512;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");

    // Matte aerospace brushed titanium base
    const base = ctx.createLinearGradient(0, 0, size, size);
    base.addColorStop(0, "#4e5766");
    base.addColorStop(0.5, "#3b4350");
    base.addColorStop(1, "#495261");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    // Subtle directional metal grain streaks
    for (let i = 0; i < 650; i++) {
      const y = (i * 73) % size;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.035)";
      ctx.fillRect(0, y, size, 1);
    }

    // Crisp recessed aerospace panel seam lines & rivets
    ctx.strokeStyle = "rgba(12, 16, 24, 0.55)";
    ctx.lineWidth = 2;
    [128, 256, 384].forEach((pos) => {
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(size, pos);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, size);
      ctx.stroke();
    });

    ctx.fillStyle = "rgba(210, 224, 245, 0.35)";
    for (let gx = 16; gx < size; gx += 128) {
      for (let gy = 16; gy < size; gy += 128) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  function createPropBlurTexture() {
    const THREE = window.THREE;
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d");
    const cx = 128;
    const grad = ctx.createRadialGradient(cx, cx, 14, cx, cx, 124);
    grad.addColorStop(0.0, "rgba(124, 196, 255, 0.0)");
    grad.addColorStop(0.45, "rgba(160, 190, 230, 0.08)");
    grad.addColorStop(0.86, "rgba(78, 122, 184, 0.16)");
    grad.addColorStop(0.95, "rgba(124, 196, 255, 0.42)");
    grad.addColorStop(1.0, "rgba(124, 196, 255, 0.0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cx, 124, 0, Math.PI * 2);
    ctx.fill();
    return new THREE.CanvasTexture(c);
  }

  // Smooth cambered lofted airfoil wing with tapered chord & slight wingtip dihedral curl
  function createLoftedWingGeometry(sideSign, span, rootChord, tipChord, sweepZ, tipCurlY, thickness) {
    const THREE = window.THREE;
    const spanSteps = 14;
    const profSteps = 28;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= spanSteps; i++) {
      const s = i / spanSteps;
      const x = sideSign * (0.24 + s * span);
      const chord = rootChord + (tipChord - rootChord) * Math.pow(s, 0.9);
      const zLead = 0.46 - s * sweepZ;
      const wingY = Math.pow(s, 3.2) * tipCurlY + s * 0.04;
      const maxThick = chord * thickness * (1 - s * 0.35);

      for (let j = 0; j <= profSteps; j++) {
        const theta = (j / profSteps) * Math.PI * 2;
        const xc = 0.5 * (1 - Math.cos(theta)); // 0 at leading edge -> 1 at trailing edge
        const yt =
          5 *
          maxThick *
          (0.2969 * Math.sqrt(Math.max(0, xc)) -
            0.126 * xc -
            0.3516 * xc * xc +
            0.2843 * xc * xc * xc -
            0.1015 * xc * xc * xc * xc);
        const camber = 0.032 * chord * Math.sin(Math.PI * xc);
        const upper = Math.sin(theta) >= 0 ? 1 : -1;
        const y = wingY + camber + upper * yt * 0.65;
        const z = zLead - xc * chord;

        positions.push(x, y, z);
        uvs.push(s, xc);
      }
    }

    const row = profSteps + 1;
    for (let i = 0; i < spanSteps; i++) {
      for (let j = 0; j < profSteps; j++) {
        const a = i * row + j;
        const b = (i + 1) * row + j;
        const c = (i + 1) * row + (j + 1);
        const d = i * row + (j + 1);
        if (sideSign > 0) {
          indices.push(a, b, d, b, c, d);
        } else {
          indices.push(a, d, b, b, d, c);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function createScimitarBladeGeo(radius) {
    const THREE = window.THREE;
    const s = new THREE.Shape();
    s.moveTo(0.06, -0.025);
    s.quadraticCurveTo(radius * 0.45, -0.072, radius * 0.96, -0.015);
    s.quadraticCurveTo(radius * 1.01, 0.012, radius * 0.94, 0.034);
    s.quadraticCurveTo(radius * 0.4, 0.042, 0.06, 0.022);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.012,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.004,
      bevelThickness: 0.004
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }

  function createPropeller(bladeCount, radius, bladeMat, tipMat, hubMat, blurMat) {
    const THREE = window.THREE;
    const grp = new THREE.Group();
    const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.22, 20), hubMat);
    spinner.position.y = 0.08;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.095, 0.05, 20), hubMat);
    collar.position.y = -0.02;
    grp.add(spinner, collar);

    const bladeGeo = createScimitarBladeGeo(radius);
    for (let i = 0; i < bladeCount; i++) {
      const arm = new THREE.Group();
      arm.rotation.y = (i * Math.PI * 2) / bladeCount;
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      blade.rotation.x = 0.24;
      const tipBand = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.08, 0.016, 0.045), tipMat);
      tipBand.position.set(radius * 0.93, 0, 0.008);
      tipBand.rotation.x = 0.24;
      arm.add(blade, tipBand);
      grp.add(arm);
    }

    // Translucent spinning rotor motion-blur disc
    const blurDisc = new THREE.Mesh(new THREE.CircleGeometry(radius * 1.01, 36), blurMat);
    blurDisc.rotation.x = -Math.PI / 2;
    blurDisc.position.y = 0.01;
    grp.add(blurDisc);

    return grp;
  }

  function createDroneMaterialKit(blurTex, carbonTex, titaniumTex) {
    const THREE = window.THREE;
    return {
      titanium: new THREE.MeshStandardMaterial({
        color: 0x7b8698,
        map: titaniumTex,
        bumpMap: titaniumTex,
        bumpScale: 0.008,
        roughness: 0.32,
        metalness: 0.78
      }),
      carbon: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: carbonTex,
        bumpMap: carbonTex,
        bumpScale: 0.015,
        roughness: 0.38,
        metalness: 0.45
      }),
      steel: new THREE.MeshStandardMaterial({
        color: 0x4e7ab8,
        emissive: 0x1b4ca3,
        emissiveIntensity: 0.65,
        roughness: 0.24,
        metalness: 0.65
      }),
      voltGlow: new THREE.MeshStandardMaterial({
        color: 0x67c2ff,
        emissive: 0x2f74ff,
        emissiveIntensity: 1.15,
        roughness: 0.2
      }),
      crimson: new THREE.MeshStandardMaterial({
        color: 0xd12c38,
        roughness: 0.28,
        metalness: 0.42
      }),
      copper: new THREE.MeshStandardMaterial({
        color: 0xb87344,
        roughness: 0.24,
        metalness: 0.88
      }),
      cncMetal: new THREE.MeshStandardMaterial({
        color: 0xcbd7e8,
        roughness: 0.18,
        metalness: 0.94
      }),
      darkAnodized: new THREE.MeshStandardMaterial({
        color: 0x202733,
        roughness: 0.28,
        metalness: 0.85
      }),
      blueAnodized: new THREE.MeshStandardMaterial({
        color: 0x2b62bd,
        roughness: 0.22,
        metalness: 0.86
      }),
      tankWhite: new THREE.MeshPhysicalMaterial({
        color: 0xe2ecf8,
        roughness: 0.28,
        metalness: 0.05,
        transparent: true,
        opacity: 0.88
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: 0x0a1628,
        roughness: 0.06,
        metalness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transparent: true,
        opacity: 0.68
      }),
      lens: new THREE.MeshStandardMaterial({
        color: 0x7cc4ff,
        emissive: 0x2f74ff,
        emissiveIntensity: 0.95,
        roughness: 0.12,
        metalness: 0.5
      }),
      blade: new THREE.MeshStandardMaterial({
        color: 0x181d26,
        map: carbonTex,
        roughness: 0.3,
        metalness: 0.55
      }),
      smokeBlade: new THREE.MeshPhysicalMaterial({
        color: 0x24344d,
        roughness: 0.2,
        metalness: 0.25,
        transparent: true,
        opacity: 0.78
      }),
      bladeTip: new THREE.MeshStandardMaterial({
        color: 0xdce8fa,
        emissive: 0x2f74ff,
        emissiveIntensity: 0.28,
        roughness: 0.35
      }),
      blur: new THREE.MeshBasicMaterial({
        map: blurTex,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    };
  }

  function createEoIrTurret(kit, scale = 1.0) {
    const THREE = window.THREE;
    const turret = new THREE.Group();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.27 * scale, 26, 26), kit.glass);
    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.16 * scale, 0.24 * scale, 18), kit.darkAnodized);
    const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.072 * scale, 0.012 * scale, 10, 20), kit.cncMetal);
    lensRing.position.set(0, 0.05 * scale, 0.16 * scale);
    const mainLens = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * scale, 0.068 * scale, 0.08 * scale, 18), kit.lens);
    mainLens.rotation.x = Math.PI / 2;
    mainLens.position.set(0, 0.05 * scale, 0.12 * scale);
    const subLens = new THREE.Mesh(new THREE.CylinderGeometry(0.044 * scale, 0.044 * scale, 0.08 * scale, 18), kit.lens);
    subLens.rotation.x = Math.PI / 2;
    subLens.position.set(0, -0.07 * scale, 0.11 * scale);
    turret.add(dome, yoke, lensRing, mainLens, subLens);
    return turret;
  }

  // MODEL 1: Hexa-Heavy Industrial & Agri UAV
  function buildModel1HexaHeavy(kit) {
    const THREE = window.THREE;
    const root = new THREE.Group();
    const rotors = [];

    // Beveled octagonal carbon center bus + Steel Blue & Crimson upper shell
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.96, 0.34, 6), kit.carbon);
    const topCanopy = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.84, 0.24, 6), kit.steel);
    topCanopy.position.y = 0.26;
    const redSpine = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 1.48), kit.crimson);
    redSpine.position.y = 0.39;
    root.add(hull, topCanopy, redSpine);

    // Underslung 10L spray tank + stainless twin nozzle bar + curved carbon landing skids
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.48, 1.18), kit.tankWhite);
    tank.position.set(0, -0.44, -0.05);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), kit.darkAnodized);
    cap.position.set(0.24, -0.2, 0.34);
    const sprayBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 10), kit.cncMetal);
    sprayBar.rotation.z = Math.PI / 2;
    sprayBar.position.set(0, -0.82, -0.15);
    root.add(tank, cap, sprayBar);

    [-0.65, -0.22, 0.22, 0.65].forEach((nx) => {
      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 10), kit.cncMetal);
      nozzle.rotation.x = Math.PI;
      nozzle.position.set(nx, -0.88, -0.15);
      root.add(nozzle);
    });

    [-0.68, 0.68].forEach((sx) => {
      const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.05, 10), kit.carbon);
      runner.rotation.x = Math.PI / 2;
      runner.position.set(sx, -0.96, 0);
      root.add(runner);
      [-0.54, 0.54].forEach((sz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.88, 10), kit.carbon);
        leg.position.set(sx * 0.88, -0.54, sz);
        leg.rotation.z = sx > 0 ? -0.18 : 0.18;
        root.add(leg);
      });
    });

    const turret = createEoIrTurret(kit, 0.92);
    turret.position.set(0, -0.28, 0.78);
    root.add(turret);

    // 6 Carbon Booms + Silver CNC Brushless Motors + Twin Scimitar Rotors
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3 + Math.PI / 6;
      const dirX = Math.cos(ang);
      const dirZ = Math.sin(ang);
      const armLen = 1.92;

      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.18, 14), kit.cncMetal);
      clamp.position.set(dirX * 0.86, 0.04, dirZ * 0.86);
      clamp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dirX, 0, dirZ));

      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.056, armLen, 14), kit.carbon);
      boom.position.set(dirX * (0.82 + armLen * 0.45), 0.04, dirZ * (0.82 + armLen * 0.45));
      boom.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dirX, 0, dirZ));

      const tipX = dirX * 2.58;
      const tipZ = dirZ * 2.58;
      const motorPod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.17, 20), kit.cncMetal);
      motorPod.position.set(tipX, 0.09, tipZ);
      const statorRing = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 18), kit.copper);
      statorRing.position.set(tipX, 0.08, tipZ);
      const prop = createPropeller(2, 0.94, kit.blade, kit.bladeTip, kit.cncMetal, kit.blur);
      prop.position.set(tipX, 0.21, tipZ);

      root.add(clamp, boom, motorPod, statorRing, prop);
      rotors.push(prop);
    }

    return { root, turret, frontRotors: rotors, rearRotors: [], tiltNacelles: [] };
  }

  // MODEL 2: Autonomous Tactical Recon Quad UAV
  function buildModel2TacticalQuad(kit) {
    const THREE = window.THREE;
    const root = new THREE.Group();
    const rotors = [];

    // Sculpted stealth composite hull with glowing volt-blue seam strips
    const hullProfile = [
      new THREE.Vector2(0.03, -1.35),
      new THREE.Vector2(0.42, -1.05),
      new THREE.Vector2(0.56, -0.2),
      new THREE.Vector2(0.54, 0.72),
      new THREE.Vector2(0.32, 1.18),
      new THREE.Vector2(0.04, 1.28)
    ];
    const hullGeo = new THREE.LatheGeometry(hullProfile, 24);
    hullGeo.rotateX(Math.PI / 2);
    hullGeo.scale(1.15, 0.52, 1.0);
    const hull = new THREE.Mesh(hullGeo, kit.darkAnodized);

    [-0.36, 0.36].forEach((sx) => {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 1.45), kit.voltGlow);
      seam.position.set(sx, 0.2, 0.05);
      root.add(seam);
    });

    // Top GNSS/Telemetry Dome Puck
    const gnssBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.14, 24), kit.carbon);
    gnssBase.position.set(0, 0.31, -0.15);
    const gnssRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 10, 28), kit.voltGlow);
    gnssRing.rotation.x = Math.PI / 2;
    gnssRing.position.set(0, 0.38, -0.15);
    root.add(hull, gnssBase, gnssRing);

    // Armored Front Dual-Lens EO/IR Turret
    const turret = createEoIrTurret(kit, 1.25);
    turret.position.set(0, -0.05, 1.32);
    root.add(turret);

    // Arched carbon skids
    [-0.64, 0.64].forEach((sx) => {
      const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.9, 10), kit.carbon);
      runner.rotation.x = Math.PI / 2;
      runner.position.set(sx, -0.74, 0);
      root.add(runner);
      [-0.45, 0.45].forEach((sz) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.66, 10), kit.carbon);
        strut.position.set(sx * 0.85, -0.42, sz);
        strut.rotation.z = sx > 0 ? -0.24 : 0.24;
        root.add(strut);
      });
    });

    // 4 Sculpted Carbon Arms + Copper-Titanium CNC Motors + 3-Blade Propellers
    [
      { x: -1, z: 1 },
      { x: 1, z: 1 },
      { x: -1, z: -1 },
      { x: 1, z: -1 }
    ].forEach((cfg) => {
      const rootX = cfg.x * 0.48;
      const rootZ = cfg.z * 0.65;
      const tipX = cfg.x * 1.95;
      const tipZ = cfg.z * 1.85;
      const vec = new THREE.Vector3(tipX - rootX, 0.08, tipZ - rootZ);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, vec.length(), 14), kit.carbon);
      arm.position.set((rootX + tipX) * 0.5, 0.08, (rootZ + tipZ) * 0.5);
      arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec.clone().normalize());

      const copperCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.1, 18), kit.copper);
      copperCoil.position.set(tipX, 0.14, tipZ);
      const bellCap = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.08, 18), kit.titanium);
      bellCap.position.set(tipX, 0.21, tipZ);
      const prop = createPropeller(3, 0.96, kit.blade, kit.bladeTip, kit.cncMetal, kit.blur);
      prop.position.set(tipX, 0.27, tipZ);

      root.add(arm, copperCoil, bellCap, prop);
      rotors.push(prop);
    });

    return { root, turret, frontRotors: rotors, rearRotors: [], tiltNacelles: [] };
  }

  // MODEL 3: Autonomous Tilt-Rotor Hybrid VTOL Wing
  function buildModel3HybridVTOL(kit) {
    const THREE = window.THREE;
    const root = new THREE.Group();

    const profile = [
      new THREE.Vector2(0.015, -2.18),
      new THREE.Vector2(0.11, -1.9),
      new THREE.Vector2(0.22, -1.35),
      new THREE.Vector2(0.34, -0.6),
      new THREE.Vector2(0.41, 0.25),
      new THREE.Vector2(0.42, 0.95),
      new THREE.Vector2(0.35, 1.52),
      new THREE.Vector2(0.26, 1.82),
      new THREE.Vector2(0.04, 1.94)
    ];
    const hullGeo = new THREE.LatheGeometry(profile, 36);
    hullGeo.rotateX(Math.PI / 2);
    hullGeo.scale(1.1, 0.72, 1.0);
    const fuselage = new THREE.Mesh(hullGeo, kit.titanium);
    root.add(fuselage);

    const cowlingGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.02, -0.95),
        new THREE.Vector2(0.22, -0.65),
        new THREE.Vector2(0.31, 0.1),
        new THREE.Vector2(0.28, 0.85),
        new THREE.Vector2(0.03, 1.15)
      ],
      28
    );
    cowlingGeo.rotateX(Math.PI / 2);
    cowlingGeo.scale(1.02, 0.42, 1.0);
    const cowling = new THREE.Mesh(cowlingGeo, kit.carbon);
    cowling.position.set(0, 0.18, 0.38);
    root.add(cowling);

    const pitot = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.013, 0.36, 8), kit.cncMetal);
    pitot.rotation.x = Math.PI / 2;
    pitot.position.set(0.21, -0.02, 1.95);
    const bladeAnt = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.12), kit.carbon);
    bladeAnt.position.set(0, 0.37, -0.35);
    bladeAnt.rotation.x = -0.35;
    root.add(pitot, bladeAnt);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.02, 12, 32), kit.steel);
    collar.scale.set(1.08, 0.72, 1);
    collar.position.set(0, 0, -1.08);
    const strobeLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff3b5c })
    );
    strobeLed.position.set(0, -0.25, -0.95);
    root.add(collar, strobeLed);

    const turret = createEoIrTurret(kit, 1.0);
    turret.position.set(0, -0.06, 1.94);
    root.add(turret);

    const rWing = new THREE.Mesh(createLoftedWingGeometry(1, 2.68, 1.15, 0.48, 0.78, 0.2, 0.13), kit.titanium);
    const lWing = new THREE.Mesh(createLoftedWingGeometry(-1, 2.68, 1.15, 0.48, 0.78, 0.2, 0.13), kit.titanium);
    root.add(rWing, lWing);

    [-1, 1].forEach((side) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.38), kit.steel);
      stripe.position.set(side * 2.48, 0.1, -0.45);
      stripe.rotation.y = side * -0.26;
      const navLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 12, 12),
        new THREE.MeshBasicMaterial({ color: side > 0 ? 0x34d399 : 0xf43f5e })
      );
      navLight.position.set(side * 2.92, 0.24, -0.52);
      root.add(stripe, navLight);

      const vWing = new THREE.Mesh(createLoftedWingGeometry(side, 0.85, 0.44, 0.22, 0.26, 0.02, 0.1), kit.carbon);
      vWing.position.set(side * 0.06, 0.08, -1.78);
      vWing.rotation.z = side * 0.68;
      root.add(vWing);
    });

    const rearRotors = [];
    const tiltNacelles = [];
    const frontRotors = [];

    [-1, 1].forEach((side) => {
      const boomX = side * 1.18;
      const clamp = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.22, 16), kit.cncMetal);
      clamp.rotation.x = Math.PI / 2;
      clamp.position.set(boomX, 0.03, 0.05);
      const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 2.02, 16), kit.carbon);
      boom.rotation.x = Math.PI / 2;
      boom.position.set(boomX, 0.03, -0.62);
      root.add(clamp, boom);

      const rearHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.12, 20), kit.darkAnodized);
      rearHousing.position.set(boomX, 0.09, -1.58);
      const rearBell = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 20), kit.cncMetal);
      rearBell.position.set(boomX, 0.16, -1.58);
      const rearProp = createPropeller(2, 0.76, kit.blade, kit.bladeTip, kit.cncMetal, kit.blur);
      rearProp.position.set(boomX, 0.2, -1.58);
      root.add(rearHousing, rearBell, rearProp);
      rearRotors.push(rearProp);

      const nacelle = new THREE.Group();
      nacelle.position.set(boomX, 0.06, 0.52);
      const podGeo = new THREE.LatheGeometry(
        [
          new THREE.Vector2(0.03, -0.34),
          new THREE.Vector2(0.15, -0.22),
          new THREE.Vector2(0.185, 0.08),
          new THREE.Vector2(0.155, 0.28),
          new THREE.Vector2(0.105, 0.34)
        ],
        24
      );
      const podMesh = new THREE.Mesh(podGeo, kit.darkAnodized);
      const intakeRing = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.018, 12, 24), kit.steel);
      intakeRing.rotation.x = Math.PI / 2;
      intakeRing.position.y = 0.24;
      const motorCnc = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.09, 20), kit.cncMetal);
      motorCnc.position.y = 0.34;
      const frontProp = createPropeller(3, 0.88, kit.blade, kit.bladeTip, kit.cncMetal, kit.blur);
      frontProp.position.y = 0.39;

      nacelle.add(podMesh, intakeRing, motorCnc, frontProp);
      nacelle.rotation.x = Math.PI * 0.42;
      root.add(nacelle);
      tiltNacelles.push(nacelle);
      frontRotors.push(frontProp);
    });

    return { root, turret, tiltNacelles, frontRotors, rearRotors };
  }

  // MODEL 4: 5-Inch T700 Carbon Freestyle & Digital HD FPV Quadcopter
  function buildModel4CarbonFPV(kit) {
    const THREE = window.THREE;
    const root = new THREE.Group();
    const rotors = [];

    // Open True-X Bottom Plate, Top Deck & CNC Standoffs
    const bottomPlate = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.045, 2.08), kit.carbon);
    bottomPlate.position.y = -0.18;
    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 1.84), kit.carbon);
    topPlate.position.set(0, 0.16, -0.04);
    root.add(bottomPlate, topPlate);

    [
      [-0.3, 0.72], [0.3, 0.72],
      [-0.3, -0.78], [0.3, -0.78],
      [-0.3, 0.0], [0.3, 0.0]
    ].forEach(([sx, sz]) => {
      const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 10), kit.cncMetal);
      standoff.position.set(sx, -0.01, sz);
      root.add(standoff);
    });

    // Exposed Internal F7 Flight Controller + 55A ESC Stack + Gold Chips + Rear Capacitor
    const escBoard = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.045, 0.54), kit.darkAnodized);
    escBoard.position.set(0, -0.09, 0.05);
    const fcBoard = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.5), kit.blueAnodized);
    fcBoard.position.set(0, 0.02, 0.05);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 12), kit.darkAnodized);
    cap.rotation.x = Math.PI / 2;
    cap.position.set(0, -0.05, -0.58);
    root.add(escBoard, fcBoard, cap);

    // Top-Mounted 6S LiPo Battery Pack + Dual Straps
    const lipo = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 1.04), kit.darkAnodized);
    lipo.position.set(0, 0.37, 0.02);
    [-0.24, 0.24].forEach((sz) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.39, 0.1), kit.titanium);
      strap.position.set(0, 0.36, sz);
      root.add(strap);
    });
    root.add(lipo);

    // Crimson & Steel-Blue CNC Aluminum Front FPV Camera Cage + Digital HD Optic
    const turret = new THREE.Group();
    turret.position.set(0, -0.01, 0.96);
    [-0.24, 0.24].forEach((cx) => {
      const sidePlate = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.36, 0.3), kit.crimson);
      sidePlate.position.x = cx;
      turret.add(sidePlate);
    });
    const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.52, 10), kit.blueAnodized);
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.set(0, -0.15, 0.1);
    const camCube = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.28), kit.darkAnodized);
    const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.16, 20), kit.darkAnodized);
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.z = 0.16;
    const camGlass = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 20), kit.lens);
    camGlass.position.z = 0.21;
    turret.add(crossBar, camCube, lensBarrel, camGlass);
    root.add(turret);

    // Rear Lollipop VTX Antenna + Dual ELRS Receiver Stubs
    const vtxStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.58, 10), kit.darkAnodized);
    vtxStem.position.set(0.14, 0.36, -0.92);
    vtxStem.rotation.x = -0.52;
    const vtxBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.14, 16), kit.carbon);
    vtxBulb.position.set(0.14, 0.62, -1.08);
    vtxBulb.rotation.x = -0.52;
    root.add(vtxStem, vtxBulb);

    // 4 True-X T700 Carbon Arms + Blue Anodized Motors with Copper Stators + Smoke Tri-Blades
    [
      { x: -1, z: 1 },
      { x: 1, z: 1 },
      { x: -1, z: -1 },
      { x: 1, z: -1 }
    ].forEach((cfg) => {
      const tipX = cfg.x * 1.48;
      const tipZ = cfg.z * 1.42;
      const len = Math.hypot(tipX, tipZ);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.052, len), kit.carbon);
      arm.position.set(tipX * 0.5, -0.15, tipZ * 0.5);
      arm.rotation.y = Math.atan2(tipX, tipZ);

      const motorStator = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.09, 18), kit.copper);
      motorStator.position.set(tipX, -0.05, tipZ);
      const motorBell = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.165, 0.08, 18), kit.blueAnodized);
      motorBell.position.set(tipX, 0.01, tipZ);
      const prop = createPropeller(3, 0.88, kit.smokeBlade, kit.bladeTip, kit.blueAnodized, kit.blur);
      prop.position.set(tipX, 0.07, tipZ);

      root.add(arm, motorStator, motorBell, prop);
      rotors.push(prop);
    });

    root.scale.setScalar(1.18);
    return { root, turret, frontRotors: rotors, rearRotors: [], tiltNacelles: [] };
  }

  const BG_MODEL_CATALOG = [
    { key: "hexa", label: "MODEL 01 // HEXA-HEAVY UAV", build: buildModel1HexaHeavy },
    { key: "quad", label: "MODEL 02 // TACTICAL QUAD UAV", build: buildModel2TacticalQuad },
    { key: "vtol", label: "MODEL 03 // HYBRID VTOL WING", build: buildModel3HybridVTOL },
    { key: "fpv", label: "MODEL 04 // CARBON HD FPV", build: buildModel4CarbonFPV }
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
      if (THREE.ACESFilmicToneMapping !== undefined) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.28;
      }
      if (THREE.sRGBEncoding !== undefined) {
        renderer.outputEncoding = THREE.sRGBEncoding;
      }
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040507, 0.032);
    scene.environment = createStudioEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(4.9, 2.25, 6.2);

    const amb = new THREE.AmbientLight(0x8faadc, 0.55);
    const key = new THREE.DirectionalLight(0xfff8ee, 2.1);
    key.position.set(6, 10, 7);
    const rim = new THREE.DirectionalLight(0x4e7ab8, 2.4);
    rim.position.set(-7, 4, -6);
    const under = new THREE.PointLight(0x67c2ff, 1.35, 22);
    under.position.set(1, -3.5, 4);
    scene.add(amb, key, rim, under);

    const blurTex = createPropBlurTexture();
    const carbonTex = createCarbonTextureSet();
    const titaniumTex = createTitaniumPanelTexture();
    const kit = createDroneMaterialKit(blurTex, carbonTex, titaniumTex);

    // Cycle sequentially through all 4 models on every page refresh
    let activeIdx = 0;
    try {
      const saved = localStorage.getItem("ultinox_bg_model_idx");
      activeIdx = saved === null ? 0 : (Number(saved) + 1) % BG_MODEL_CATALOG.length;
      if (!Number.isInteger(activeIdx) || activeIdx < 0 || activeIdx >= BG_MODEL_CATALOG.length) activeIdx = 0;
      localStorage.setItem("ultinox_bg_model_idx", String(activeIdx));
    } catch {
      activeIdx = 0;
    }

    let aircraft = null;
    const chip = $("bgModelChip");

    function mountBgModel(idx) {
      if (aircraft && aircraft.root) scene.remove(aircraft.root);
      const spec = BG_MODEL_CATALOG[idx];
      aircraft = spec.build(kit);
      scene.add(aircraft.root);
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

    // Subtle background particle field + horizon grid
    const grid = new THREE.GridHelper(28, 32, 0x2f74ff, 0x0f1a2d);
    grid.position.y = -2.45;
    grid.material.transparent = true;
    grid.material.opacity = 0.24;
    scene.add(grid);

    const pCount = 700;
    const pArr = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pArr[i * 3] = (Math.random() - 0.5) * 26;
      pArr[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pArr[i * 3 + 2] = (Math.random() - 0.5) * 26;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pArr, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0x7cc4ff, size: 0.04, transparent: true, opacity: 0.42 })
    );
    scene.add(particles);

    function resize() {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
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

    let smoothScroll = 0;
    let t = 0;
    function animate() {
      t += 0.016;
      smoothScroll += (scrollRatio - smoothScroll) * 0.08;

      if (aircraft) {
        const swayX = 1.35 - Math.sin(smoothScroll * Math.PI * 1.3) * 1.85;
        const swayY = 0.25 + Math.sin(t * 1.8) * 0.08 + (0.5 - smoothScroll) * 0.5;
        aircraft.root.position.set(swayX, swayY, 0);
        aircraft.root.rotation.y = -0.68 + smoothScroll * Math.PI * 2.0 + t * 0.09;
        aircraft.root.rotation.x = 0.11 * Math.cos(smoothScroll * Math.PI * 2);
        aircraft.root.rotation.z = -0.18 * Math.sin(smoothScroll * Math.PI * 2);

        const cruiseBlend = Math.min(1, smoothScroll * 2.2);
        if (aircraft.tiltNacelles && aircraft.tiltNacelles.length) {
          const nacelleTilt = (1 - cruiseBlend) * 0.18 + cruiseBlend * (Math.PI * 0.5);
          aircraft.tiltNacelles.forEach((n) => {
            n.rotation.x += (nacelleTilt - n.rotation.x) * 0.08;
          });
        }

        if (aircraft.turret) aircraft.turret.rotation.y = Math.sin(t * 0.85) * 0.28;

        aircraft.frontRotors.forEach((r, idx) => {
          r.rotation.y += (idx % 2 === 0 ? 1 : -1) * (0.34 + cruiseBlend * 0.22);
        });
        const rearSpin = 0.3 * (1 - cruiseBlend * 0.72);
        aircraft.rearRotors.forEach((r, idx) => {
          r.rotation.y += (idx % 2 === 0 ? -1 : 1) * rearSpin;
        });
      }

      grid.position.z = ((t * 0.95 + smoothScroll * 6) % 1) * 0.85;
      camera.position.y = 2.15 + Math.sin(smoothScroll * Math.PI) * 1.25;
      camera.lookAt(0.25, 0, 0);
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
