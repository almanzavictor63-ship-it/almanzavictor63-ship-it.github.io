import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// --- 3D hero: abstract data core with orbiting nodes ---
const canvas = document.querySelector("#hero-canvas");
if (canvas) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const group = new THREE.Group();
  scene.add(group);

  const coreGeometry = new THREE.IcosahedronGeometry(1.18, 2);
  const coreMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x3d7fbe, metalness: 0.58, roughness: 0.22,
    transparent: true, opacity: 0.88, wireframe: false,
    clearcoat: 0.9, clearcoatRoughness: 0.18
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  group.add(core);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.28, 1),
    new THREE.MeshBasicMaterial({ color: 0x9bd8ef, wireframe: true, transparent: true, opacity: 0.25 })
  );
  group.add(wire);

  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x6fb6e7, transparent: true, opacity: 0.32 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.006, 8, 160), ringMaterial);
  ring1.rotation.x = 1.1; ring1.rotation.y = 0.45; group.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.004, 8, 160), ringMaterial.clone());
  ring2.material.opacity = 0.2; ring2.rotation.x = 0.35; ring2.rotation.y = 1.05; group.add(ring2);

  const nodePositions = [
    [1.65, .55, .15], [-1.55, .72, -.2], [.45, -1.65, .1],
    [-.6, 1.7, .45], [1.3, -1.1, -.6], [-1.6, -.75, .5],
    [.15, .1, 1.85], [.1, .2, -1.8]
  ];
  const nodeGeometry = new THREE.SphereGeometry(0.055, 16, 16);
  const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0x9be5ed });
  nodePositions.forEach((position) => {
    const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
    node.position.set(...position);
    group.add(node);
  });

  const points = [];
  for (let i = 0; i < 450; i++) {
    const r = 2.6 + Math.random() * 1.2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    points.push(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0x8bbde8, size: 0.018, transparent: true, opacity: 0.6 }));
  scene.add(particles);

  const ambient = new THREE.AmbientLight(0x9abce5, 1.8);
  scene.add(ambient);
  const keyLight = new THREE.PointLight(0x70c9ed, 45, 20);
  keyLight.position.set(3, 3, 4); scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x4e83e4, 28, 20);
  fillLight.position.set(-3, -2, 2); scene.add(fillLight);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);

  let pointerX = 0, pointerY = 0;
  if (!prefersReducedMotion) {
    canvas.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.45;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.35;
    });
  }
  const clock = new THREE.Clock();
  const animate = () => {
    const t = clock.getElapsedTime();
    if (!prefersReducedMotion) {
      group.rotation.y += 0.0018;
      group.rotation.x += 0.0007;
      group.rotation.y += (pointerX - group.rotation.y * 0.03) * 0.006;
      group.rotation.x += (pointerY - group.rotation.x * 0.03) * 0.006;
      particles.rotation.y = t * 0.018;
      ring1.rotation.z = Math.sin(t * 0.18) * 0.08;
      ring2.rotation.z = -t * 0.035;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };
  animate();
}

// --- Chart.js dashboard charts ---
if (window.Chart) {
  Chart.defaults.font.family = "'Manrope', sans-serif";
  Chart.defaults.color = "#8290a2";
  Chart.defaults.plugins.legend.display = false;
  Chart.defaults.plugins.tooltip.backgroundColor = "#10213a";
  Chart.defaults.plugins.tooltip.padding = 11;
  Chart.defaults.plugins.tooltip.titleFont = { family: "'DM Mono', monospace", size: 9 };
  Chart.defaults.plugins.tooltip.bodyFont = { family: "'Manrope', sans-serif", size: 10 };

  const revenueCanvas = document.getElementById("revenueChart");
  if (revenueCanvas) {
    new Chart(revenueCanvas, {
      type: "bar",
      data: {
        labels: ["Aug 2026", "Sep 2026", "Oct 2026", "Nov 2026"],
        datasets: [
          { label: "GMV", data: [1200, 1900, 8300, 1750], backgroundColor: "#3f91eb", borderRadius: 3, barPercentage: .55 },
          { label: "Gross INKLOP revenue", data: [300, 500, 2200, 500], backgroundColor: "#172f53", borderRadius: 3, barPercentage: .55 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: { tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label}: $${ctx.raw.toLocaleString()}` } } },
        scales: {
          x: { grid: { display: false }, border: { display: false }, ticks: { font: { size: 9 } } },
          y: { beginAtZero: true, grid: { color: "#edf1f5" }, border: { display: false }, ticks: { font: { size: 8 }, callback: (v) => `$${(v/1000).toFixed(v >= 1000 ? 1 : 0)}${v >= 1000 ? "k" : ""}` } }
        }
      }
    });
  }
  const creatorCanvas = document.getElementById("creatorChart");
  if (creatorCanvas) {
    new Chart(creatorCanvas, {
      type: "doughnut",
      data: {
        labels: ["Foodie", "Lifestyle", "Diffusion", "Health", "Finance", "Entrepreneurship", "Technology", "Other"],
        datasets: [{ data: [196, 87, 64, 56, 42, 41, 39, 116], backgroundColor: ["#3f91eb", "#e18a55", "#273e91", "#368d91", "#b84eaa", "#8e4b91", "#d3b23e", "#b9c4d2"], borderWidth: 2, borderColor: "#fff", hoverOffset: 6 }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: "67%",
        plugins: { tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${ctx.raw} creators` } } }
      }
    });
  }
}

