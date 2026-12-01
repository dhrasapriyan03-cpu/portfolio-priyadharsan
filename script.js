const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const sunIcon = document.getElementById("themeIconSun");
const moonIcon = document.getElementById("themeIconMoon");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navLinks = document.getElementById("navLinks");
const toast = document.getElementById("toast");

// Theme persistence
function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  localStorage.setItem("portfolio-theme", theme);
  if (theme === "light") {
    sunIcon.classList.remove("hidden");
    moonIcon.classList.add("hidden");
  } else {
    sunIcon.classList.add("hidden");
    moonIcon.classList.remove("hidden");
  }
}

const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
});

// Mobile menu
mobileMenuBtn.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  });
});

// Toast helper
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2800);
}

// Copy email
const copyEmailBtn = document.getElementById("copyEmailBtn");
copyEmailBtn.addEventListener("click", async () => {
  const email = copyEmailBtn.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    showToast(`Copied ${email} to clipboard!`);
  } catch {
    showToast(`Email: ${email}`);
  }
});

// Certificate category filter
const filterBtns = document.querySelectorAll(".filter-btn");
const certCards = document.querySelectorAll(".cert-card");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");

    const filter = btn.dataset.filter;
    certCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(" ");
      const visible = filter === "all" || categories.includes(filter);
      card.classList.toggle("hidden", !visible);
    });
  });
});

// Certificate details modal
const certModal = document.getElementById("certModal");
const modalTitle = document.getElementById("modalTitle");
const modalIssuer = document.getElementById("modalIssuer");
const modalDate = document.getElementById("modalDate");
const modalSummary = document.getElementById("modalSummary");
const modalVerifyLink = document.getElementById("modalVerifyLink");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalDoneBtn = document.getElementById("modalDoneBtn");

function closeModal() {
  certModal.classList.add("hidden");
}

document.querySelectorAll(".view-cert-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    modalTitle.textContent = btn.dataset.title || "";
    modalIssuer.textContent = btn.dataset.issuer || "";
    modalDate.textContent = `Issued: ${btn.dataset.date || ""}`;
    modalSummary.textContent = btn.dataset.summary || "";

    const verifyUrl = btn.dataset.verify;
    if (verifyUrl) {
      modalVerifyLink.href = verifyUrl;
      modalVerifyLink.classList.remove("hidden");
    } else {
      modalVerifyLink.classList.add("hidden");
    }

    certModal.classList.remove("hidden");
  });
});

closeModalBtn.addEventListener("click", closeModal);
modalDoneBtn.addEventListener("click", closeModal);
certModal.addEventListener("click", (e) => {
  if (e.target === certModal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !certModal.classList.contains("hidden")) {
    closeModal();
  }
});

