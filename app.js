const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function initHeroScene() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 8.5);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const group = new THREE.Group();
    scene.add(group);

    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.28, 2),
      new THREE.MeshPhysicalMaterial({
        color: 0x467fce,
        transparent: true,
        opacity: 0.9,
        metalness: 0.45,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.18,
        emissive: 0x1d4d8a,
        emissiveIntensity: 0.35
      })
    );
    group.add(core);

    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.42, 1),
      new THREE.MeshBasicMaterial({ color: 0xa7ddf1, wireframe: true, transparent: true, opacity: 0.38 })
    );
    group.add(wire);

    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x7ea6ff, transparent: true, opacity: 0.25 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.007, 8, 180), ringMaterial);
    ring1.rotation.x = 1.15;
    ring1.rotation.y = 0.42;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.24, 0.006, 8, 180), ringMaterial.clone());
    ring2.material.opacity = 0.16;
    ring2.rotation.x = 0.35;
    ring2.rotation.y = 1.05;
    group.add(ring1, ring2);

    const nodePositions = [
      [1.8, 0.55, 0.1], [-1.6, 0.8, -0.2], [0.25, -1.75, 0.2],
      [-0.65, 1.75, 0.45], [1.38, -1.05, -0.55], [-1.6, -0.85, 0.3],
      [0.05, 0.05, 1.95], [0.08, 0.12, -1.9]
    ];
    const nodeGeometry = new THREE.SphereGeometry(0.065, 16, 16);
    const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xb8effa });
    nodePositions.forEach(([x, y, z]) => {
      const n = new THREE.Mesh(nodeGeometry, nodeMaterial);
      n.position.set(x, y, z);
      group.add(n);
    });

    const particlePositions = [];
    for (let i = 0; i < 560; i++) {
      const r = 2.8 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      particlePositions.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(
      particleGeometry,
      new THREE.PointsMaterial({ color: 0x93c4ec, size: 0.018, transparent: true, opacity: 0.68 })
    );
    scene.add(particles);

    scene.add(new THREE.AmbientLight(0x9ec5f4, 1.8));
    const lightA = new THREE.PointLight(0x80dff8, 38, 20);
    lightA.position.set(3.6, 2.8, 4);
    scene.add(lightA);
    const lightB = new THREE.PointLight(0x537fff, 22, 18);
    lightB.position.set(-3.1, -2.2, 2.2);
    scene.add(lightB);

    let pointerX = 0;
    let pointerY = 0;
    canvas.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.5;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.4;
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(rect.width, 1);
      const height = Math.max(rect.height, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        group.rotation.y += 0.0016;
        group.rotation.x += 0.00055;
        group.rotation.y += (pointerX - group.rotation.y * 0.05) * 0.005;
        group.rotation.x += (pointerY - group.rotation.x * 0.05) * 0.005;
        ring1.rotation.z = Math.sin(t * 0.22) * 0.08;
        ring2.rotation.z = -t * 0.03;
        particles.rotation.y = t * 0.02;
      }
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };
    animate();
  } catch (error) {
    console.warn('3D scene failed to load, but the page remains usable.', error);
    canvas.style.display = 'none';
  }
}
initHeroScene();

const daxMeasures = {
  gmv: {
    description: 'Calculates cumulative GMV up to the maximum date in the selected period.',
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
    description: 'Measures the operating surplus or burn by comparing gross INKLOP revenue against total operating expenses.',
    code: `Net Burn / Superávit Operativo =
[Ingreso Bruto Inklop] - [Total Gastos Operativos USD]`
  },
  like: {
    description: 'Returns the like rate as likes divided by total views, with zero as the safe fallback.',
    code: `Like Rate % =
DIVIDE([Likes Totales], [Vistas Totales], 0)`
  },
  eri: {
    description: 'Waterfall logic used to populate the ERI structure by mapping the selected row to the corresponding financial measure.',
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
    "(-) Gastos Ventas & Prospección", -1 * [Gastos de Venta y Prospección USD],
    "(-) Gastos Tecnología & IA", -1 * [Gastos Tecnología USD],
    "(-) Impuesto a la Renta (29.5%)", -1 * _Impuesto_Real,
    BLANK()
)`
  },
  ebitda: {
    description: 'Management EBITDA definition used in the project notes: gross INKLOP revenue less total operating expenses.',
    code: `EBITDA USD =
[Ingreso Bruto Inklop] - [Total Gastos Operativos USD]`
  }
};

const codeDisplay = document.getElementById('code-display');
const codeDescription = document.getElementById('code-description');
function showCode(key) {
  if (!daxMeasures[key] || !codeDisplay) return;
  codeDisplay.textContent = daxMeasures[key].code;
  codeDescription.textContent = daxMeasures[key].description;
  document.querySelectorAll('.code-tab').forEach(tab => {
    const active = tab.dataset.code === key;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
}
document.querySelectorAll('.code-tab').forEach(tab => tab.addEventListener('click', () => showCode(tab.dataset.code)));
showCode('gmv');

document.getElementById('copy-code')?.addEventListener('click', async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(codeDisplay.textContent);
    button.textContent = 'COPIED ✓';
    setTimeout(() => button.textContent = 'COPY CODE ↗', 1400);
  } catch {
    button.textContent = 'SELECT CODE';
  }
});

const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuToggle?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open') ?? false;
  menuToggle.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

const reveals = document.querySelectorAll('.reveal');
if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray('.reveal').forEach(el => {
    gsap.fromTo(el, { autoAlpha: 0, y: 24 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.85,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    });
  });
} else if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => observer.observe(el));
} else {
  reveals.forEach(el => el.classList.add('is-visible'));
}

const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightboxImage');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxClose = document.getElementById('lightboxClose');
document.querySelectorAll('.dashboard-shot img, .model-shot img').forEach(img => {
  img.addEventListener('click', () => {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = img.src;
    lightboxCaption.textContent = img.closest('figure')?.querySelector('figcaption')?.textContent || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  });
});
function closeLightbox() {
  lightbox?.classList.remove('open');
  lightbox?.setAttribute('aria-hidden', 'true');
}
lightboxClose?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeLightbox();
});
