/* ==========================================================================
   ULTINOX — 3D Futuristic Aerospace Engine & Interactive Storefront
   Zero-dependency, <25KB, 60fps 3D projection + reduced-motion fallback
   ========================================================================== */

(function () {
  'use strict';

  // Complete dataset mapping ALL 14 workspace assets + Ghibli sky art
  const PRODUCTS = [
    {
      id: 'agri-pulse-x4',
      sku: 'ULT-AG-X4',
      name: 'ULTINOX Agri-Pulse X4',
      category: 'Agricultural',
      price: 185000,
      image: 'WhatsApp Image 2026-12-15 at 13.58.37.jpeg',
      darkBg: false,
      mode3d: 'quad',
      badge: 'Precision Agri',
      short: '10L autonomous spraying quadcopter with four high-pressure green mist nozzles and rugged carbon boom arms.',
      specs: {
        'Payload Tank': '10 Litres Quick-Swap',
        'Spray Width': '4.5 – 6.0 m Swath',
        'Flight Time': '18–22 min (Loaded)',
        'Navigation': 'GNSS + Terrain Radar',
        'Frame': 'Foldable Carbon-Alloy'
      },
      telemetry: { alt: '12.4 m', rpm: '6,420', batt: '94%', link: '2.4/5.8G' }
    },
    {
      id: 'apex-5-fpv',
      sku: 'ULT-FPV-05',
      name: 'ULTINOX Apex-5 Carbon FPV',
      category: 'FPV',
      price: 34900,
      image: 'WhatsApp Image 2026-12-15 at 13.58.37 (1).jpeg',
      darkBg: false,
      mode3d: 'fpv',
      badge: 'FPV Racer',
      short: 'True-X 5-inch carbon freestyle airframe powered by 2207E 1960KV brushless motors and 5.8GHz RHCP antenna.',
      specs: {
        'Motors': '2207E 1960KV Brushless',
        'VTX Link': '5.8GHz RHCP Long-Range',
        'Battery': '6S XT60 High-Discharge',
        'Top Speed': '145+ km/h',
        'Weight': '385 g (Dry)'
      },
      telemetry: { alt: '48.2 m', rpm: '24,800', batt: '88%', link: '5.8G HD' }
    },
    {
      id: 'freestyle-pro-hd',
      sku: 'ULT-FPV-HD',
      name: 'ULTINOX Freestyle Pro HD',
      category: 'FPV',
      price: 42500,
      image: 'WhatsApp Image 2026-12-15 at 13.58.38 (1).jpeg',
      darkBg: true,
      mode3d: 'fpv',
      badge: 'Cine-FPV',
      short: 'Custom-tuned freestyle quadcopter featuring tri-blade aero props, shock-mounted 4K action cam cage, and low-latency VTX.',
      specs: {
        'Camera Mount': '4K Action Cam + Micro FPV',
        'Propellers': '5.1" Tri-Blade Polycarbonate',
        'ESC Stack': '55A 4-in-1 BLHeli32',
        'Range': 'Up to 3.5 km LOS/FPV',
        'Tune': 'Custom ULTINOX PID Profile'
      },
      telemetry: { alt: '31.7 m', rpm: '21,150', batt: '91%', link: '5.8G Pro' }
    },
    {
      id: 'falcon-35-jet',
      sku: 'ULT-RC-F35',
      name: 'ULTINOX Falcon-35 Brushless Jet',
      category: 'RC Aircraft',
      price: 14900,
      image: 'WhatsApp Image 2026-12-15 at 13.58.39 (2).jpeg',
      darkBg: false,
      mode3d: 'fixedwing',
      badge: 'RC Jet',
      short: 'Aerodynamic twin-tail brushless fighter-style RC aircraft bundle with 2.4GHz controller and dual modular LiPo packs.',
      specs: {
        'Propulsion': 'High-Thrust Brushless Motor',
        'Controller': '2.4GHz Dual-Stick TX Included',
        'Batteries': '2x Modular LiPo + USB Charger',
        'Airframe': 'Impact-Resistant EPP Foam',
        'Stabilization': '6-Axis Gyro Assist'
      },
      telemetry: { alt: '64.0 m', rpm: '18,900', batt: '96%', link: '2.4GHz' }
    },
    {
      id: 'aerotrainer-mk1',
      sku: 'ULT-RC-TR1',
      name: 'ULTINOX AeroTrainer Mk-I',
      category: 'RC Aircraft',
      price: 11500,
      image: 'WhatsApp Image 2026-12-15 at 13.58.40.jpeg',
      darkBg: true,
      mode3d: 'fixedwing',
      badge: 'Trainer Plane',
      short: 'High-visibility orange & white fixed-wing trainer engineered for stable landings, aerodynamics study, and smooth glide.',
      specs: {
        'Wingspan': '1,180 mm High-Wing Dihedral',
        'Landing Gear': 'Tricycle Alloy Strut + Tailwheel',
        'Propeller': 'Front Tractor 9x6 Aero',
        'Skill Level': 'Beginner to Intermediate',
        'Control': '4-Channel Aileron/Elev/Rudder/Thr'
      },
      telemetry: { alt: '52.5 m', rpm: '9,840', batt: '92%', link: '2.4GHz' }
    },
    {
      id: 'f450-diy-kit',
      sku: 'ULT-DIY-450',
      name: 'ULTINOX F450 Modular DIY Kit',
      category: 'DIY Kits',
      price: 16800,
      image: 'WhatsApp Image 2026-12-15 at 13.58.39 (1).jpeg',
      darkBg: false,
      mode3d: 'quad',
      badge: 'DIY Builder',
      short: '450mm high-visibility red/white truss frame with gold brushless outrunners, tall landing skids, and open-source FC bay.',
      specs: {
        'Wheelbase': '450 mm Glass-Fiber Truss',
        'Motors': '4x 1000KV Gold Outrunners',
        'Flight Stack': 'Open-Source Telemetry Ready',
        'Power Board': 'Integrated PCB Distribution',
        'Ideal For': 'Engineering Labs & Workshops'
      },
      telemetry: { alt: '15.0 m', rpm: '7,850', batt: '98%', link: 'Telemetry' }
    }
  ];

  const WORKSHOPS = [
    {
      id: 'ws-quad-diy',
      title: 'Basic Quad Drone & DIY Assembly Lab',
      batch: 'Batch #UX-01 · Weekend Intensive',
      fee: 6500,
      seatsLeft: 7,
      duration: '2 Days (14 Hours)',
      image: 'WhatsApp Image 2026-12-15 at 13.58.40 (1).jpeg',
      desc: 'Build, solder, calibrate ESCs, flash flight controller firmware, and test-fly your F450 quadcopter hands-on.'
    },
    {
      id: 'ws-rc-fixed',
      title: 'RC Fixed-Wing Scratch-Build & Trim',
      batch: 'Batch #UX-02 · Aerodynamics Track',
      fee: 5900,
      seatsLeft: 9,
      duration: '2 Days (12 Hours)',
      image: 'WhatsApp Image 2026-12-15 at 13.58.41.jpeg',
      desc: 'Master wing-loading, center-of-gravity balancing, control-surface throws, and maiden runway flight trimming.'
    },
    {
      id: 'ws-fpv-ops',
      title: 'FPV Goggle Immersion & Telemetry Ops',
      batch: 'Batch #UX-03 · High-Agility Track',
      fee: 8500,
      seatsLeft: 5,
      duration: '3 Days (18 Hours)',
      image: 'WhatsApp Image 2026-12-15 at 13.58.39.jpeg',
      desc: 'Train on simulator + live outdoor FPV goggles with 5.8GHz link management, spotter protocol, and acro rates.'
    },
    {
      id: 'ws-pilot-cohort',
      title: 'Outdoor Drone Pilot Training Program',
      batch: 'Batch #UX-04 · Field Flight Cohort',
      fee: 14500,
      seatsLeft: 6,
      duration: '5 Days · Field Ground & Air',
      image: 'WhatsApp Image 2026-12-15 at 13.58.37 (2).jpeg',
      desc: 'Structured ground school, pre-flight safety checklists, line-of-sight multirotor maneuvers, and field ops.'
    }
  ];

  const ALL_GALLERY_ITEMS = [
    { src: 'WhatsApp Image 2026-12-15 at 13.58.36.jpeg', title: 'ULTINOX Brand Emblem (Stealth Dark)', tag: 'Brand Identity', contain: true, dark: true },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.35.jpeg', title: 'ULTINOX Brand Emblem (Studio Light)', tag: 'Brand Identity', contain: true, dark: false },
    { src: 'assets/ghibli-flight-field.jpg', title: 'Ghibli Sky-Field Flight Horizon (AI Art)', tag: 'Ghibli Sky Art', contain: false, dark: true },
    { src: 'assets/ghibli-sky-academy.jpg', title: 'Ghibli Cliffside Sky Academy (AI Art)', tag: 'Ghibli Sky Art', contain: false, dark: true },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.37.jpeg', title: 'Agri-Pulse X4 Spraying Quad', tag: 'Agricultural Fleet', productId: 'agri-pulse-x4', contain: true, dark: false },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.37 (1).jpeg', title: 'Apex-5 Carbon FPV Racer', tag: 'FPV Fleet', productId: 'apex-5-fpv', contain: true, dark: false },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.38 (1).jpeg', title: 'Freestyle Pro HD Custom Quad', tag: 'FPV Fleet', productId: 'freestyle-pro-hd', contain: false, dark: true },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.39 (2).jpeg', title: 'Falcon-35 Brushless RC Jet', tag: 'RC Aircraft', productId: 'falcon-35-jet', contain: true, dark: false },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.40.jpeg', title: 'AeroTrainer Mk-I Outdoor Field', tag: 'RC Aircraft', productId: 'aerotrainer-mk1', contain: false, dark: true },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.39 (1).jpeg', title: 'F450 Red/White Frame Hardware', tag: 'DIY Kit', productId: 'f450-diy-kit', contain: true, dark: false },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.40 (1).jpeg', title: 'Hands-On Quad Bench Assembly', tag: 'Workshop Lab', contain: false, dark: true },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.41.jpeg', title: 'RC Fixed-Wing DIY Workshop', tag: 'Workshop Lab', contain: false, dark: true },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.38.jpeg', title: 'Fixed-Wing Isometric CAD Twin', tag: 'R&D CAD Twin', contain: true, dark: false },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.39.jpeg', title: 'FPV Goggle Field Flight Ops', tag: 'Flight Academy', contain: false, dark: true },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.37 (2).jpeg', title: 'Pilot Training Field Cohort', tag: 'Flight Academy', contain: false, dark: true },
    { src: 'WhatsApp Image 2026-12-15 at 13.58.41 (1).jpeg', title: 'Hexa-Heavy Enterprise Field R&D', tag: 'Enterprise R&D', contain: false, dark: true },
    { src: 'assets/ghibli-craft-cad.jpg', title: 'Ghibli Fixed-Wing Prototype (Intro Art)', tag: 'Ghibli Sky Art', contain: false, dark: true },
    { src: 'assets/ghibli-craft-trainer.jpg', title: 'Ghibli AeroTrainer Mk-I (Intro Art)', tag: 'Ghibli Sky Art', contain: false, dark: true },
    { src: 'assets/ghibli-craft-fpv.jpg', title: 'Ghibli Freestyle Pro HD FPV (Intro Art)', tag: 'Ghibli Sky Art', contain: false, dark: true }
  ];

  const state = {
    activeFilter: 'All',
    activeHeroIdx: 0,
    cart: [],
    ecoMode: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    ghibliBoost: false,
    vehicleMode: 'quad',
    archiveMode: 'grid',
    orbitAngle: 0,
    orbitAuto: true,
    lightboxIdx: 0,
    lightboxAutoTimer: null
  };

  // INR Currency Formatter
  const formatINR = (num) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num);

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3800);
  }

  /* ========================================================================
     1. TOPBAR & HAMBURGER SIDE MENU
     ======================================================================== */
  function initDrawer() {
    const topbar = document.getElementById('topbar');
    const openBtn = document.getElementById('hamburgerBtn');
    const closeBtn = document.getElementById('drawerCloseBtn');
    const drawer = document.getElementById('sideDrawer');
    const backdrop = document.getElementById('drawerBackdrop');

    function setOpen(open) {
      drawer.classList.toggle('open', open);
      backdrop.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      openBtn.setAttribute('aria-expanded', String(open));
      if (open) closeBtn.focus();
    }

    openBtn.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));
    backdrop.addEventListener('click', () => setOpen(false));

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        closeModal();
      }
    });

    window.addEventListener(
      'scroll',
      () => {
        topbar.classList.toggle('scrolled', window.scrollY > 24);
      },
      { passive: true }
    );
  }

  /* ========================================================================
     2. LIGHTWEIGHT 3D CANVAS ENGINE (Zero External Dependencies)
     ======================================================================== */
  function initHero3D() {
    const canvas = document.getElementById('hero3dCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = 0;
    let h = 0;
    let yaw = 0.45;
    let pitch = 0.36;
    let targetYaw = 0.45;
    let targetPitch = 0.36;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let time = 0;
    let rafId = null;

    const particles = Array.from({ length: 56 }, (_, i) => ({
      x: (Math.random() - 0.5) * 4.4,
      y: (Math.random() - 0.5) * 2.4,
      z: (Math.random() - 0.5) * 4.4,
      size: 1 + (i % 3) * 0.8,
      speed: 0.002 + Math.random() * 0.004
    }));

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener('pointerup', () => {
      dragging = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (state.ecoMode || e.pointerType === 'touch') return;
      if (dragging) {
        targetYaw += (e.clientX - lastX) * 0.007;
        targetPitch = Math.max(-0.5, Math.min(0.9, targetPitch + (e.clientY - lastY) * 0.006));
        lastX = e.clientX;
        lastY = e.clientY;
      } else {
        const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 0.32;
        const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.2;
        targetYaw += (nx - (targetYaw % 0.6)) * 0.012;
        targetPitch = 0.34 + ny;
      }
    });

    function project(x, y, z) {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);

      // Rotate Y
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      // Rotate X
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;

      const fov = Math.min(w, h) * 0.72;
      const dist = 3.8 + z2;
      if (dist <= 0.2) return null;
      const scale = fov / dist;
      const centerX = w >= 980 ? w * 0.52 : w * 0.5;
      const centerY = h * 0.52;
      return {
        x: centerX + x1 * scale,
        y: centerY + y2 * scale,
        scale,
        depth: z2
      };
    }

    function drawLine3D(a, b, color, width = 1.4, dash = null) {
      const pa = project(a[0], a[1], a[2]);
      const pb = project(b[0], b[1], b[2]);
      if (!pa || !pb) return;
      ctx.save();
      ctx.beginPath();
      if (dash) ctx.setLineDash(dash);
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
      ctx.restore();
    }

    function drawRotorDisc(cx, cy, cz, r, spinAngle, color) {
      const steps = 16;
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const p = project(cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r);
        if (!p) continue;
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Spinning blade vector
      const bx = Math.cos(spinAngle) * r * 0.92;
      const bz = Math.sin(spinAngle) * r * 0.92;
      drawLine3D([cx - bx, cy, cz - bz], [cx + bx, cy, cz + bz], 'rgba(220,232,247,0.85)', 2);
      ctx.restore();
    }

    function getThemeColors() {
      const theme = document.body.dataset.theme || 'aurora';
      if (theme === 'solar') {
        return {
          glow: 'rgba(251, 191, 36, 0.9)',
          bright: 'rgba(255, 243, 214, 0.96)',
          accent: 'rgba(244, 63, 94, 0.8)',
          grid: 'rgba(255, 107, 53, 0.2)',
          ring1: 'rgba(251, 191, 36, 0.36)',
          ring2: 'rgba(244, 63, 94, 0.3)',
          particle: 'rgba(255, 210, 140, 0.58)'
        };
      }
      if (theme === 'steel') {
        return {
          glow: 'rgba(120, 162, 220, 0.85)',
          bright: 'rgba(220, 232, 247, 0.95)',
          accent: 'rgba(78, 122, 184, 0.72)',
          grid: 'rgba(78, 122, 184, 0.16)',
          ring1: 'rgba(120, 162, 220, 0.3)',
          ring2: 'rgba(115, 117, 116, 0.25)',
          particle: 'rgba(165, 200, 245, 0.5)'
        };
      }
      return {
        glow: 'rgba(0, 229, 255, 0.92)',
        bright: 'rgba(224, 247, 255, 0.96)',
        accent: 'rgba(139, 92, 246, 0.82)',
        grid: 'rgba(0, 229, 255, 0.16)',
        ring1: 'rgba(0, 229, 255, 0.36)',
        ring2: 'rgba(139, 92, 246, 0.32)',
        particle: 'rgba(140, 245, 255, 0.58)'
      };
    }

    function drawDroneGeometry(mode, t, palette) {
      const hoverY = Math.sin(t * 2) * 0.06;
      const glow = palette.glow;
      const bright = palette.bright;
      const accent = palette.accent;

      if (mode === 'fixedwing') {
        // Fuselage
        drawLine3D([0, hoverY, -1.1], [0, hoverY, 1.0], bright, 2.4);
        drawLine3D([-0.14, hoverY + 0.08, -0.5], [0.14, hoverY + 0.08, -0.5], glow, 1.6);
        // Swept main wings
        drawLine3D([-1.55, hoverY, 0.12], [1.55, hoverY, 0.12], bright, 2.4);
        drawLine3D([0, hoverY, -0.42], [-1.55, hoverY, 0.12], glow, 1.8);
        drawLine3D([0, hoverY, -0.42], [1.55, hoverY, 0.12], glow, 1.8);
        drawLine3D([-1.55, hoverY, 0.12], [-1.35, hoverY, 0.34], accent, 1.4);
        drawLine3D([1.55, hoverY, 0.12], [1.35, hoverY, 0.34], accent, 1.4);
        // V-Tail stabilizers
        drawLine3D([0, hoverY, 0.85], [-0.46, hoverY - 0.34, 1.05], bright, 1.8);
        drawLine3D([0, hoverY, 0.85], [0.46, hoverY - 0.34, 1.05], bright, 1.8);
        // Nose prop spinner
        drawRotorDisc(0, hoverY, -1.12, 0.24, t * 14, 'rgba(120, 162, 220, 0.9)');
        return;
      }

      // Multirotor arms (4 for quad/fpv, 6 for hexa)
      const arms = mode === 'hexa' ? 6 : 4;
      const armLen = mode === 'fpv' ? 0.92 : 1.15;
      const rotorR = mode === 'fpv' ? 0.32 : 0.38;

      // Central fuselage wireframe prism
      const box = [
        [-0.24, hoverY - 0.08, -0.32],
        [0.24, hoverY - 0.08, -0.32],
        [0.24, hoverY - 0.08, 0.32],
        [-0.24, hoverY - 0.08, 0.32],
        [-0.24, hoverY + 0.1, -0.32],
        [0.24, hoverY + 0.1, -0.32],
        [0.24, hoverY + 0.1, 0.32],
        [-0.24, hoverY + 0.1, 0.32]
      ];
      for (let i = 0; i < 4; i++) {
        drawLine3D(box[i], box[(i + 1) % 4], bright, 1.6);
        drawLine3D(box[i + 4], box[((i + 1) % 4) + 4], accent, 1.3);
        drawLine3D(box[i], box[i + 4], glow, 1.2);
      }

      for (let i = 0; i < arms; i++) {
        const angle = (i / arms) * Math.PI * 2 + Math.PI / 4;
        const ax = Math.cos(angle) * armLen;
        const az = Math.sin(angle) * armLen;
        drawLine3D([0, hoverY, 0], [ax, hoverY - 0.04, az], bright, 2.2);
        // Landing strut
        drawLine3D([ax * 0.72, hoverY, az * 0.72], [ax * 0.78, hoverY + 0.28, az * 0.78], accent, 1.3);
        drawRotorDisc(ax, hoverY - 0.08, az, rotorR, t * (i % 2 === 0 ? 12 : -12) + i, glow);
      }
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);

      if (!dragging && !state.ecoMode) {
        targetYaw += 0.0038;
      }
      yaw += (targetYaw - yaw) * 0.08;
      pitch += (targetPitch - pitch) * 0.08;
      time += 0.016;

      const palette = getThemeColors();

      // 3D Floor Horizon Grid
      const gridRange = 2.4;
      const step = 0.6;
      for (let g = -gridRange; g <= gridRange + 0.01; g += step) {
        drawLine3D([-gridRange, 0.92, g], [gridRange, 0.92, g], palette.grid, 1);
        drawLine3D([g, 0.92, -gridRange], [g, 0.92, gridRange], palette.grid, 1);
      }

      // 3D Orbital Telemetry Rings
      for (let ring = 0; ring < 2; ring++) {
        const rad = ring === 0 ? 1.75 : 2.15;
        const segs = 40;
        for (let i = 0; i < segs; i++) {
          const a1 = (i / segs) * Math.PI * 2 + time * (ring === 0 ? 0.2 : -0.15);
          const a2 = ((i + 0.65) / segs) * Math.PI * 2 + time * (ring === 0 ? 0.2 : -0.15);
          const yOff = ring === 0 ? 0.28 : -0.34;
          drawLine3D(
            [Math.cos(a1) * rad, yOff, Math.sin(a1) * rad],
            [Math.cos(a2) * rad, yOff, Math.sin(a2) * rad],
            ring === 0 ? palette.ring1 : palette.ring2,
            1.1
          );
        }
      }

      // Volumetric Particles
      particles.forEach((pt) => {
        if (!state.ecoMode) {
          pt.y -= pt.speed;
          if (pt.y < -1.3) pt.y = 1.2;
        }
        const p = project(pt.x, pt.y, pt.z);
        if (!p) return;
        ctx.fillStyle = palette.particle;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Active 3D Drone Geometry
      drawDroneGeometry(state.vehicleMode, time, palette);

      if (!state.ecoMode) {
        rafId = requestAnimationFrame(frame);
      }
    }

    frame();

    // Re-render hook when eco mode toggles
    window.__redrawHero3D = function () {
      cancelAnimationFrame(rafId);
      frame();
    };
  }

  /* ========================================================================
     3. HERO HUD STAGE & TELEMETRY SWITCHER
     ======================================================================== */
  function initHeroHudStage() {
    const modeButtons = document.querySelectorAll('.hud-mode-btn');
    const stageFrame = document.getElementById('hudStageFrame');
    const stageImg = document.getElementById('hudStageImg');
    const stageName = document.getElementById('hudVehicleName');
    const statAlt = document.getElementById('statAlt');
    const statRpm = document.getElementById('statRpm');
    const statBatt = document.getElementById('statBatt');
    const statLink = document.getElementById('statLink');

    const featuredIds = ['agri-pulse-x4', 'apex-5-fpv', 'aerotrainer-mk1', 'f450-diy-kit'];

    function selectHeroProduct(prodId) {
      const p = PRODUCTS.find((item) => item.id === prodId) || PRODUCTS[0];
      state.vehicleMode = p.mode3d;
      stageFrame.classList.toggle('dark-photo', p.darkBg);
      stageImg.style.opacity = '0.2';
      setTimeout(() => {
        stageImg.src = p.image;
        stageImg.alt = p.name;
        stageImg.style.opacity = '1';
      }, 120);
      stageName.textContent = `${p.sku} · ${p.name}`;
      statAlt.textContent = p.telemetry.alt;
      statRpm.textContent = p.telemetry.rpm;
      statBatt.textContent = p.telemetry.batt;
      statLink.textContent = p.telemetry.link;

      modeButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.product === prodId);
      });
      if (state.ecoMode && window.__redrawHero3D) window.__redrawHero3D();
    }

    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => selectHeroProduct(btn.dataset.product));
    });

    selectHeroProduct(featuredIds[0]);

    // Eco & Ghibli Atmosphere Toggles
    const ecoBtn = document.getElementById('ecoModeBtn');
    const ghibliBtn = document.getElementById('ghibliBoostBtn');

    if (state.ecoMode) {
      document.body.classList.add('eco-mode');
      ecoBtn.textContent = '3D Mode: Eco';
    }

    ecoBtn.addEventListener('click', () => {
      state.ecoMode = !state.ecoMode;
      document.body.classList.toggle('eco-mode', state.ecoMode);
      ecoBtn.textContent = state.ecoMode ? '3D Mode: Eco' : '3D Mode: Full';
      if (window.__redrawHero3D) window.__redrawHero3D();
      window.dispatchEvent(new Event('scroll'));
      showToast(state.ecoMode ? 'Eco-Performance 3D mode enabled.' : 'Full 60fps 3D telemetry engine active.');
    });

    ghibliBtn.addEventListener('click', () => {
      state.ghibliBoost = !state.ghibliBoost;
      document.body.classList.toggle('ghibli-boost', state.ghibliBoost);
      ghibliBtn.textContent = state.ghibliBoost ? 'Sky: Ghibli Vivid' : 'Sky: Stealth';
    });
  }

  /* ========================================================================
     4. RENDER FLEET CATALOGUE + 3D TILT CARDS
     ======================================================================== */
  function attachTiltEffect(card) {
    card.addEventListener(
      'animationend',
      () => card.classList.remove('card-kinetic-in'),
      { once: true }
    );
    card.addEventListener('pointermove', (e) => {
      if (state.ecoMode || window.innerWidth < 768) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  }

  function renderFleet() {
    const grid = document.getElementById('fleetGrid');
    const list =
      state.activeFilter === 'All'
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === state.activeFilter);

    grid.innerHTML = '';
    list.forEach((p, idx) => {
      const card = document.createElement('article');
      card.className = 'tilt-card card-kinetic-in';
      card.style.animationDelay = `${idx * 65}ms`;
      const specEntries = Object.entries(p.specs).slice(0, 3);
      card.innerHTML = `
        <div class="card-media ${p.darkBg ? 'photo-full' : ''}">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
          <span class="card-badge">${p.badge}</span>
          <span class="card-sku">${p.sku}</span>
        </div>
        <div class="card-body">
          <div class="card-title-row">
            <h3 class="card-title">${p.name}</h3>
            <span class="card-price">${formatINR(p.price)}</span>
          </div>
          <p class="card-desc">${p.short}</p>
          <div class="spec-pills">
            ${specEntries.map(([k, v]) => `<span>${k}: ${v}</span>`).join('')}
          </div>
          <div class="card-actions">
            <button class="btn-card" data-inspect="${p.id}">3D Spec Inspect</button>
            <button class="btn-card primary" data-add="${p.id}">Add to Flight Cart</button>
          </div>
        </div>
      `;
      attachTiltEffect(card);
      grid.appendChild(card);
    });

    grid.querySelectorAll('[data-inspect]').forEach((btn) => {
      btn.addEventListener('click', () => openSpecModal(btn.dataset.inspect));
    });
    grid.querySelectorAll('[data-add]').forEach((btn) => {
      btn.addEventListener('click', () => addToCart(btn.dataset.add));
    });
  }

  function initCatalogueFilters() {
    const hangarBtns = document.querySelectorAll('#hangar .filter-btn');
    hangarBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeFilter = btn.dataset.filter;
        hangarBtns.forEach((b) => b.classList.toggle('active', b === btn));
        renderFleet();
      });
    });
    renderFleet();
  }

  /* ========================================================================
     5. UPCOMING WORKSHOPS & SEAT RESERVATION
     ======================================================================== */
  function renderWorkshops() {
    const grid = document.getElementById('workshopsGrid');
    grid.innerHTML = '';
    const galleryIndexById = {
      'ws-quad-diy': 10,
      'ws-rc-fixed': 11,
      'ws-fpv-ops': 13,
      'ws-pilot-cohort': 14
    };
    WORKSHOPS.forEach((ws, idx) => {
      const card = document.createElement('article');
      card.className = 'workshop-card card-kinetic-in';
      card.dataset.scrollCard = '';
      card.style.animationDelay = `${idx * 80}ms`;
      const gIdx = galleryIndexById[ws.id] ?? 10;
      card.innerHTML = `
        <div class="workshop-media" data-mask-reveal="wipe">
          <img src="${ws.image}" alt="${ws.title}" loading="lazy">
          <span class="seat-pill">${ws.seatsLeft} Seats Open</span>
          <button type="button" class="stage-pop-pill" data-open-holo="${gIdx}">Lab 3D ↗</button>
        </div>
        <div class="workshop-body">
          <div class="workshop-meta">
            <span>${ws.batch}</span>
            <span>${ws.duration}</span>
          </div>
          <h3 class="card-title">${ws.title}</h3>
          <p class="card-desc">${ws.desc}</p>
          <div class="card-title-row" style="margin-top:auto;padding-top:8px;align-items:center;">
            <span class="card-price">${formatINR(ws.fee)}</span>
            <button class="btn-card primary" data-book-ws="${ws.id}">Reserve Seat</button>
          </div>
        </div>
      `;
      attachTiltEffect(card);
      grid.appendChild(card);
    });

    grid.querySelectorAll('[data-book-ws]').forEach((btn) => {
      btn.addEventListener('click', () => openWorkshopModal(btn.dataset.bookWs));
    });
  }

  /* ========================================================================
     6. VISUAL ARCHIVE (Scroll-Kinetic 3D Matrix + 3D Orbital Ring)
     ======================================================================== */
  function renderArchive() {
    const grid = document.getElementById('archiveGrid');
    grid.innerHTML = '';
    ALL_GALLERY_ITEMS.forEach((item, idx) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = `archive-tile ${item.contain ? 'contain' : ''}`;
      tile.dataset.idx = String(idx);
      if (item.dark && item.contain) tile.style.background = '#050b16';
      tile.innerHTML = `
        <span class="archive-pop-badge">POP 3D ↗</span>
        <img src="${item.src}" alt="${item.title}" loading="lazy">
        <span class="archive-caption">${String(idx + 1).padStart(2, '0')} · ${item.title}</span>
      `;
      tile.addEventListener('click', () => openLightbox(idx));
      grid.appendChild(tile);
    });
  }

  function initScrollKineticGallery() {
    let ticking = false;
    const progressBar = document.getElementById('scrollProgressBar');
    const flightArcPath = document.querySelector('.flight-arc-path');
    const rdBridgeFill = document.getElementById('rdBridgeFill');

    // Kinetic text & panel reveals via IntersectionObserver
    const kineticNodes = document.querySelectorAll('[data-kinetic-reveal]');
    const kineticObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0.14 }
    );
    kineticNodes.forEach((n) => kineticObserver.observe(n));

    // Attach 3D tilt hover to R&D cards too
    document.querySelectorAll('.rd-card').forEach((card) => attachTiltEffect(card));

    // Delegated click handler for all Holographic Inspect triggers
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-holo]');
      if (!trigger) return;
      const idx = Number(trigger.dataset.openHolo);
      if (!Number.isNaN(idx)) openLightbox(idx);
    });

    function clamp(val, min, max) {
      return Math.max(min, Math.min(max, val));
    }

    function updateScrollTransforms() {
      ticking = false;
      const vh = window.innerHeight || 800;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - vh);
      if (progressBar) {
        progressBar.style.width = `${clamp((window.scrollY / docHeight) * 100, 0, 100).toFixed(2)}%`;
      }

      // 1. Mask-Image / Clip-Path Scroll-Scrubbed Reveals (Ghibli Panorama, R&D CAD/Field, Workshops)
      document.querySelectorAll('[data-mask-reveal]').forEach((el) => {
        if (state.ecoMode) {
          el.style.clipPath = 'inset(0% 0% 0% 0% round 0px)';
          return;
        }
        const rect = el.getBoundingClientRect();
        // Progress 0 when entering bottom of viewport -> 1 when well inside viewport
        const progress = clamp((vh - rect.top) / (vh * 0.65), 0, 1);
        const type = el.dataset.maskReveal;
        if (type === 'iris') {
          const insetV = ((1 - progress) * 12).toFixed(2);
          const insetH = ((1 - progress) * 10).toFixed(2);
          const rad = ((1 - progress) * 42).toFixed(1);
          el.style.clipPath = `inset(${insetV}% ${insetH}% ${insetV}% ${insetH}% round ${rad}px)`;
        } else {
          const rightClip = ((1 - progress) * 26).toFixed(2);
          const topClip = ((1 - progress) * 8).toFixed(2);
          el.style.clipPath = `inset(${topClip}% ${rightClip}% 0% 0% round 12px)`;
        }
      });

      // 2. Scrubbed SVG Flight Arc on Ghibli Sky Panorama
      if (flightArcPath) {
        const ghibliEl = document.getElementById('ghibli-horizon');
        if (ghibliEl) {
          const rect = ghibliEl.getBoundingClientRect();
          const p = clamp((vh - rect.top) / (vh * 0.85), 0, 1);
          flightArcPath.style.strokeDashoffset = String(Math.round(680 * (1 - p)));
        }
      }

      // 3. Scrubbed R&D Stage-01-to-Stage-02 Pipeline Bridge
      if (rdBridgeFill) {
        const rdEl = document.getElementById('rd-solutions');
        if (rdEl) {
          const rect = rdEl.getBoundingClientRect();
          const p = clamp((vh - rect.top) / (vh * 0.9), 0.12, 1);
          rdBridgeFill.style.width = `${(p * 100).toFixed(1)}%`;
        }
      }

      // 4. Scroll-scrubbed 3D card tilt on Ghibli, R&D & Workshop cards
      document.querySelectorAll('[data-scroll-card]').forEach((card, idx) => {
        if (state.ecoMode || card.matches(':hover')) {
          if (state.ecoMode) card.style.transform = '';
          return;
        }
        const rect = card.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;
        const delta = clamp((rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.75), -1, 1);
        const dir = idx % 2 === 0 ? 1 : -1;
        const rotX = -delta * 5.5;
        const rotY = delta * 4.5 * dir;
        const scale = 1 - Math.abs(delta) * 0.035;
        card.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      });

      // 5. Archive tiles: dynamic 3D rotation & depth wave based on scroll position
      const isCompact = window.innerWidth < 768;
      const amp = isCompact ? 0.55 : 1;
      const tiles = document.querySelectorAll('#archiveGrid .archive-tile');
      tiles.forEach((tile, idx) => {
        if (state.ecoMode) {
          tile.style.transform = '';
          tile.style.opacity = '1';
          return;
        }
        const rect = tile.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > vh + 160) return;
        const centerY = rect.top + rect.height * 0.5;
        const delta = clamp((centerY - vh * 0.5) / (vh * 0.6), -1.2, 1.2);
        const dir = idx % 2 === 0 ? 1 : -1;
        const rotY = delta * 15 * dir * amp;
        const rotX = -delta * 10 * amp;
        const rotZ = delta * 2.6 * dir * amp;
        const scale = 1 - Math.min(0.1, Math.abs(delta) * 0.07);
        const tz = (1 - Math.abs(delta)) * 18 * amp;
        tile.style.transform = `perspective(950px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) translateZ(${tz.toFixed(1)}px) scale(${scale.toFixed(3)})`;
        tile.style.opacity = String(Math.max(0.48, 1 - Math.abs(delta) * 0.34));
      });

      // 6. Subtle scroll-reactive parallax zoom/tilt on Workshop, R&D & Ghibli images
      document.querySelectorAll('.workshop-media img, .rd-field-stage img, .ghibli-canvas-stage img').forEach((img, idx) => {
        if (state.ecoMode) {
          img.style.transform = '';
          return;
        }
        const rect = img.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const delta = clamp((rect.top + rect.height * 0.5 - vh * 0.5) / vh, -1, 1);
        const rot = delta * 2.2 * (idx % 2 === 0 ? 1 : -1);
        const shiftY = delta * 12;
        img.style.transform = `scale(1.06) translateY(${shiftY.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
      });
    }

    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollTransforms);
      }
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    requestUpdate();
  }

  function initOrbitRing() {
    const modeGridBtn = document.getElementById('modeGridBtn');
    const modeOrbitBtn = document.getElementById('modeOrbitBtn');
    const archiveGrid = document.getElementById('archiveGrid');
    const orbitWrap = document.getElementById('orbitStageWrap');
    const orbitRing = document.getElementById('orbitRing');
    const orbitViewport = document.getElementById('orbitViewport');
    const autoBtn = document.getElementById('orbitAutoBtn');

    const total = ALL_GALLERY_ITEMS.length;
    function getOrbitRadius() {
      return window.innerWidth < 640 ? Math.min(275, Math.max(210, Math.round(window.innerWidth * 0.68))) : 520;
    }

    orbitRing.innerHTML = '';

    ALL_GALLERY_ITEMS.forEach((item, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `orbit-card ${item.contain ? 'contain' : ''}`;
      if (item.dark && item.contain) card.style.background = '#050b16';
      card.innerHTML = `
        <img src="${item.src}" alt="${item.title}" loading="lazy">
        <span class="archive-caption">${String(idx + 1).padStart(2, '0')} · ${item.title}</span>
      `;
      card.addEventListener('click', () => openLightbox(idx));
      orbitRing.appendChild(card);
    });

    function layoutOrbitCards() {
      const radius = getOrbitRadius();
      orbitRing.querySelectorAll('.orbit-card').forEach((card, idx) => {
        const angle = (360 / total) * idx;
        card.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
      });
    }
    layoutOrbitCards();
    window.addEventListener('resize', layoutOrbitCards, { passive: true });

    function applyOrbitTransform() {
      orbitRing.style.transform = `rotateX(-6deg) rotateY(${state.orbitAngle.toFixed(2)}deg)`;
    }

    function setArchiveMode(mode) {
      state.archiveMode = mode;
      const isOrbit = mode === 'orbit';
      archiveGrid.hidden = isOrbit;
      orbitWrap.hidden = !isOrbit;
      modeGridBtn.classList.toggle('active', !isOrbit);
      modeOrbitBtn.classList.toggle('active', isOrbit);
      applyOrbitTransform();
    }

    modeGridBtn.addEventListener('click', () => setArchiveMode('grid'));
    modeOrbitBtn.addEventListener('click', () => setArchiveMode('orbit'));

    document.getElementById('orbitPrevBtn').addEventListener('click', () => {
      state.orbitAngle += 360 / total;
      applyOrbitTransform();
    });
    document.getElementById('orbitNextBtn').addEventListener('click', () => {
      state.orbitAngle -= 360 / total;
      applyOrbitTransform();
    });
    autoBtn.addEventListener('click', () => {
      state.orbitAuto = !state.orbitAuto;
      autoBtn.textContent = `Auto-Orbit: ${state.orbitAuto ? 'On' : 'Off'}`;
    });

    // Drag to spin the 3D ring
    let dragging = false;
    let startX = 0;
    orbitViewport.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
    });
    window.addEventListener('pointerup', () => {
      dragging = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging || state.archiveMode !== 'orbit') return;
      state.orbitAngle += (e.clientX - startX) * 0.28;
      startX = e.clientX;
      applyOrbitTransform();
    });

    // Spin boost when scrolling vertically while in orbit mode
    let lastScrollY = window.scrollY;
    window.addEventListener(
      'scroll',
      () => {
        const dy = window.scrollY - lastScrollY;
        lastScrollY = window.scrollY;
        if (state.archiveMode === 'orbit' && !state.ecoMode) {
          state.orbitAngle += dy * 0.12;
          applyOrbitTransform();
        }
      },
      { passive: true }
    );

    function orbitLoop() {
      if (state.archiveMode === 'orbit' && state.orbitAuto && !dragging && !state.ecoMode) {
        state.orbitAngle -= 0.18;
        applyOrbitTransform();
      }
      requestAnimationFrame(orbitLoop);
    }
    orbitLoop();

    window.__openOrbitMode = () => setArchiveMode('orbit');
  }

  function initSpotlightPop() {
    const pop = document.getElementById('holoSpotlightPop');
    const closeBtn = document.getElementById('holoSpotClose');
    const archiveSec = document.getElementById('archive');
    if (!pop || !archiveSec) return;

    let dismissed = false;
    let shownOnce = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !dismissed && !shownOnce && !state.ecoMode) {
            shownOnce = true;
            pop.classList.add('show');
            pop.setAttribute('aria-hidden', 'false');
          } else if (!entry.isIntersecting && pop.classList.contains('show')) {
            pop.classList.remove('show');
            pop.setAttribute('aria-hidden', 'true');
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(archiveSec);

    closeBtn.addEventListener('click', () => {
      dismissed = true;
      pop.classList.remove('show');
      pop.setAttribute('aria-hidden', 'true');
    });

    document.getElementById('spotOrbitBtn').addEventListener('click', () => {
      if (window.__openOrbitMode) window.__openOrbitMode();
      pop.classList.remove('show');
      archiveSec.scrollIntoView({ behavior: 'smooth' });
    });

    document.getElementById('spotPopupBtn').addEventListener('click', () => {
      pop.classList.remove('show');
      openLightbox(2);
    });

    document.getElementById('launchTourBtn').addEventListener('click', () => openLightbox(0, true));
  }

  /* ========================================================================
     7. MODALS (SPEC INSPECTOR, CART CHECKOUT PREVIEW, WORKSHOPS, LIGHTBOX)
     ======================================================================== */
  function openModal(html) {
    const backdrop = document.getElementById('modalBackdrop');
    const content = document.getElementById('modalContent');
    content.innerHTML = html;
    backdrop.classList.add('open');
  }

  function closeModal() {
    clearInterval(state.lightboxAutoTimer);
    state.lightboxAutoTimer = null;
    const backdrop = document.getElementById('modalBackdrop');
    if (backdrop) backdrop.classList.remove('open');
  }

  function openSpecModal(prodId) {
    const p = PRODUCTS.find((item) => item.id === prodId);
    if (!p) return;
    const waText = encodeURIComponent(`Hi ULTINOX Team, I would like to enquire/order ${p.name} (${p.sku}) listed at ${formatINR(p.price)}.`);
    openModal(`
      <span class="section-tag">${p.sku} · ${p.category}</span>
      <h2 class="section-title" style="font-size:1.6rem;margin-bottom:14px;">${p.name}</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;align-items:center;">
        <div class="hud-stage-frame ${p.darkBg ? 'dark-photo' : ''}" style="aspect-ratio:4/3;">
          <img src="${p.image}" alt="${p.name}">
        </div>
        <div>
          <p class="card-desc" style="margin-bottom:14px;">${p.short}</p>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px;">
            ${Object.entries(p.specs)
              .map(
                ([k, v]) =>
                  `<div style="display:flex;justify-content:space-between;padding:7px 10px;border-radius:8px;background:rgba(255,255,255,0.04);font-size:0.84rem;"><span style="color:var(--text-muted);">${k}</span><strong>${v}</strong></div>`
              )
              .join('')}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px;">
            <span style="font-size:0.84rem;color:var(--text-muted);">Indicative Price (INR)</span>
            <strong style="font-family:var(--font-display);font-size:1.4rem;color:var(--brand-blue-light);">${formatINR(p.price)}</strong>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button class="btn-primary" id="modalAddCartBtn">Add to Flight Cart</button>
            <a class="btn-ghost" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener">Order via WhatsApp</a>
          </div>
        </div>
      </div>
    `);
    document.getElementById('modalAddCartBtn').addEventListener('click', () => {
      addToCart(p.id);
      closeModal();
    });
  }

  function addToCart(prodId) {
    const p = PRODUCTS.find((item) => item.id === prodId);
    if (!p) return;
    const existing = state.cart.find((c) => c.id === p.id);
    if (existing) existing.qty += 1;
    else state.cart.push({ id: p.id, name: p.name, sku: p.sku, price: p.price, qty: 1 });
    updateCartBadge();
    showToast(`${p.name} added to your Flight Cart.`);
  }

  function updateCartBadge() {
    const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cartCount').textContent = String(count);
  }

  function openCartModal() {
    const total = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const body =
      state.cart.length === 0
        ? `<p class="card-desc">Your flight cart is empty. Explore the 3D Hangar to add drones, FPV builds, or DIY kits.</p>`
        : `
          <div style="display:flex;flex-direction:column;gap:10px;margin:16px 0;">
            ${state.cart
              .map(
                (i) => `
              <div class="channel-item">
                <div>
                  <strong>${i.name}</strong>
                  <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--text-muted);">${i.sku} · Qty ${i.qty}</div>
                </div>
                <div style="display:flex;align-items:center;gap:10px;">
                  <strong>${formatINR(i.price * i.qty)}</strong>
                  <button class="btn-pill-sm" data-remove-cart="${i.id}">Remove</button>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-top:1px solid var(--border-hud);">
            <span>Estimated Total (incl. GST preview)</span>
            <strong style="font-family:var(--font-display);font-size:1.35rem;color:var(--brand-blue-light);">${formatINR(total)}</strong>
          </div>
          <p style="font-size:0.78rem;color:var(--text-muted);margin:0 0 14px;">
            Razorpay UPI / Cards / Netbanking checkout preview. Lithium battery shipments follow carrier air/surface compliance rules.
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button class="btn-primary" id="checkoutPreviewBtn">Request Razorpay Pay Link</button>
            <button class="btn-ghost" id="clearCartBtn">Clear Cart</button>
          </div>
        `;
    openModal(`
      <span class="section-tag">ULTINOX Checkout Manifest</span>
      <h2 class="section-title" style="font-size:1.5rem;">Flight Order Cart</h2>
      ${body}
    `);

    document.querySelectorAll('[data-remove-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cart = state.cart.filter((c) => c.id !== btn.dataset.removeCart);
        updateCartBadge();
        openCartModal();
      });
    });

    const clearBtn = document.getElementById('clearCartBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.cart = [];
        updateCartBadge();
        openCartModal();
      });
    }

    const payBtn = document.getElementById('checkoutPreviewBtn');
    if (payBtn) {
      payBtn.addEventListener('click', () => {
        const ref = `RZP-REQ-${Math.floor(1000 + Math.random() * 9000)}`;
        state.cart = [];
        updateCartBadge();
        closeModal();
        showToast(`Order manifest ${ref} queued! Our sales desk will issue your Razorpay payment link.`);
      });
    }
  }

  function openWorkshopModal(wsId) {
    const ws = WORKSHOPS.find((w) => w.id === wsId);
    if (!ws) return;
    openModal(`
      <span class="section-tag">${ws.batch}</span>
      <h2 class="section-title" style="font-size:1.5rem;margin-bottom:12px;">Reserve Workshop Seat</h2>
      <p class="card-desc" style="margin-bottom:16px;">${ws.title} — <strong>${formatINR(ws.fee)}</strong> (${ws.seatsLeft} seats remaining)</p>
      <form id="wsReserveForm" class="form-grid">
        <div class="field">
          <label for="wsName">Participant Full Name</label>
          <input id="wsName" required placeholder="e.g., Aarav Sharma" />
        </div>
        <div class="form-grid two">
          <div class="field">
            <label for="wsEmail">Email Address</label>
            <input id="wsEmail" type="email" required placeholder="you@domain.com" />
          </div>
          <div class="field">
            <label for="wsPhone">WhatsApp / Mobile (+91)</label>
            <input id="wsPhone" type="tel" required placeholder="+91 98XXXXXXXX" />
          </div>
        </div>
        <label class="consent-row">
          <input type="checkbox" required />
          <span>I agree to ULTINOX contacting me regarding batch schedules, safety prerequisites, and Razorpay fee confirmation (DPDP consent).</span>
        </label>
        <button type="submit" class="btn-primary" style="justify-content:center;">Confirm Seat Hold</button>
      </form>
    `);

    document.getElementById('wsReserveForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (ws.seatsLeft > 1) ws.seatsLeft -= 1;
      renderWorkshops();
      closeModal();
      showToast(`Seat reserved for ${ws.title}! Confirmation & syllabus sent.`);
    });
  }

  function openLightbox(startIdx = 0, autoStart = false) {
    clearInterval(state.lightboxAutoTimer);
    state.lightboxIdx = ((startIdx % ALL_GALLERY_ITEMS.length) + ALL_GALLERY_ITEMS.length) % ALL_GALLERY_ITEMS.length;
    let spinning = false;
    let zoomed = false;
    let autoPlay = autoStart;

    function renderHoloContent() {
      const idx = state.lightboxIdx;
      const item = ALL_GALLERY_ITEMS[idx];
      openModal(`
        <div class="holo-toolbar">
          <div>
            <span class="section-tag" style="margin-bottom:4px;">
              ASSET-${String(idx + 1).padStart(2, '0')} / ${ALL_GALLERY_ITEMS.length} · ${item.tag}
            </span>
            <h2 class="section-title" style="font-size:1.35rem;">${item.title}</h2>
          </div>
          <div class="holo-btn-group">
            <button type="button" class="btn-pill-sm" id="holoSpinBtn">${spinning ? 'Spin 3D: On' : 'Spin 3D: Off'}</button>
            <button type="button" class="btn-pill-sm" id="holoZoomBtn">${zoomed ? 'Zoom: 1.5x' : 'Zoom: 1x'}</button>
            <button type="button" class="btn-pill-sm" id="holoAutoBtn">${autoPlay ? 'Tour: Playing' : 'Tour: Paused'}</button>
            ${item.productId ? `<button type="button" class="btn-pill-sm" id="holoSpecJumpBtn" style="background:var(--brand-blue);color:#fff;">Specs &amp; Price →</button>` : ''}
          </div>
        </div>

        <div class="holo-stage ${spinning ? 'spinning' : ''}" id="holoStage" style="background:${item.dark ? '#060d18' : '#f5f8fd'};">
          <button type="button" class="holo-nav-btn prev" id="holoPrevBtn" aria-label="Previous image">←</button>
          <img
            id="holoStageImg"
            class="holo-stage-img"
            src="${item.src}"
            alt="${item.title}"
            style="transform:${zoomed ? 'scale(1.5)' : 'scale(1)'};"
          />
          <button type="button" class="holo-nav-btn next" id="holoNextBtn" aria-label="Next image">→</button>
        </div>

        <div class="holo-thumbs" id="holoThumbs">
          ${ALL_GALLERY_ITEMS.map(
            (g, gIdx) => `
            <button type="button" class="holo-thumb ${gIdx === idx ? 'active' : ''}" data-thumb-idx="${gIdx}" aria-label="View ${g.title}">
              <img src="${g.src}" alt="" loading="lazy">
            </button>
          `
          ).join('')}
        </div>
      `);

      const stage = document.getElementById('holoStage');
      const img = document.getElementById('holoStageImg');

      stage.addEventListener('pointermove', (e) => {
        if (spinning || state.ecoMode) return;
        const r = stage.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const sc = zoomed ? 1.5 : 1.03;
        img.style.transform = `scale(${sc}) rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 18).toFixed(2)}deg)`;
      });
      stage.addEventListener('pointerleave', () => {
        if (!spinning) img.style.transform = zoomed ? 'scale(1.5)' : 'scale(1)';
      });

      document.getElementById('holoPrevBtn').addEventListener('click', () => {
        state.lightboxIdx = (state.lightboxIdx - 1 + ALL_GALLERY_ITEMS.length) % ALL_GALLERY_ITEMS.length;
        renderHoloContent();
      });
      document.getElementById('holoNextBtn').addEventListener('click', () => {
        state.lightboxIdx = (state.lightboxIdx + 1) % ALL_GALLERY_ITEMS.length;
        renderHoloContent();
      });
      document.getElementById('holoSpinBtn').addEventListener('click', () => {
        spinning = !spinning;
        renderHoloContent();
      });
      document.getElementById('holoZoomBtn').addEventListener('click', () => {
        zoomed = !zoomed;
        renderHoloContent();
      });
      document.getElementById('holoAutoBtn').addEventListener('click', () => {
        autoPlay = !autoPlay;
        syncAutoTimer();
        document.getElementById('holoAutoBtn').textContent = autoPlay ? 'Tour: Playing' : 'Tour: Paused';
      });

      const specBtn = document.getElementById('holoSpecJumpBtn');
      if (specBtn && item.productId) {
        specBtn.addEventListener('click', () => openSpecModal(item.productId));
      }

      document.querySelectorAll('[data-thumb-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.lightboxIdx = Number(btn.dataset.thumbIdx);
          renderHoloContent();
        });
      });

      const activeThumb = document.querySelector('.holo-thumb.active');
      if (activeThumb) activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }

    function syncAutoTimer() {
      clearInterval(state.lightboxAutoTimer);
      if (autoPlay) {
        state.lightboxAutoTimer = setInterval(() => {
          state.lightboxIdx = (state.lightboxIdx + 1) % ALL_GALLERY_ITEMS.length;
          renderHoloContent();
        }, 3200);
      }
    }

    renderHoloContent();
    syncAutoTimer();
  }

  /* ========================================================================
     8. QUERIES & R&D INQUIRY DESK
     ======================================================================== */
  function initQueryForm() {
    const form = document.getElementById('queryForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const type = document.getElementById('qType').value;
      const name = document.getElementById('qName').value.trim();
      const ticket = `ULT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      form.reset();
      const statusBox = document.getElementById('queryConfirmation');
      statusBox.hidden = false;
      statusBox.innerHTML = `<strong>Ticket ${ticket} logged (${type})</strong> — Thank you, ${name}. Our ULTINOX engineering & sales desk will respond via email/WhatsApp shortly.`;
      showToast(`Enquiry ${ticket} submitted under ${type}.`);
    });
  }

  /* ========================================================================
     9. ELEMENTIC SPECTRUM, CURSOR AURA, MAGNETIC CTAs & KINETIC COUNTERS
     ======================================================================== */
  function initElementicExperience() {
    // Live Spectrum Switcher
    const themes = [
      { id: 'aurora', label: 'Aurora' },
      { id: 'solar', label: 'Solar' },
      { id: 'steel', label: 'Steel' }
    ];
    let themeIdx = 0;
    const themeBtn = document.getElementById('themeCycleBtn');
    const themeLabel = document.getElementById('themeCycleLabel');
    if (themeBtn && themeLabel) {
      themeBtn.addEventListener('click', () => {
        themeIdx = (themeIdx + 1) % themes.length;
        const next = themes[themeIdx];
        document.body.dataset.theme = next.id;
        themeLabel.textContent = next.label;
        if (state.ecoMode && window.__redrawHero3D) window.__redrawHero3D();
        showToast(`Elementic Palette: ${next.label} active.`);
      });
    }

    // Smooth Cursor Glow Aura
    const aura = document.getElementById('cursorAura');
    if (aura && window.matchMedia('(pointer: fine)').matches) {
      let ax = window.innerWidth * 0.5;
      let ay = window.innerHeight * 0.4;
      let tx = ax;
      let ty = ay;
      window.addEventListener(
        'pointermove',
        (e) => {
          tx = e.clientX;
          ty = e.clientY;
        },
        { passive: true }
      );
      function auraLoop() {
        if (!state.ecoMode) {
          ax += (tx - ax) * 0.14;
          ay += (ty - ay) * 0.14;
          aura.style.left = `${ax.toFixed(1)}px`;
          aura.style.top = `${ay.toFixed(1)}px`;
        }
        requestAnimationFrame(auraLoop);
      }
      auraLoop();
    }

    // Magnetic Pull on Primary & Ghost CTAs
    document.querySelectorAll('.btn-primary, .btn-ghost').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        if (state.ecoMode || window.innerWidth < 768) return;
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    // Animated Count-Up Hero Metrics
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count) || 0;
      const suffix = el.dataset.suffix || '';
      if (state.ecoMode || target <= 0) {
        el.textContent = `${target}${suffix}`;
        return;
      }
      const start = performance.now();
      const duration = 1150;
      function stepCount(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (p < 1) requestAnimationFrame(stepCount);
      }
      requestAnimationFrame(stepCount);
    });
  }

  /* ========================================================================
     10. OPENING 3-AIRCRAFT FLY-BY + PLAIN WINDOW INTRO SEQUENCE
     ======================================================================== */
  function initFlightIntro() {
    const overlay = document.getElementById('flightIntroOverlay');
    const skipBtn = document.getElementById('introSkipBtn');
    const replayBtn = document.getElementById('replayIntroBtn');
    if (!overlay) return;

    let timers = [];

    function clearTimers() {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    }

    function finishIntro() {
      clearTimers();
      overlay.classList.remove('playing', 'window-phase', 'reveal-inside', 'expand-full');
      overlay.classList.add('done');
    }

    function startIntro() {
      clearTimers();
      if (state.ecoMode) {
        finishIntro();
        return;
      }
      overlay.classList.remove('done', 'playing', 'window-phase', 'reveal-inside', 'expand-full');
      void overlay.offsetWidth; // restart CSS keyframe animations cleanly on replay
      overlay.classList.add('playing');

      timers.push(setTimeout(() => overlay.classList.add('window-phase'), 2450));
      timers.push(setTimeout(() => overlay.classList.add('reveal-inside'), 3100));
      timers.push(setTimeout(() => overlay.classList.add('expand-full'), 3700));
      timers.push(setTimeout(() => finishIntro(), 4500));
    }

    if (skipBtn) skipBtn.addEventListener('click', finishIntro);
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        document.getElementById('drawerCloseBtn')?.click();
        window.scrollTo({ top: 0, behavior: 'instant' });
        startIntro();
      });
    }

    startIntro();
  }

  /* ========================================================================
     BOOT
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initFlightIntro();
    initDrawer();
    initHero3D();
    initHeroHudStage();
    initCatalogueFilters();
    renderWorkshops();
    renderArchive();
    initScrollKineticGallery();
    initOrbitRing();
    initSpotlightPop();
    initElementicExperience();
    initQueryForm();

    document.addEventListener('keydown', (e) => {
      const isHoloOpen = document.getElementById('modalBackdrop').classList.contains('open') && document.getElementById('holoStage');
      if (!isHoloOpen) return;
      if (e.key === 'ArrowRight') document.getElementById('holoNextBtn')?.click();
      if (e.key === 'ArrowLeft') document.getElementById('holoPrevBtn')?.click();
    });

    document.getElementById('cartBtn').addEventListener('click', openCartModal);
    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    document.getElementById('modalBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') closeModal();
    });
  });
})();