// ======================================================
// Interactive 3D Movable Objects Background
// ======================================================
(function init3DBackground() {
  const canvas = document.getElementById("bg3d");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  // 3D Geometry Builders
  function createCube() {
    const v = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
    ];
    const faces = [
      [0, 1, 2, 3], [4, 5, 6, 7],
      [0, 1, 5, 4], [2, 3, 7, 6],
      [0, 3, 7, 4], [1, 2, 6, 5],
    ];
    return { v, faces };
  }

  function createOctahedron() {
    const v = [
      [0, -1.25, 0], [1.1, 0, 0], [0, 0, 1.1],
      [-1.1, 0, 0], [0, 0, -1.1], [0, 1.25, 0],
    ];
    const faces = [
      [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
      [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4],
    ];
    return { v, faces };
  }

  function createPyramid() {
    const v = [
      [0, -1.2, 0],
      [-1, 0.9, -1], [1, 0.9, -1], [1, 0.9, 1], [-1, 0.9, 1],
    ];
    const faces = [
      [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [1, 2, 3, 4],
    ];
    return { v, faces };
  }

  function createIcosahedron() {
    const t = (1 + Math.sqrt(5)) / 2;
    const raw = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ];
    const v = raw.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z) / 1.15;
      return [x / len, y / len, z / len];
    });
    const faces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ];
    return { v, faces };
  }

  function createPrismRing() {
    const segments = 12;
    const v = [];
    const faces = [];
    const outer = 1.2;
    const inner = 0.72;
    const depth = 0.22;
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      v.push([cos * outer, sin * outer, -depth]);
      v.push([cos * outer, sin * outer, depth]);
      v.push([cos * inner, sin * inner, depth]);
      v.push([cos * inner, sin * inner, -depth]);
    }
    for (let i = 0; i < segments; i++) {
      const n = (i + 1) % segments;
      const b0 = i * 4;
      const b1 = n * 4;
      faces.push([b0, b0 + 1, b1 + 1, b1]);
      faces.push([b0 + 1, b0 + 2, b1 + 2, b1 + 1]);
      faces.push([b0 + 2, b0 + 3, b1 + 3, b1 + 2]);
      faces.push([b0 + 3, b0, b1, b1 + 3]);
    }
    return { v, faces };
  }

  const shapes = [createIcosahedron, createCube, createOctahedron, createPrismRing, createPyramid];
  const palette = [
    { stroke: "16, 185, 129", fill: "16, 185, 129" },   // emerald
    { stroke: "56, 189, 248", fill: "56, 189, 248" },   // sky
    { stroke: "139, 92, 246", fill: "139, 92, 246" },   // violet
  ];

  // Create 11 movable 3D objects across screen space
  const objectCount = 11;
  const objects = Array.from({ length: objectCount }, (_, i) => {
    const geom = shapes[i % shapes.length]();
    const color = palette[i % palette.length];
    return {
      geom,
      color,
      x: (Math.random() - 0.5) * Math.max(window.innerWidth, 900) * 0.9,
      y: (Math.random() - 0.5) * Math.max(window.innerHeight, 700) * 0.9,
      z: -120 + Math.random() * 260,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      vz: (Math.random() - 0.5) * 0.2,
      rx: Math.random() * Math.PI * 2,
      ry: Math.random() * Math.PI * 2,
      rz: Math.random() * Math.PI * 2,
      vrx: (Math.random() - 0.5) * 0.009,
      vry: (Math.random() - 0.5) * 0.011,
      vrz: (Math.random() - 0.5) * 0.007,
      size: 28 + Math.random() * 28,
      screenX: 0,
      screenY: 0,
      screenRadius: 40,
    };
  });

  // Floating 3D depth particles
  const particles = Array.from({ length: 42 }, () => ({
    x: (Math.random() - 0.5) * 1400,
    y: (Math.random() - 0.5) * 900,
    z: -200 + Math.random() * 450,
    r: 1.2 + Math.random() * 2.2,
    vy: (Math.random() - 0.5) * 0.2,
    vx: (Math.random() - 0.5) * 0.2,
  }));

  // Interaction state
  let pointerX = width / 2;
  let pointerY = height / 2;
  let camTiltX = 0;
  let camTiltY = 0;
  let targetCamX = 0;
  let targetCamY = 0;
  let draggedObj = null;
  let draggingScene = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let lastScrollY = window.scrollY;

  function rotatePoint([x, y, z], rx, ry, rz) {
    // Rotate X
    let y1 = y * Math.cos(rx) - z * Math.sin(rx);
    let z1 = y * Math.sin(rx) + z * Math.cos(rx);
    // Rotate Y
    let x2 = x * Math.cos(ry) + z1 * Math.sin(ry);
    let z2 = -x * Math.sin(ry) + z1 * Math.cos(ry);
    // Rotate Z
    let x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz);
    let y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz);
    return [x3, y3, z2];
  }

  function isInteractiveTarget(target) {
    if (!target || !(target instanceof Element)) return false;
    return Boolean(target.closest("a, button, input, textarea, select, .card, .code-card, .modal-box, .navbar"));
  }

  window.addEventListener("pointermove", (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    targetCamY = ((pointerX / Math.max(width, 1)) - 0.5) * 0.35;
    targetCamX = ((pointerY / Math.max(height, 1)) - 0.5) * -0.35;

    if (draggedObj) {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      const perspectiveScale = (680 - draggedObj.z) / 680;
      draggedObj.x += dx * perspectiveScale;
      draggedObj.y += dy * perspectiveScale;
      draggedObj.vx = dx * 0.35;
      draggedObj.vy = dy * 0.35;
      draggedObj.vry = dx * 0.008;
      draggedObj.vrx = -dy * 0.008;
    } else if (draggingScene) {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      objects.forEach((obj) => {
        obj.x += dx * 0.45;
        obj.y += dy * 0.45;
        obj.ry += dx * 0.004;
        obj.rx -= dy * 0.004;
      });
    } else {
      // Gentle magnetic repulsion when hovering near objects
      objects.forEach((obj) => {
        const dist = Math.hypot(obj.screenX - pointerX, obj.screenY - pointerY);
        if (dist < obj.screenRadius * 2.2 && dist > 1) {
          const force = (1 - dist / (obj.screenRadius * 2.2)) * 0.45;
          obj.vx += ((obj.screenX - pointerX) / dist) * force;
          obj.vy += ((obj.screenY - pointerY) / dist) * force;
          obj.vry += force * 0.005;
        }
      });
    }

    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
  });

  window.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || isInteractiveTarget(e.target)) return;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    // Find closest 3D object under pointer
    let hit = null;
    let bestDist = Infinity;
    for (const obj of objects) {
      const dist = Math.hypot(obj.screenX - e.clientX, obj.screenY - e.clientY);
      if (dist <= obj.screenRadius * 1.4 && dist < bestDist) {
        bestDist = dist;
        hit = obj;
      }
    }

    if (hit) {
      draggedObj = hit;
    } else {
      draggingScene = true;
    }
  });

  window.addEventListener("pointerup", () => {
    draggedObj = null;
    draggingScene = false;
  });

  window.addEventListener("scroll", () => {
    const dy = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    objects.forEach((obj) => {
      obj.y -= dy * 0.14;
      obj.rx += dy * 0.0012;
    });
  }, { passive: true });

  function render() {
    ctx.clearRect(0, 0, width, height);
    const isLight = root.getAttribute("data-theme") === "light";
    const fov = 680;
    const cx = width / 2;
    const cy = height / 2;

    camTiltX += (targetCamX - camTiltX) * 0.06;
    camTiltY += (targetCamY - camTiltY) * 0.06;

    // Draw background depth particles
    for (const p of particles) {
      if (!prefersReducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
      }
      if (p.x > 750) p.x = -750;
      if (p.x < -750) p.x = 750;
      if (p.y > 500) p.y = -500;
      if (p.y < -500) p.y = 500;

      const [px, py, pz] = rotatePoint([p.x, p.y, p.z], camTiltX * 0.6, camTiltY * 0.6, 0);
      const scale = fov / (fov + pz + 240);
      if (scale <= 0) continue;
      const sx = cx + px * scale;
      const sy = cy + py * scale;
      ctx.beginPath();
      ctx.arc(sx, sy, p.r * scale, 0, Math.PI * 2);
      ctx.fillStyle = isLight ? "rgba(15, 23, 42, 0.14)" : "rgba(148, 163, 184, 0.25)";
      ctx.fill();
    }

    // Update and depth-sort 3D objects (back to front)
    const boundX = Math.max(width * 0.56, 520);
    const boundY = Math.max(height * 0.56, 380);

    for (const obj of objects) {
      if (obj !== draggedObj) {
        if (!prefersReducedMotion) {
          obj.x += obj.vx;
          obj.y += obj.vy;
          obj.z += obj.vz;
          obj.rx += obj.vrx;
          obj.ry += obj.vry;
          obj.rz += obj.vrz;
        }
        // Damping to gentle drift speed
        obj.vx *= 0.992;
        obj.vy *= 0.992;
        if (Math.abs(obj.vx) < 0.08) obj.vx += (Math.random() - 0.5) * 0.02;
        if (Math.abs(obj.vy) < 0.08) obj.vy += (Math.random() - 0.5) * 0.02;
        obj.vrx = Math.max(-0.025, Math.min(0.025, obj.vrx * 0.995));
        obj.vry = Math.max(-0.025, Math.min(0.025, obj.vry * 0.995));
      }

      // Soft wrap/bounce inside viewport bounds
      if (obj.x > boundX) { obj.x = boundX; obj.vx = -Math.abs(obj.vx); }
      if (obj.x < -boundX) { obj.x = -boundX; obj.vx = Math.abs(obj.vx); }
      if (obj.y > boundY) { obj.y = -boundY; }
      if (obj.y < -boundY) { obj.y = boundY; }
      if (obj.z > 160) { obj.z = 160; obj.vz = -Math.abs(obj.vz); }
      if (obj.z < -160) { obj.z = -160; obj.vz = Math.abs(obj.vz); }
    }

    const sortedObjects = [...objects].sort((a, b) => b.z - a.z);

    for (const obj of sortedObjects) {
      const [ox, oy, oz] = rotatePoint([obj.x, obj.y, obj.z], camTiltX, camTiltY, 0);
      const centerDepth = fov + oz + 260;
      if (centerDepth <= 60) continue;

      const objScale = fov / centerDepth;
      obj.screenX = cx + ox * objScale;
      obj.screenY = cy + oy * objScale;
      obj.screenRadius = obj.size * objScale * 1.25;

      // Transform vertices
      const transformed = obj.geom.v.map((vert) => {
        const [rx, ry, rz] = rotatePoint(
          [vert[0] * obj.size, vert[1] * obj.size, vert[2] * obj.size],
          obj.rx,
          obj.ry,
          obj.rz
        );
        const wx = ox + rx;
        const wy = oy + ry;
        const wz = oz + rz;
        const pScale = fov / Math.max(fov + wz + 260, 60);
        return {
          sx: cx + wx * pScale,
          sy: cy + wy * pScale,
          z: wz,
        };
      });

      // Depth-sort faces within object
      const facesSorted = obj.geom.faces
        .map((face) => {
          const avgZ = face.reduce((sum, idx) => sum + transformed[idx].z, 0) / face.length;
          return { face, avgZ };
        })
        .sort((a, b) => b.avgZ - a.avgZ);

      const fillAlpha = isLight ? 0.08 : 0.11;
      const strokeAlpha = isLight ? 0.28 : 0.34;
      const highlightAlpha = obj === draggedObj ? 0.65 : strokeAlpha;

      for (const { face } of facesSorted) {
        ctx.beginPath();
        face.forEach((idx, i) => {
          const pt = transformed[idx];
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        });
        ctx.closePath();
        ctx.fillStyle = `rgba(${obj.color.fill}, ${obj === draggedObj ? fillAlpha * 2 : fillAlpha})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${obj.color.stroke}, ${highlightAlpha})`;
        ctx.lineWidth = obj === draggedObj ? 1.6 : 1.1;
        ctx.stroke();
      }
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
