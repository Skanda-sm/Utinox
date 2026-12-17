/* ==========================================================================
   ULTINOX — BlackVolt-Inspired 3D Three.js Experience + Ghibli Fly-By Intro
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Complete verified asset registry (14 workspace JPEGs + 8 Ghibli assets)
  const ASSETS = [
    { id: 0, title: "ULTINOX Dark Brand Emblem", tag: "BRAND CORE", src: "WhatsApp Image 2026-12-15 at 13.58.36.jpeg", contain: true },
    { id: 1, title: "ULTINOX Studio Crest", tag: "PALETTE #4E7AB8", src: "WhatsApp Image 2026-12-15 at 13.58.35.jpeg", contain: true },
    { id: 2, title: "Ghibli Open-Sky Flight Field", tag: "CONCEPT ART", src: "assets/ghibli-flight-field.jpg", contain: false },
    { id: 3, title: "Ghibli Cliffside Sky Academy", tag: "CONCEPT ART", src: "assets/ghibli-sky-academy.jpg", contain: false },
    { id: 4, title: "ULTINOX Agri-Pulse X4", tag: "AGRICULTURAL", src: "WhatsApp Image 2026-12-15 at 13.58.37.jpeg", contain: true },
    { id: 5, title: "ULTINOX Apex-5 Carbon FPV", tag: "FPV FREESTYLE", src: "WhatsApp Image 2026-12-15 at 13.58.37 (1).jpeg", contain: true },
    { id: 6, title: "ULTINOX Freestyle Pro HD", tag: "DIGITAL HD FPV", src: "WhatsApp Image 2026-12-15 at 13.58.38 (1).jpeg", contain: true },
    { id: 7, title: "ULTINOX Falcon-35 Jet", tag: "FIXED WING", src: "WhatsApp Image 2026-12-15 at 13.58.39 (2).jpeg", contain: false },
    { id: 8, title: "ULTINOX AeroTrainer Mk-I", tag: "RC TRAINER", src: "WhatsApp Image 2026-12-15 at 13.58.40.jpeg", contain: true },
    { id: 9, title: "ULTINOX F450 DIY Kit", tag: "DIY BUILD KIT", src: "WhatsApp Image 2026-12-15 at 13.58.39 (1).jpeg", contain: true },
    { id: 10, title: "Quadcopter Fundamentals Lab", tag: "WORKSHOP", src: "WhatsApp Image 2026-12-15 at 13.58.40 (1).jpeg", contain: false },
    { id: 11, title: "Fixed-Wing Aero Bootcamp", tag: "WORKSHOP", src: "WhatsApp Image 2026-12-15 at 13.58.41.jpeg", contain: false },
    { id: 12, title: "Fixed-Wing Isometric CAD Twin", tag: "CAD R&D", src: "WhatsApp Image 2026-12-15 at 13.58.38.jpeg", contain: true },
    { id: 13, title: "FPV Goggle Immersion Cohort", tag: "WORKSHOP", src: "WhatsApp Image 2026-12-15 at 13.58.39.jpeg", contain: false },
    { id: 14, title: "Aerial Mechanics & Avionics Lab", tag: "WORKSHOP", src: "WhatsApp Image 2026-12-15 at 13.58.37 (2).jpeg", contain: false },
    { id: 15, title: "Hexa-Heavy Field Demonstration", tag: "ENTERPRISE OPS", src: "WhatsApp Image 2026-12-15 at 13.58.41 (1).jpeg", contain: false },
    { id: 16, title: "Ghibli Fixed-Wing Concept", tag: "GHIBLI STUDY", src: "assets/ghibli-craft-cad.jpg", contain: false },
    { id: 17, title: "Ghibli AeroTrainer Concept", tag: "GHIBLI STUDY", src: "assets/ghibli-craft-trainer.jpg", contain: false },
    { id: 18, title: "Ghibli Freestyle HD Concept", tag: "GHIBLI STUDY", src: "assets/ghibli-craft-fpv.jpg", contain: false }
  ];

  const PRODUCTS = [
    {
      sku: "ULT-AG-X4",
      name: "ULTINOX Agri-Pulse X4",
      category: "Agricultural",
      price: 185000,
      image: "WhatsApp Image 2026-12-15 at 13.58.37.jpeg",
      contain: true,
      summary: "10L autonomous agricultural spraying quadcopter with foldable carbon booms and terrain radar.",
      specs: { Payload: "10 Litre Tank", Endurance: "22 min loaded", Span: "1,480 mm", Telemetry: "2.4 / 5.8 GHz Dual" }
    },
    {
      sku: "ULT-FPV-AP5",
      name: "ULTINOX Apex-5 Carbon FPV",
      category: "FPV",
      price: 29500,
      image: "WhatsApp Image 2026-12-15 at 13.58.37 (1).jpeg",
      contain: true,
      summary: "5-inch T700 carbon freestyle frame with F7 stack, 55A 4-in-1 ESC, and low-latency VTX.",
      specs: { Class: "5-inch Freestyle", Stack: "F7 + 55A BLHeli32", Motors: "2207 1950KV", Battery: "6S 1300mAh LiPo" }
    },
    {
      sku: "ULT-FPV-HD3",
      name: "ULTINOX Freestyle Pro HD",
      category: "FPV",
      price: 44000,
      image: "WhatsApp Image 2026-12-15 at 13.58.38 (1).jpeg",
      contain: true,
      summary: "Digital 1080p HD cine-freestyle quad tuned for zero-jello aerial cinematography.",
      specs: { Video: "1080p 120fps Digital", Range: "4.2 km LOS", Mount: "Action Cam CNC", Weight: "640 g AUW" }
    },
    {
      sku: "ULT-RC-F35",
      name: "ULTINOX Falcon-35 Jet",
      category: "RC Aircraft",
      price: 16500,
      image: "WhatsApp Image 2026-12-15 at 13.58.39 (2).jpeg",
      contain: false,
      summary: "Twin-vertical-stabilizer delta sport jet airframe built for high-speed park and runway flights.",
      specs: { Airframe: "Reinforced EPO", Thrust: "EDF / Pusher Prop", Wingspan: "920 mm", Control: "Elevon + Rudder" }
    },
    {
      sku: "ULT-RC-AT1",
      name: "ULTINOX AeroTrainer Mk-I",
      category: "RC Aircraft",
      price: 13800,
      image: "WhatsApp Image 2026-12-15 at 13.58.40.jpeg",
      contain: true,
      summary: "High-wing dihedral RC trainer engineered for first-flight stability and college aero clubs.",
      specs: { Configuration: "High-Wing Dihedral", Wingspan: "1,180 mm", Receiver: "6-Ch 2.4 GHz", Repair: "Modular Pod" }
    },
    {
      sku: "ULT-DIY-F450",
      name: "ULTINOX F450 STEM DIY Kit",
      category: "DIY Kits",
      price: 14900,
      image: "WhatsApp Image 2026-12-15 at 13.58.39 (1).jpeg",
      contain: true,
      summary: "Complete solder-and-fly 450mm quadcopter education kit with Pixhawk-class FC and GPS mast.",
      specs: { Frame: "450 mm Glass-Nylon", Controller: "STM32 + GPS", Kit: "Motors, ESC, Frame", Battery: "3S / 4S Ready" }
    }
  ];

  const WORKSHOPS = [
    {
      id: "WS-QUAD",
      title: "Quadcopter Build & PID Tuning",
      fee: 2499,
      schedule: "Sat–Sun · 2 Days",
      image: "WhatsApp Image 2026-12-15 at 13.58.40 (1).jpeg",
      summary: "Assemble an F450 quadcopter from bare frame to hover calibration and failsafe checks."
    },
    {
      id: "WS-WING",
      title: "Fixed-Wing Aero & Glider Lab",
      fee: 1999,
      schedule: "Weekend Cohort",
      image: "WhatsApp Image 2026-12-15 at 13.58.41.jpeg",
      summary: "Airfoil lift curves, CG balancing, servo throw geometry, and guided runway maiden flights."
    },
    {
      id: "WS-FPV",
      title: "FPV Goggle Immersion Bootcamp",
      fee: 2999,
      schedule: "3-Day Intensive",
      image: "WhatsApp Image 2026-12-15 at 13.58.39.jpeg",
      summary: "Acro mode progression from velocity simulator to live HD goggle gate slaloms."
    },
    {
      id: "WS-AVIONICS",
      title: "Avionics & Spray Ops Certification",
      fee: 3499,
      schedule: "Next Batch Open",
      image: "WhatsApp Image 2026-12-15 at 13.58.37 (2).jpeg",
      summary: "Brushless bench testing, 6S LiPo handling rules, telemetry debugging, and field checklists."
    }
  ];

  const formatINR = (num) => "₹" + Number(num).toLocaleString("en-IN");

  // State
  const cart = [];
  let onRevealStarted = null;
  let webglLoopsStarted = false;

  // Helpers
  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // =========================================================================
  // 1. OPENING 3-PLANE GHIBLI FLY-BY + GPU PLAIN WINDOW PORTAL
  // =========================================================================
  function initFlightIntro() {
    const overlay = $("flightIntroOverlay");
    const skipBtn = $("introSkipBtn");
    const replayBtn = $("replayIntroBtn");
    if (!overlay) {
      if (typeof onRevealStarted === "function") onRevealStarted();
      return;
    }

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
      if (typeof onRevealStarted === "function") onRevealStarted();
    };

    const startIntro = () => {
      clearTimers();
      if (prefersReducedMotion) {
        finishIntro();
        return;
      }

      document.body.classList.add("intro-active");
      overlay.classList.remove("done", "playing", "window-phase", "reveal-inside", "expand-full");
      void overlay.offsetWidth;

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          overlay.classList.add("playing");
        });
      });

      timers.push(setTimeout(() => overlay.classList.add("window-phase"), 1450));
      timers.push(
        setTimeout(() => {
          overlay.classList.add("reveal-inside");
          if (typeof onRevealStarted === "function") onRevealStarted();
        }, 1820)
      );
      timers.push(setTimeout(() => overlay.classList.add("expand-full"), 2480));
      timers.push(setTimeout(finishIntro, 3050));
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
  // 2. THREE.JS PROCEDURAL ULTINOX DRONE BUILDER
  // =========================================================================
  function createDroneModel(withInternals = false) {
    const THREE = window.THREE;
    const root = new THREE.Group();

    const hullMat = new THREE.MeshStandardMaterial({
      color: 0x161c26,
      roughness: 0.36,
      metalness: 0.72
    });
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0xd93038,
      roughness: 0.28,
      metalness: 0.32
    });
    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x202836,
      roughness: 0.45,
      metalness: 0.65
    });
    const voltMat = new THREE.MeshStandardMaterial({
      color: 0x2f74ff,
      emissive: 0x1a4fd6,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.5
    });
    const tankMat = new THREE.MeshPhysicalMaterial({
      color: 0xdce7f7,
      roughness: 0.25,
      metalness: 0.05,
      transparent: true,
      opacity: 0.88
    });
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x8ea0b8,
      roughness: 0.25,
      metalness: 0.9
    });

    // Central structural chassis
    const chassis = new THREE.Group();
    const coreBox = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 2.05), hullMat);
    coreBox.name = "hull";
    chassis.add(coreBox);

    // Side volt trim strips
    [-0.78, 0.78].forEach((xPos) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 1.75), voltMat);
      strip.position.set(xPos, 0.02, 0);
      chassis.add(strip);
    });
    root.add(chassis);

    // Aerodynamic top canopy
    const canopyGroup = new THREE.Group();
    const canopyMain = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.26, 1.56), canopyMat);
    canopyMain.position.set(0, 0.28, -0.05);
    canopyMain.scale.set(0.95, 0.9, 0.95);
    const noseCap = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.54, 0.34, 8), canopyMat);
    noseCap.rotation.x = Math.PI / 2;
    noseCap.position.set(0, 0.25, 0.78);
    const canopyVent = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.42), voltMat);
    canopyVent.position.set(0, 0.42, 0.15);
    canopyGroup.add(canopyMain, noseCap, canopyVent);
    canopyGroup.name = "canopy";
    root.add(canopyGroup);

    // Telemetry GNSS Mast
    const mastGroup = new THREE.Group();
    const mastStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.45, 10), metalMat);
    mastStem.position.set(0, 0.62, -0.45);
    const mastPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.08, 16), carbonMat);
    mastPuck.position.set(0, 0.85, -0.45);
    const beaconRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 10, 24), voltMat);
    beaconRing.rotation.x = Math.PI / 2;
    beaconRing.position.set(0, 0.9, -0.45);
    mastGroup.add(mastStem, mastPuck, beaconRing);
    mastGroup.name = "mast";
    root.add(mastGroup);

    // 10L Underslung Spray / Payload Tank & Dual Skids
    const tankGroup = new THREE.Group();
    const tankMesh = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.48, 1.35), tankMat);
    tankMesh.position.set(0, -0.42, 0);
    const tankBand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 1.15), carbonMat);
    tankBand.position.set(0, -0.42, 0);
    tankGroup.add(tankMesh, tankBand);
    tankGroup.name = "tank";
    root.add(tankGroup);

    const skidsGroup = new THREE.Group();
    [-0.78, 0.78].forEach((sx) => {
      const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.25, 10), carbonMat);
      runner.rotation.x = Math.PI / 2;
      runner.position.set(sx, -0.82, 0);
      skidsGroup.add(runner);

      [-0.58, 0.58].forEach((sz) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.75, 8), metalMat);
        leg.position.set(sx * 0.84, -0.46, sz);
        leg.rotation.z = sx > 0 ? -0.22 : 0.22;
        skidsGroup.add(leg);
      });
    });
    skidsGroup.name = "skids";
    root.add(skidsGroup);

    // 4 Rotor Arms, Motors & Animated Blades
    const armAngles = [
      { x: -1, z: 1, yaw: Math.PI * 0.25 },
      { x: 1, z: 1, yaw: -Math.PI * 0.25 },
      { x: -1, z: -1, yaw: -Math.PI * 0.25 },
      { x: 1, z: -1, yaw: Math.PI * 0.25 }
    ];
    const arms = [];
    const rotors = [];
    const motorMeshes = [];

    armAngles.forEach((cfg, idx) => {
      const armPivot = new THREE.Group();
      armPivot.position.set(cfg.x * 0.62, 0.05, cfg.z * 0.72);
      const dirX = cfg.x * 1.18;
      const dirZ = cfg.z * 1.18;
      const len = Math.hypot(dirX, dirZ);

      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, len, 12), carbonMat);
      const mid = new THREE.Vector3(dirX * 0.5, 0, dirZ * 0.5);
      tube.position.copy(mid);
      tube.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(dirX, 0, dirZ).normalize()
      );
      armPivot.add(tube);

      // Motor bell at tip
      const motorBell = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.17, 16), metalMat);
      motorBell.position.set(dirX, 0.08, dirZ);
      const motorCap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.15, 0.09, 12), voltMat);
      motorCap.position.set(dirX, 0.19, dirZ);
      armPivot.add(motorBell, motorCap);
      motorMeshes.push(motorBell);

      // Spray nozzle below outer tips
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 8), carbonMat);
      nozzle.position.set(dirX, -0.16, dirZ);
      armPivot.add(nozzle);

      // Rotor blades
      const rotor = new THREE.Group();
      rotor.position.set(dirX, 0.23, dirZ);
      const bladeMat = new THREE.MeshStandardMaterial({
        color: 0x10141c,
        roughness: 0.32,
        metalness: 0.7
      });
      const bladeA = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.018, 0.12), bladeMat);
      const tipMat = new THREE.MeshStandardMaterial({
        color: 0x2f74ff,
        emissive: 0x2f74ff,
        emissiveIntensity: 0.65
      });
      const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, 0.125), tipMat);
      tipL.position.x = -0.73;
      const tipR = tipL.clone();
      tipR.position.x = 0.73;
      rotor.add(bladeA, tipL, tipR);
      armPivot.add(rotor);

      armPivot.userData = { idx, sideX: cfg.x, sideZ: cfg.z, basePos: armPivot.position.clone() };
      arms.push(armPivot);
      rotors.push(rotor);
      root.add(armPivot);
    });

    // Internal Avionics Stack (FC PCB, ESC Array, 6S LiPo Core)
    let internals = null;
    if (withInternals) {
      internals = new THREE.Group();
      const fcMat = new THREE.MeshStandardMaterial({
        color: 0x1b6eff,
        emissive: 0x1548b8,
        emissiveIntensity: 0.75,
        roughness: 0.3
      });
      const lipoMat = new THREE.MeshStandardMaterial({
        color: 0x2a85ff,
        emissive: 0x0f3b8f,
        emissiveIntensity: 0.45,
        roughness: 0.35
      });
      const fcBoard = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.07, 0.64), fcMat);
      fcBoard.position.set(0, 0.12, 0.08);
      fcBoard.name = "fc";

      const escBoard = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.74), metalMat);
      escBoard.position.set(0, 0.01, 0.08);
      escBoard.name = "esc";

      const batteryPack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 1.05), lipoMat);
      batteryPack.position.set(0, -0.14, -0.05);
      batteryPack.name = "battery";

      internals.add(fcBoard, escBoard, batteryPack);
      root.add(internals);
    }

    // Highlight glow ring used on interactive selection
    const selectRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.025, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0x67c2ff, transparent: true, opacity: 0.0 })
    );
    selectRing.rotation.x = Math.PI / 2;
    root.add(selectRing);

    return {
      root,
      chassis,
      canopyGroup,
      mastGroup,
      tankGroup,
      skidsGroup,
      arms,
      rotors,
      motorMeshes,
      internals,
      selectRing,
      beaconRing
    };
  }

  function createWebGLRenderer(canvas) {
    const THREE = window.THREE;
    if (!canvas || !THREE) return null;
    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      return renderer;
    } catch (_) {
      return null;
    }
  }

  function addStandardLighting(scene) {
    const THREE = window.THREE;
    const amb = new THREE.AmbientLight(0x8aa8d8, 0.75);
    const key = new THREE.DirectionalLight(0xffffff, 1.45);
    key.position.set(5, 8, 6);
    const rim = new THREE.DirectionalLight(0x2f74ff, 1.8);
    rim.position.set(-6, 3, -5);
    const under = new THREE.PointLight(0x67c2ff, 0.9, 18);
    under.position.set(0, -3.5, 2);
    scene.add(amb, key, rim, under);
  }

  // =========================================================================
  // 3. SECTION 1 (#vehicle) — 7-STAGE STICKY THREE.JS DRONE STORY
  // =========================================================================
  function initStoryScene() {
    const THREE = window.THREE;
    const canvas = $("story-canvas");
    const stageEl = $("storyStage");
    if (!canvas || !THREE || !stageEl) return null;

    const renderer = createWebGLRenderer(canvas);
    if (!renderer) return null;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040507, 0.042);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(4.5, 2.2, 6.2);
    addStandardLighting(scene);

    const drone = createDroneModel(false);
    scene.add(drone.root);

    // Drifting particle field (950 points)
    const count = 950;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 24;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x67c2ff,
      size: 0.045,
      transparent: true,
      opacity: 0.5
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Stage-02 PLANFORM luminous sweep ring
    const scanRing = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 2.8, 48),
      new THREE.MeshBasicMaterial({
        color: 0x2f74ff,
        wireframe: true,
        transparent: true,
        opacity: 0
      })
    );
    scanRing.rotation.x = -Math.PI / 2;
    scene.add(scanRing);

    // Stage-03 CRUISE luminous glide ribbon
    const cruisePts = [];
    for (let i = 0; i <= 40; i++) {
      const t = (i / 40 - 0.5) * 12;
      cruisePts.push(new THREE.Vector3(t, Math.sin(t * 0.6) * 0.45 - 0.85, 0));
    }
    const cruiseLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(cruisePts),
      new THREE.LineBasicMaterial({ color: 0x2f74ff, transparent: true, opacity: 0 })
    );
    scene.add(cruiseLine);

    // Stage-05 REPORT horizon telemetry grid
    const reportGrid = new THREE.GridHelper(22, 26, 0x2f74ff, 0x132038);
    reportGrid.position.y = -2.2;
    reportGrid.material.transparent = true;
    reportGrid.material.opacity = 0;
    scene.add(reportGrid);

    // Stage-06 RECOVER landing pad + CatmullRom return curve
    const recoverGroup = new THREE.Group();
    const padRing = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.72, 40),
      new THREE.MeshBasicMaterial({ color: 0x67c2ff, side: THREE.DoubleSide, transparent: true, opacity: 0 })
    );
    padRing.rotation.x = -Math.PI / 2;
    padRing.position.y = -2.1;
    const padCore = new THREE.Mesh(
      new THREE.CircleGeometry(1.45, 36),
      new THREE.MeshBasicMaterial({ color: 0x10254a, transparent: true, opacity: 0 })
    );
    padCore.rotation.x = -Math.PI / 2;
    padCore.position.y = -2.12;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.2, 2.2, -2.5),
      new THREE.Vector3(-1.8, 0.8, -0.8),
      new THREE.Vector3(-0.3, -0.6, -0.1),
      new THREE.Vector3(0, -1.25, 0)
    ]);
    const recoverLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)),
      new THREE.LineBasicMaterial({ color: 0x67c2ff, transparent: true, opacity: 0 })
    );
    recoverGroup.add(padRing, padCore, recoverLine);
    scene.add(recoverGroup);

    // 7-Stage Camera & Drone Presets (stage 0..6)
    const STAGE_PRESETS = [
      // 0: TRANSIT
      { cam: [4.6, 2.0, 5.8], look: [-0.8, 0.0, 0], dPos: [0.55, 0.1, 0], dRot: [0.12, -0.55, 0.06], rpm: 14 },
      // 1: PLANFORM (overhead architectural blueprint + scan sweep)
      { cam: [0.4, 6.8, 0.9], look: [0, 0, 0], dPos: [0.85, 0, 0], dRot: [0.0, 0.25, 0.0], rpm: 8 },
      // 2: CRUISE (low aerodynamic side glide)
      { cam: [0.4, 0.8, 6.6], look: [-0.4, 0, 0], dPos: [0.8, 0.2, 0], dRot: [0.08, -1.35, 0.16], rpm: 22 },
      // 3: WORK ON STATION (close rear-quarter high thrust)
      { cam: [-3.9, 1.4, -4.6], look: [0.3, 0, 0.3], dPos: [0.75, 0.15, 0], dRot: [0.15, 0.45, -0.05], rpm: 38 },
      // 4: REPORT (high oblique telemetry mast view over grid)
      { cam: [3.8, 2.8, 4.9], look: [0, -0.35, 0], dPos: [0.7, 0.2, 0], dRot: [-0.08, 0.9, 0.04], rpm: 16 },
      // 5: RECOVER (glide slope toward landing pad)
      { cam: [5.2, 1.5, 5.2], look: [0, -0.8, 0], dPos: [0.3, -0.65, 0], dRot: [0.05, -0.45, 0.02], rpm: 11 },
      // 6: EXPLORE (interactive inspect orbit)
      { cam: [4.2, 1.9, 5.4], look: [-0.5, 0.05, 0], dPos: [0.8, 0.05, 0], dRot: [0.12, -0.6, 0.02], rpm: 6 }
    ];

    // Hotspots for Stage 07 EXPLORE
    const HOTSPOTS = [
      { key: "hull", label: "01 HULL", pos: new THREE.Vector3(0, 0.1, 0), info: "<strong>CARBON AIRFRAME HULL:</strong> Lightweight composite bus engineered for high torsional stiffness and field durability." },
      { key: "motors", label: "02 MOTORS", pos: new THREE.Vector3(1.8, 0.15, 1.9), info: "<strong>BRUSHLESS OUTRUNNERS:</strong> High-efficiency CNC motors delivering rapid throttle response with thermal protection." },
      { key: "props", label: "03 PROPS", pos: new THREE.Vector3(-1.8, 0.28, 1.9), info: "<strong>FOLDING CARBON BLADES:</strong> Dynamically balanced twin-blade rotors for whisper-quiet efficiency and compact stowage." },
      { key: "mast", label: "04 MAST", pos: new THREE.Vector3(0, 0.95, -0.45), info: "<strong>TELEMETRY MAST:</strong> Dual-band GNSS + 2.4/5.8 GHz encrypted datalink turret with strobe beacon." },
      { key: "tank", label: "05 PAYLOAD", pos: new THREE.Vector3(0, -0.45, 0.2), info: "<strong>10L QUICK-RELEASE TANK:</strong> Modular under-slung agricultural spray manifold or gimbal mount." },
      { key: "avionics", label: "06 AVIONICS", pos: new THREE.Vector3(0, 0.35, 0.25), info: "<strong>AVIONICS CORE:</strong> Redundant IMU, barometer, optical-flow terrain radar, and autonomous failsafe stack." },
      { key: "battery", label: "07 BATTERY", pos: new THREE.Vector3(0, -0.1, -0.7), info: "<strong>6S SMART LIPO PACK:</strong> High-discharge modular cell tray supporting hot-swap field turnaround." }
    ];

    const pinsContainer = $("explorePins");
    const dragHint = $("exploreDragHint");
    const exploreReadout = $("exploreReadout");
    const partButtons = Array.from(document.querySelectorAll("#explorePartList .explore-item"));

    let activeHotspot = "hull";
    const pinEls = [];

    if (pinsContainer) {
      HOTSPOTS.forEach((h) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hotspot-pin" + (h.key === activeHotspot ? " active" : "");
        btn.textContent = h.label;
        btn.dataset.part = h.key;
        btn.addEventListener("click", () => selectExplorePart(h.key));
        pinsContainer.appendChild(btn);
        pinEls.push({ cfg: h, el: btn });
      });
    }

    function selectExplorePart(key) {
      activeHotspot = key;
      const found = HOTSPOTS.find((h) => h.key === key);
      if (found && exploreReadout) exploreReadout.innerHTML = found.info;
      partButtons.forEach((b) => b.classList.toggle("active", b.dataset.part === key));
      pinEls.forEach((p) => p.el.classList.toggle("active", p.cfg.key === key));
    }

    partButtons.forEach((btn) => {
      btn.addEventListener("click", () => selectExplorePart(btn.dataset.part));
    });

    // Interactive orbit in Stage 07
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let userOrbitYaw = 0;
    let userOrbitPitch = 0;
    let currentStep = 0;

    canvas.addEventListener("pointerdown", (e) => {
      if (currentStep !== 6) return;
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    });
    window.addEventListener("pointerup", () => {
      isDragging = false;
    });
    window.addEventListener("pointermove", (e) => {
      if (!isDragging || currentStep !== 6) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      userOrbitYaw += dx * 0.008;
      userOrbitPitch = Math.max(-0.55, Math.min(0.55, userOrbitPitch + dy * 0.005));
    });

    // Step detection + UI gauges
    const steps = Array.from(document.querySelectorAll(".story-step"));
    const railFill = $("storyRailFill");
    const stageCounter = $("stageCounter");
    const stageModeTag = $("stageModeTag");
    const gaugeMarker = $("gaugeMarker");
    const gaugeLabel = $("gaugeLabel");
    const progressBar = $("headerProgressBar");

    function updateStepUI(stepIdx) {
      currentStep = stepIdx;
      const label = steps[stepIdx]?.dataset.stage || "TRANSIT";
      if (stageCounter) stageCounter.textContent = String(stepIdx + 1).padStart(2, "0") + " / 07";
      if (stageModeTag) stageModeTag.textContent = label;
      if (gaugeLabel) gaugeLabel.textContent = label;
      if (railFill) railFill.style.height = ((stepIdx + 1) / 7) * 100 + "%";

      const isExplore = stepIdx === 6;
      stageEl.classList.toggle("explore-active", isExplore);
      if (dragHint) dragHint.hidden = !isExplore;
    }

    function syncScroll() {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = Math.max(0, Math.min(1, window.scrollY / docH));
      if (progressBar) progressBar.style.width = (scrollRatio * 100).toFixed(1) + "%";
      if (gaugeMarker) gaugeMarker.style.top = (scrollRatio * 100).toFixed(1) + "%";

      const vpMid = window.innerHeight * 0.45;
      let best = 0;
      let bestDist = Infinity;
      steps.forEach((s, i) => {
        const rect = s.getBoundingClientRect();
        const mid = rect.top + rect.height * 0.5;
        const d = Math.abs(mid - vpMid);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });
      if (best !== currentStep) updateStepUI(best);
    }

    window.addEventListener("scroll", syncScroll, { passive: true });
    syncScroll();

    function resize() {
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize);
    resize();

    const curCam = new THREE.Vector3(4.6, 2.0, 5.8);
    const curLook = new THREE.Vector3(-0.8, 0, 0);
    const curDPos = new THREE.Vector3(0.55, 0.1, 0);
    const projVec = new THREE.Vector3();
    let curRPM = 14;
    let time = 0;

    function tick() {
      time += 0.016;
      const preset = STAGE_PRESETS[currentStep] || STAGE_PRESETS[0];

      // Camera & drone interpolation
      const targetCam = new THREE.Vector3(...preset.cam);
      if (currentStep === 6) {
        const cosY = Math.cos(userOrbitYaw);
        const sinY = Math.sin(userOrbitYaw);
        const rx = targetCam.x * cosY - targetCam.z * sinY;
        const rz = targetCam.x * sinY + targetCam.z * cosY;
        targetCam.x = rx;
        targetCam.z = rz;
        targetCam.y += userOrbitPitch * 2.6;
      }

      curCam.lerp(targetCam, 0.075);
      curLook.lerp(new THREE.Vector3(...preset.look), 0.075);

      const bob = Math.sin(time * 2.1) * (currentStep === 2 ? 0.24 : 0.08);
      curDPos.lerp(new THREE.Vector3(preset.dPos[0], preset.dPos[1] + bob, preset.dPos[2]), 0.08);

      drone.root.position.copy(curDPos);
      drone.root.rotation.x += (preset.dRot[0] - drone.root.rotation.x) * 0.075;
      drone.root.rotation.y += (preset.dRot[1] - drone.root.rotation.y) * 0.075;
      drone.root.rotation.z += (preset.dRot[2] - drone.root.rotation.z) * 0.075;

      curRPM += (preset.rpm - curRPM) * 0.08;
      drone.rotors.forEach((r, idx) => {
        r.rotation.y += (idx % 2 === 0 ? 1 : -1) * curRPM * 0.025;
      });

      // Stage-specific visual cues
      scanRing.material.opacity += ((currentStep === 1 ? 0.65 : 0) - scanRing.material.opacity) * 0.1;
      scanRing.scale.setScalar(0.65 + (Math.sin(time * 2.5) * 0.5 + 0.5) * 0.5);
      scanRing.position.set(curDPos.x, curDPos.y + 0.2, curDPos.z);

      cruiseLine.material.opacity += ((currentStep === 2 ? 0.72 : 0) - cruiseLine.material.opacity) * 0.1;
      reportGrid.material.opacity += ((currentStep === 4 ? 0.42 : 0) - reportGrid.material.opacity) * 0.1;

      const recTarget = currentStep === 5 ? 0.75 : 0;
      padRing.material.opacity += (recTarget - padRing.material.opacity) * 0.1;
      padCore.material.opacity += ((currentStep === 5 ? 0.45 : 0) - padCore.material.opacity) * 0.1;
      recoverLine.material.opacity += (recTarget - recoverLine.material.opacity) * 0.1;

      // Particle drift
      const arr = pGeo.attributes.position.array;
      const speed = currentStep === 3 ? 0.09 : currentStep === 2 ? 0.06 : 0.018;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 2] -= speed;
        if (arr[i * 3 + 2] < -12) arr[i * 3 + 2] = 12;
      }
      pGeo.attributes.position.needsUpdate = true;

      camera.position.copy(curCam);
      camera.lookAt(curLook);
      renderer.render(scene, camera);

      // Update projected 2D hotspot pins in Stage 07
      if (currentStep === 6 && pinEls.length) {
        const w = stageEl.clientWidth;
        const h = stageEl.clientHeight;
        pinEls.forEach(({ cfg, el }) => {
          projVec.copy(cfg.pos).applyMatrix4(drone.root.matrixWorld).project(camera);
          const x = (projVec.x * 0.5 + 0.5) * w;
          const y = (-projVec.y * 0.5 + 0.5) * h;
          el.style.left = x.toFixed(1) + "px";
          el.style.top = y.toFixed(1) + "px";
        });
      }
    }

    return { tick };
  }

  // =========================================================================
  // 4. SECTION 2 (#inside) — SCROLL-DRIVEN 3D EXPLODED CUTAWAY + MODAL VIEWER
  // =========================================================================
  function initInsideCutaway() {
    const THREE = window.THREE;
    const section = $("inside");
    const stageEl = $("explodeStage");
    const canvas = $("explode-canvas");
    const labelsEl = $("explodeLabels");
    if (!section || !stageEl || !canvas || !THREE) return null;

    const renderer = createWebGLRenderer(canvas);
    if (!renderer) return null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(4.5, 2.5, 5.2);
    addStandardLighting(scene);

    const model = createDroneModel(true);
    scene.add(model.root);

    const SUB_DETAILS = {
      canopy: "Weather-sealed red/carbon canopy fairing protecting the avionics stack from spray mist and dust.",
      fc: "Dual-IMU STM32 Flight Controller running autonomous waypoint missions, altitude hold, and RTH failsafes.",
      esc: "55A 4-in-1 BLHeli32 ESC array with integrated current sensing and active braking.",
      battery: "High-discharge 6S Smart LiPo module seated at the centre of gravity with locking rails.",
      gnss: "Anti-jamming GNSS puck + dual-band telemetry mast for centimetre-accurate loiter & return.",
      tank: "Quick-swap 10L spray tank & nozzle bus mounted to damped vibration isolators."
    };

    const SUB_LABELS = [
      { key: "canopy", text: "CANOPY SHELL", ref: model.canopyGroup, offset: [0, 0.45, 0] },
      { key: "gnss", text: "GNSS + MAST", ref: model.mastGroup, offset: [0, 0.9, -0.45] },
      { key: "fc", text: "FLIGHT CONTROLLER", ref: model.internals, offset: [0, 0.25, 0.1] },
      { key: "battery", text: "6S LIPO CORE", ref: model.internals, offset: [0, -0.25, 0] },
      { key: "tank", text: "10L PAYLOAD TANK", ref: model.tankGroup, offset: [0, -0.5, 0] }
    ];

    const labelEls = SUB_LABELS.map((item) => {
      const div = document.createElement("div");
      div.className = "explode-label";
      div.textContent = item.text;
      if (labelsEl) labelsEl.appendChild(div);
      return { ...item, el: div };
    });

    const subButtons = Array.from(document.querySelectorAll("#insideSublist .sub-chip"));
    const subDetail = $("insideSubDetail");
    let activeSub = "canopy";

    subButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSub = btn.dataset.sub;
        subButtons.forEach((b) => b.classList.toggle("active", b.dataset.sub === activeSub));
        if (subDetail && SUB_DETAILS[activeSub]) subDetail.textContent = SUB_DETAILS[activeSub];
      });
    });

    let drag = false;
    let lastX = 0;
    let orbitY = -0.45;
    canvas.addEventListener("pointerdown", (e) => {
      drag = true;
      lastX = e.clientX;
    });
    window.addEventListener("pointerup", () => {
      drag = false;
    });
    window.addEventListener("pointermove", (e) => {
      if (!drag) return;
      orbitY += (e.clientX - lastX) * 0.008;
      lastX = e.clientX;
    });

    function resize() {
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize);
    resize();

    let explodeAmt = 0;
    const vec = new THREE.Vector3();

    function tick() {
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(1, rect.height - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / maxScroll));
      explodeAmt += (raw - explodeAmt) * 0.1;

      model.canopyGroup.position.y = explodeAmt * 1.15;
      model.mastGroup.position.y = explodeAmt * 1.55;
      model.tankGroup.position.y = -explodeAmt * 1.1;
      model.skidsGroup.position.y = -explodeAmt * 0.85;
      model.arms.forEach((arm) => {
        const b = arm.userData.basePos;
        arm.position.set(
          b.x + arm.userData.sideX * explodeAmt * 0.72,
          b.y,
          b.z + arm.userData.sideZ * explodeAmt * 0.72
        );
      });

      if (!drag) orbitY += 0.0022;
      model.root.position.set(0.95, 0, 0);
      model.root.rotation.y = orbitY;
      model.rotors.forEach((r, idx) => {
        r.rotation.y += (idx % 2 === 0 ? 1 : -1) * 0.12;
      });

      camera.lookAt(0.25, 0, 0);
      renderer.render(scene, camera);

      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      labelEls.forEach((lbl) => {
        vec.set(lbl.offset[0], lbl.offset[1], lbl.offset[2]).applyMatrix4(lbl.ref.matrixWorld).project(camera);
        lbl.el.style.left = ((vec.x * 0.5 + 0.5) * w).toFixed(1) + "px";
        lbl.el.style.top = ((-vec.y * 0.5 + 0.5) * h).toFixed(1) + "px";
        lbl.el.style.opacity = explodeAmt > 0.12 ? "1" : "0.35";
      });
    }

    const open3dBtn = $("open3dModalBtn");
    if (open3dBtn) open3dBtn.addEventListener("click", openInteractive3DModal);

    return { tick };
  }

  // =========================================================================
  // 5. SECTION 3 (#modes) — INTERACTIVE AUV / FPV D-PAD 3D SIMULATOR
  // =========================================================================
  function initModesSimulator() {
    const THREE = window.THREE;
    const canvas = $("modes-canvas");
    if (!canvas || !THREE) return null;

    const renderer = createWebGLRenderer(canvas);
    if (!renderer) return null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(4.1, 2.0, 4.9);
    addStandardLighting(scene);

    const grid = new THREE.GridHelper(18, 22, 0x2f74ff, 0x101c30);
    grid.position.y = -1.6;
    scene.add(grid);

    const craft = createDroneModel(false);
    scene.add(craft.root);

    let mode = "auv";
    const keys = { up: false, down: false, left: false, right: false };
    let vx = 0;
    let vy = 0;
    let yaw = -0.5;
    let altitude = 14.2;

    const tabs = Array.from(document.querySelectorAll(".mode-tab"));
    const dpadBtns = Array.from(document.querySelectorAll(".dpad-btn"));
    const descEl = $("modesDesc");
    const modeReadout = $("simModeReadout");
    const pitchReadout = $("simPitchReadout");
    const altReadout = $("simAltReadout");
    const cornerTag = $("modesCanvasTag");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        mode = tab.dataset.simMode;
        tabs.forEach((t) => t.classList.toggle("active", t.dataset.simMode === mode));
        if (mode === "auv") {
          if (descEl) descEl.textContent = "Autonomous multirotor flight follows programmed sawtooth terrain grids—folding high-efficiency cruise stability with zero pilot stick load.";
          if (modeReadout) modeReadout.textContent = "AUTONOMOUS AUV";
          if (cornerTag) cornerTag.textContent = "SIM // AUTONOMOUS AUV";
        } else {
          if (descEl) descEl.textContent = "Manual FPV acro mode unlocks high-bank agility and rapid directional acceleration for freestyle lines and close inspection.";
          if (modeReadout) modeReadout.textContent = "MANUAL FPV ACRO";
          if (cornerTag) cornerTag.textContent = "SIM // AGILE FPV";
        }
      });
    });

    dpadBtns.forEach((btn) => {
      const dir = btn.dataset.dir;
      const setState = (val) => {
        keys[dir] = val;
        btn.classList.toggle("pressed", val);
      };
      btn.addEventListener("pointerdown", () => setState(true));
      btn.addEventListener("pointerup", () => setState(false));
      btn.addEventListener("pointerleave", () => setState(false));
    });

    function resize() {
      const box = canvas.parentElement;
      if (!box) return;
      renderer.setSize(box.clientWidth, box.clientHeight, false);
      camera.aspect = box.clientWidth / Math.max(1, box.clientHeight);
      camera.updateProjectionMatrix();
    }
    window.addEventListener("resize", resize);
    resize();

    let t = 0;
    function tick() {
      t += 0.016;
      const agility = mode === "fpv" ? 1.85 : 1.0;

      if (keys.up) vy += 0.04 * agility;
      if (keys.down) vy -= 0.04 * agility;
      if (keys.left) vx -= 0.045 * agility;
      if (keys.right) vx += 0.045 * agility;

      vy *= 0.9;
      vx *= 0.9;

      yaw += vx * 0.14;
      altitude = Math.max(1.5, Math.min(48.0, altitude + vy * 0.45));

      const wave = mode === "auv" ? Math.sin(t * 1.8) * 0.16 : Math.sin(t * 3.1) * 0.08;
      craft.root.position.y = Math.max(-0.9, Math.min(1.2, (altitude - 14.2) * 0.08 + wave));
      craft.root.rotation.y = yaw;
      craft.root.rotation.x = mode === "fpv" ? (keys.up ? -0.35 : keys.down ? 0.35 : 0.08) : vy * 0.35;
      craft.root.rotation.z = -vx * (mode === "fpv" ? 0.85 : 0.45);

      const spin = mode === "fpv" ? 0.48 : 0.28;
      craft.rotors.forEach((r, i) => {
        r.rotation.y += (i % 2 === 0 ? 1 : -1) * spin;
      });

      grid.position.z = ((t * (mode === "fpv" ? 2.4 : 1.1)) % 1) * 0.8;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);

      if (pitchReadout) pitchReadout.textContent = (craft.root.rotation.x * 57.3).toFixed(1) + "°";
      if (altReadout) altReadout.textContent = altitude.toFixed(1) + " m";
    }

    return { tick };
  }

  // =========================================================================
  // 6. CATALOGUE, WORKSHOPS, ARCHIVE, MODALS & DRAWER
  // =========================================================================
  function renderFleet(filter = "All") {
    const grid = $("fleetGrid");
    if (!grid) return;
    const list = filter === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter);

    grid.innerHTML = list
      .map(
        (p) => `
      <article class="fleet-card">
        <div class="fleet-media ${p.contain ? "studio-contain" : ""}">
          <img src="${p.image}" alt="${p.name}" loading="lazy" />
          <button type="button" class="view-chip" data-spec-sku="${p.sku}">SPECS ↗</button>
        </div>
        <div class="fleet-body">
          <div class="fleet-meta">
            <span>${p.sku}</span>
            <span>${p.category.toUpperCase()}</span>
          </div>
          <h3 class="fleet-title">${p.name}</h3>
          <p class="fleet-desc">${p.summary}</p>
          <div class="fleet-price-row">
            <span class="fleet-price">${formatINR(p.price)}</span>
            <span class="mono-dim">INR EX-GST</span>
          </div>
          <div class="fleet-actions">
            <button type="button" class="chamfer-btn primary" data-buy-sku="${p.sku}">ADD TO ORDER</button>
            <button type="button" class="chamfer-btn" data-spec-sku="${p.sku}">DETAILS</button>
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  function renderWorkshops() {
    const grid = $("workshopsGrid");
    if (!grid) return;
    grid.innerHTML = WORKSHOPS.map(
      (w) => `
      <article class="workshop-card">
        <div class="workshop-media">
          <img src="${w.image}" alt="${w.title}" loading="lazy" />
        </div>
        <div class="workshop-body">
          <span class="kicker" style="margin-bottom:0;">${w.schedule}</span>
          <h3>${w.title}</h3>
          <p>${w.summary}</p>
          <div class="workshop-foot">
            <strong>${formatINR(w.fee)} / seat</strong>
            <button type="button" class="chamfer-btn primary" data-book-ws="${w.id}">BOOK SEAT →</button>
          </div>
        </div>
      </article>`
    ).join("");
  }

  function renderArchive() {
    const grid = $("archiveGrid");
    if (!grid) return;
    grid.innerHTML = ASSETS.map(
      (a) => `
      <div class="archive-tile" data-open-holo="${a.id}" role="button" tabindex="0">
        <div class="archive-thumb ${a.contain ? "contain" : ""}">
          <img src="${a.src}" alt="${a.title}" loading="lazy" />
        </div>
        <div class="archive-meta">
          <strong>${a.title}</strong>
          <span>${a.tag}</span>
        </div>
      </div>`
    ).join("");
  }

  function openModal(html) {
    const backdrop = $("modalBackdrop");
    const content = $("modalContent");
    if (!backdrop || !content) return;
    content.innerHTML = html;
    backdrop.classList.add("open");
    document.body.classList.add("modal-open");
  }

  function closeModal() {
    const backdrop = $("modalBackdrop");
    if (!backdrop) return;
    backdrop.classList.remove("open");
    document.body.classList.remove("modal-open");
  }

  function openSpecModal(sku) {
    const p = PRODUCTS.find((x) => x.sku === sku);
    if (!p) return;
    const specRows = Object.entries(p.specs)
      .map(([k, v]) => `<div class="contact-row"><span>${k.toUpperCase()}</span><strong>${v}</strong></div>`)
      .join("");
    openModal(`
      <span class="kicker">${p.sku} · ${p.category}</span>
      <h2 class="step-heading" style="font-size:28px;margin-bottom:14px;">${p.name}</h2>
      <div style="background:${p.contain ? "#f4f6fb" : "#0b111c"};padding:14px;border:1px solid var(--line);margin-bottom:16px;">
        <img src="${p.image}" alt="${p.name}" style="max-height:240px;margin:0 auto;object-fit:contain;" />
      </div>
      <p style="color:#c4cfe0;">${p.summary}</p>
      <div class="contact-table" style="margin-bottom:18px;">${specRows}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <strong style="font-size:22px;">${formatINR(p.price)}</strong>
        <button type="button" class="chamfer-btn primary" id="modalAddCartBtn">ADD TO ORDER CART →</button>
      </div>
    `);
    const addBtn = $("modalAddCartBtn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        addToCart(p.sku);
        closeModal();
      });
    }
  }

  function openLightbox(assetId) {
    const a = ASSETS.find((x) => x.id === Number(assetId));
    if (!a) return;
    openModal(`
      <span class="kicker">${a.tag}</span>
      <h2 class="step-heading" style="font-size:24px;margin-bottom:14px;">${a.title}</h2>
      <div style="background:${a.contain ? "#f5f7fc" : "#070b12"};padding:14px;border:1px solid var(--line);">
        <img src="${a.src}" alt="${a.title}" style="max-height:62vh;margin:0 auto;object-fit:contain;" />
      </div>
    `);
  }

  function openInteractive3DModal() {
    openModal(`
      <span class="kicker">INTERACTIVE 3D HARDWARE INSPECTOR</span>
      <h2 class="step-heading" style="font-size:24px;margin-bottom:12px;">ULTINOX MULTI-ROTOR BUS</h2>
      <canvas id="modal-3d-canvas" style="width:100%;height:340px;display:block;border:1px solid var(--line-volt);background:#04060a;"></canvas>
      <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;">
        <button type="button" class="chamfer-btn primary" id="mExplodeToggle">TOGGLE EXPLODED VIEW</button>
        <span class="mono-dim" style="align-self:center;">DRAG TO ORBIT · LIVE WEBGL</span>
      </div>
    `);
    const THREE = window.THREE;
    const mc = $("modal-3d-canvas");
    const renderer = createWebGLRenderer(mc);
    if (!renderer || !THREE) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, mc.clientWidth / 340, 0.1, 100);
    camera.position.set(4.2, 2.2, 4.8);
    camera.lookAt(0, 0, 0);
    addStandardLighting(scene);
    const model = createDroneModel(true);
    scene.add(model.root);

    let exploded = true;
    let rotY = 0;
    let drag = false;
    let px = 0;
    mc.addEventListener("pointerdown", (e) => {
      drag = true;
      px = e.clientX;
    });
    window.addEventListener("pointerup", () => {
      drag = false;
    });
    mc.addEventListener("pointermove", (e) => {
      if (!drag) return;
      rotY += (e.clientX - px) * 0.01;
      px = e.clientX;
    });
    const tog = $("mExplodeToggle");
    if (tog) tog.addEventListener("click", () => (exploded = !exploded));

    let cur = 0;
    function loop() {
      if (!$("modal-3d-canvas")) {
        renderer.dispose();
        return;
      }
      cur += ((exploded ? 0.9 : 0) - cur) * 0.1;
      model.canopyGroup.position.y = cur * 1.1;
      model.mastGroup.position.y = cur * 1.45;
      model.tankGroup.position.y = -cur * 1.0;
      model.skidsGroup.position.y = -cur * 0.8;
      if (!drag) rotY += 0.008;
      model.root.rotation.y = rotY;
      model.rotors.forEach((r, i) => (r.rotation.y += (i % 2 === 0 ? 1 : -1) * 0.15));
      renderer.setSize(mc.clientWidth, 340, false);
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function addToCart(sku) {
    const p = PRODUCTS.find((x) => x.sku === sku);
    if (!p) return;
    const item = cart.find((c) => c.sku === sku);
    if (item) item.qty += 1;
    else cart.push({ ...p, qty: 1 });
    const countEl = $("cartCount");
    if (countEl) countEl.textContent = String(cart.reduce((s, c) => s + c.qty, 0));
    showToast(`${p.name} added to order queue`);
  }

  function openCartModal() {
    const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
    const itemsHtml = cart.length
      ? cart
          .map(
            (c) => `
          <div class="contact-row">
            <span>${c.name} × ${c.qty}</span>
            <strong>${formatINR(c.price * c.qty)}</strong>
          </div>`
          )
          .join("")
      : `<p class="mono-dim">Your order queue is empty. Add any drone or DIY kit from Section 04.</p>`;

    openModal(`
      <span class="kicker">INR HARDWARE CHECKOUT</span>
      <h2 class="step-heading" style="font-size:26px;margin-bottom:14px;">FLIGHT ORDER QUEUE</h2>
      <div class="contact-table" style="margin-bottom:18px;">${itemsHtml}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
        <span class="mono-dim">TOTAL ESTIMATE (EX-GST)</span>
        <strong style="font-size:24px;">${formatINR(total)}</strong>
      </div>
      ${
        cart.length
          ? `<a class="chamfer-btn primary" target="_blank" rel="noopener"
               href="https://wa.me/?text=${encodeURIComponent(
                 "Hi ULTINOX, requesting Razorpay INR Pay Link for: " +
                   cart.map((c) => `${c.name} x${c.qty}`).join(", ") +
                   ` (Total ${formatINR(total)})`
               )}">REQUEST RAZORPAY LINK VIA WHATSAPP →</a>`
          : ""
      }
    `);
  }

  function openWorkshopModal(wsId) {
    const w = WORKSHOPS.find((x) => x.id === wsId);
    if (!w) return;
    openModal(`
      <span class="kicker">${w.schedule}</span>
      <h2 class="step-heading" style="font-size:26px;margin-bottom:14px;">${w.title}</h2>
      <p style="color:#c4cfe0;margin-bottom:16px;">${w.summary}</p>
      <form id="wsBookingForm">
        <div class="form-grid two">
          <div class="field"><label for="wsName">PARTICIPANT NAME</label><input id="wsName" required placeholder="Full name" /></div>
          <div class="field"><label for="wsPhone">WHATSAPP NUMBER</label><input id="wsPhone" type="tel" required placeholder="+91 9XXXXXXXXX" /></div>
        </div>
        <div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <strong>${formatINR(w.fee)} / seat</strong>
          <button type="submit" class="chamfer-btn primary">RESERVE WORKSHOP SEAT →</button>
        </div>
      </form>
    `);
    const form = $("wsBookingForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        closeModal();
        showToast(`Seat reserved for ${w.title}`);
      });
    }
  }

  // Drawer controls
  function openDrawer() {
    const d = $("sideDrawer");
    const b = $("drawerBackdrop");
    const btn = $("hamburgerBtn");
    if (d) d.classList.add("open");
    if (b) b.classList.add("open");
    if (btn) btn.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
  }

  function closeDrawer() {
    const d = $("sideDrawer");
    const b = $("drawerBackdrop");
    const btn = $("hamburgerBtn");
    if (d) d.classList.remove("open");
    if (b) b.classList.remove("open");
    if (btn) btn.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
  }

  // =========================================================================
  // 7. BOOTSTRAP
  // =========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    renderFleet("All");
    renderWorkshops();
    renderArchive();

    // Filter tabs
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderFleet(btn.dataset.filter);
      });
    });

    // Global delegated clicks
    document.addEventListener("click", (e) => {
      const specBtn = e.target.closest("[data-spec-sku]");
      if (specBtn) openSpecModal(specBtn.dataset.specSku);

      const buyBtn = e.target.closest("[data-buy-sku]");
      if (buyBtn) addToCart(buyBtn.dataset.buySku);

      const wsBtn = e.target.closest("[data-book-ws]");
      if (wsBtn) openWorkshopModal(wsBtn.dataset.bookWs);

      const holo = e.target.closest("[data-open-holo]");
      if (holo) openLightbox(holo.dataset.openHolo);
    });

    // Cart, drawer & modal listeners
    const cartBtn = $("cartBtn");
    if (cartBtn) cartBtn.addEventListener("click", openCartModal);

    const hBtn = $("hamburgerBtn");
    const dClose = $("drawerCloseBtn");
    const dBack = $("drawerBackdrop");
    if (hBtn) hBtn.addEventListener("click", openDrawer);
    if (dClose) dClose.addEventListener("click", closeDrawer);
    if (dBack) dBack.addEventListener("click", closeDrawer);
    document.querySelectorAll("#sideDrawer a").forEach((a) => a.addEventListener("click", closeDrawer));

    const mClose = $("modalCloseBtn");
    const mBack = $("modalBackdrop");
    if (mClose) mClose.addEventListener("click", closeModal);
    if (mBack) {
      mBack.addEventListener("click", (e) => {
        if (e.target === mBack) closeModal();
      });
    }

    // Enquiry Form
    const queryForm = $("queryForm");
    if (queryForm) {
      queryForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const track = $("qType")?.value || "General";
        const name = $("qName")?.value || "Pilot";
        const email = $("qEmail")?.value || "";
        const phone = $("qPhone")?.value || "";
        const msg = $("qMsg")?.value || "";
        const box = $("queryConfirmation");
        if (box) {
          box.hidden = false;
          box.innerHTML = `Enquiry logged for <strong>${track}</strong> track. Our engineering desk will respond to <strong>${email}</strong> / ${phone}.`;
        }
        showToast(`Transmitted ${track} enquiry for ${name}`);
      });
    }

    // Initialize WebGL2 Three.js Scenes once intro portal begins revealing
    onRevealStarted = () => {
      if (webglLoopsStarted) return;
      webglLoopsStarted = true;

      const story = initStoryScene();
      const inside = initInsideCutaway();
      const modes = initModesSimulator();

      function animateAll() {
        if (story) story.tick();
        if (inside) inside.tick();
        if (modes) modes.tick();
        requestAnimationFrame(animateAll);
      }
      requestAnimationFrame(animateAll);
    };

    initFlightIntro();
  });
})();