// --- DAX code tabs ---
const dax = {
  gmv: {
    description: "Calculates cumulative GMV up to the maximum date in the current date selection.",
    code: `GMV Acumulado =
CALCULATE(
    [GMV],
    FILTER(
        ALLSELECTED(Dim_Date),
        Dim_Date[Date] <= MAX(Dim_Date[Date])
    )
)`
  },
  burn: {
    description: "Formula supplied for the operating net burn / surplus indicator. Confirm the sign convention and cost measure definition in the PBIX before external publication.",
    code: `Net Burn / Superávit Operativo =
[Ingreso Bruto Inklop] - [Total Gastos Operativos USD]`
  },
  like: {
    description: "Calculates likes as a proportion of total views, returning zero when the denominator is zero.",
    code: `Like Rate % =
DIVIDE([Likes Totales], [Vistas Totales], 0)`
  },
  eri: {
    description: "Waterfall logic shared for the ERI structure: GMV less creator payouts, Stripe fees and operating expense categories, followed by the modeled income-tax line.",
    code: `Monto ERI Waterfall =
VAR _EBITDA_Real =
    [GMV]
    - [Pagos Netos a Creadores]
    - [Fees Stripe]
    - [Gastos de Venta y Prospección USD]
    - [Gastos Tecnología USD]

VAR _Impuesto_Real = _EBITDA_Real * 0.295

RETURN
SWITCH(
    SELECTEDVALUE('Dim_Estructura_ERI'[Concepto_ERI]),
    "GMV (Ventas Brutas)", [GMV],
    "(-) Costo Creadores", -1 * [Pagos Netos a Creadores],
    "(-) Stripe Fees", -1 * [Fees Stripe],
    "(-) Gastos Ventas & Prospección",
        -1 * [Gastos de Venta y Prospección USD],
    "(-) Gastos Tecnología & IA",
        -1 * [Gastos Tecnología USD],
    "(-) Impuesto a la Renta (29.5%)", -1 * _Impuesto_Real,
    BLANK()
)`
  },
  ebitda: {
    description: "The EBITDA expression supplied in the project notes. It uses gross INKLOP revenue less total operating expenses; validate that this is the intended management definition before presenting it as accounting EBITDA.",
    code: `EBITDA USD =
[Ingreso Bruto Inklop] - [Total Gastos Operativos USD]`
  }
};
const codeDisplay = document.getElementById("code-display");
const codeDescription = document.getElementById("code-description");
function showCode(key) {
  if (!dax[key] || !codeDisplay) return;
  codeDisplay.textContent = dax[key].code;
  codeDescription.textContent = dax[key].description;
  document.querySelectorAll(".code-tab").forEach((tab) => {
    const active = tab.dataset.code === key;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}
document.querySelectorAll(".code-tab").forEach((tab) => tab.addEventListener("click", () => showCode(tab.dataset.code)));
showCode("gmv");
document.getElementById("copy-code")?.addEventListener("click", async (event) => {
  try {
    await navigator.clipboard.writeText(codeDisplay.textContent);
    event.currentTarget.textContent = "COPIED ✓";
    setTimeout(() => event.currentTarget.textContent = "COPY CODE ↗", 1500);
  } catch {
    event.currentTarget.textContent = "SELECT CODE";
  }
});

// --- Mobile navigation ---
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuToggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
}));

// --- Reveal animations: GSAP where available, CSS fallback otherwise ---
document.documentElement.classList.add("js-ready");
if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray(".reveal").forEach((element) => {
    gsap.fromTo(element, { y: 24, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, duration: .8, ease: "power2.out",
      scrollTrigger: { trigger: element, start: "top 88%", once: true }
    });
  });
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}
