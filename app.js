/* ═══════════════════════════════════════════════════════════════════════════
   STAR WARS PORTFOLIO · app.js  (v3)
   ─────────────────────────────────────────────────────────────────────────
   Cambios respecto a v2:
   ✦ Idioma ES / EN con switch flotante (dataesp.json / data.json)
   ✦ Timeline como carrusel horizontal de tarjetas
   ✦ Orden corregido: "Present" / "Actualidad" cuenta como lo más reciente
   ═══════════════════════════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────────────────────────────────
   UTILIDAD: parseDateToNum
   Convierte una cadena de fecha en un número comparable.
   Soporta: "Ago 2020", "Ene 2025 – Jul 2025", "2026", "Mar 2023", etc.
   ───────────────────────────────────────────────────────────────────────── */
const MONTH_MAP = {
  // Spanish
  ene:1, feb:2, mar:3, abr:4, may:5, jun:6,
  jul:7, ago:8, sep:9, oct:10, nov:11, dic:12,
  // English
  jan:1, apr:4, aug:8, dec:12,
};

function parseDateToNum(dateStr) {
  if (!dateStr) return 0;
  // Si hay un rango ("Ene 2025 – Jul 2025") toma solo la primera fecha
  const part = dateStr.split('–')[0].trim().toLowerCase();

  // Proyectos en curso: van por delante de cualquier fecha
  if (/^(present|presente|actualidad|actual|current)$/.test(part)) {
    return Number.MAX_SAFE_INTEGER;
  }

  let year  = 2000; // fallback si no se pudo parsear
  let month = 1;

  part.split(/\s+/).forEach(t => {
    const y = parseInt(t, 10);
    if (!isNaN(y)) year = y < 100 ? 2000 + y : y; // "22" → 2022
    else if (MONTH_MAP[t]) month = MONTH_MAP[t];
  });

  return new Date(year, month - 1, 1).getTime();
}


/* ─────────────────────────────────────────────────────────────────────────────
   1. STARFIELD — canvas animado de fondo
   ───────────────────────────────────────────────────────────────────────── */
const StarField = (() => {
  const canvas = document.getElementById('starfield');
  const ctx    = canvas.getContext('2d');

  let stars = [], width = 0, height = 0;

  function resize() {
    width  = canvas.width  = window.innerWidth;
    height = canvas.height = window.innerHeight;
    buildStars();
  }

  function buildStars() {
    const count = Math.floor((width * height) / 3500);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,  y: Math.random() * height,
      r: Math.random() * 1.5 + 0.3,
      speed:   Math.random() * 0.18 + 0.02,
      opacity: Math.random() * 0.7 + 0.2,
      twinkle: Math.random() * Math.PI * 2,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    stars.forEach(s => {
      s.twinkle += 0.012;
      const alpha = s.opacity * (0.6 + 0.4 * Math.sin(s.twinkle));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(180, 220, 255, ${alpha})`;
      ctx.fill();
      s.y += s.speed;
      if (s.y > height + 2) { s.y = -2; s.x = Math.random() * width; }
    });
    requestAnimationFrame(draw);
  }

  function init() {
    resize();
    window.addEventListener('resize', resize);
    draw();
  }

  return { init };
})();


/* ─────────────────────────────────────────────────────────────────────────────
   2. IDIOMA Y DATOS
   El contenido sale de data.json (EN) o dataesp.json (ES).
   Los textos fijos de la interfaz viven en STRINGS.
   ───────────────────────────────────────────────────────────────────────── */
const STRINGS = {
  en: {
    navHome: 'Home', navExperience: 'Experience', navProjects: 'Projects', navContact: 'Contact',
    openMenu: 'Open menu', viewLinkedin: 'View LinkedIn', working: 'CURRENTLY WORKING WITH',
    consultant: 'Consultant', viewProjects: 'View Projects', contact: 'Contact',
    loading: 'Loading data from the imperial database…',
    timelineTitle: 'Mission Log', timelineSub: 'Timeline · Experience & Education',
    projectsTitle: 'Operations Base', projectsSub: 'Projects · Select a target',
    contactTitle: 'Communication Channel', contactSub: 'Send a transmission to the pilot',
    openEmail: 'Open email client', email: 'Email', force: 'May the Force of Code be with you.',
    all: 'All categories', category: 'Category', sort: 'Sort by', oldest: 'Oldest first', newest: 'Newest first',
    previous: 'Previous', next: 'Next', learnMore: 'Learn more →', moreInfo: 'More info',
    close: 'Close', processing: 'Processing data…', image: 'image', photoOf: 'Photo of',
    sendEmail: 'Send an email to', language: 'Language',
    error: '⚠ The data could not be loaded. Check that data.json and dataesp.json are in the project root.',
    categories: {},
  },
  es: {
    navHome: 'Inicio', navExperience: 'Experiencia', navProjects: 'Proyectos', navContact: 'Contacto',
    openMenu: 'Abrir menú', viewLinkedin: 'Ver LinkedIn', working: 'ACTUALMENTE TRABAJO CON',
    consultant: 'Consultor', viewProjects: 'Ver proyectos', contact: 'Contacto',
    loading: 'Cargando datos desde la base imperial…',
    timelineTitle: 'Bitácora de Misión', timelineSub: 'Línea de tiempo · Experiencia y Educación',
    projectsTitle: 'Base de Operaciones', projectsSub: 'Proyectos · Selecciona un objetivo',
    contactTitle: 'Canal de Comunicación', contactSub: 'Envía una transmisión al piloto',
    openEmail: 'Abrir correo', email: 'Correo', force: 'Que la Fuerza del Código te acompañe.',
    all: 'Todas las categorías', category: 'Categoría', sort: 'Ordenar por', oldest: 'Más antiguos primero', newest: 'Más recientes primero',
    previous: 'Anterior', next: 'Siguiente', learnMore: 'Ver más →', moreInfo: 'Más información',
    close: 'Cerrar', processing: 'Procesando datos…', image: 'imagen', photoOf: 'Foto de',
    sendEmail: 'Enviar correo a', language: 'Idioma',
    error: '⚠ No se pudieron cargar los datos. Verifica que data.json y dataesp.json estén en la raíz del proyecto.',
    categories: {
      'AI': 'IA', 'Backend Architecture': 'Arquitectura Backend', 'Computer Vision': 'Visión Artificial',
      'Consulting': 'Consultoría', 'Data Simulation': 'Simulación de Datos',
      'Embedded Systems': 'Sistemas Embebidos', 'Game Dev': 'Videojuegos', 'MOBILE': 'Móvil',
      'Management': 'Gestión', 'POO': 'POO', 'Robotics': 'Robótica',
    },
  },
};

const I18n = (() => {
  const KEY = 'portfolio-lang';
  let lang = 'en';

  // 1) lo que eligió el visitante  2) idioma del navegador  3) inglés
  function detect() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'es' || saved === 'en') return saved;
    } catch (_) { /* almacenamiento bloqueado */ }
    return (navigator.language || '').toLowerCase().startsWith('es') ? 'es' : 'en';
  }

  function set(value, remember) {
    lang = value;
    if (remember) {
      try { localStorage.setItem(KEY, value); } catch (_) { /* no pasa nada */ }
    }
    document.documentElement.lang = value;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-label]').forEach(el => {
      el.setAttribute('aria-label', t(el.dataset.i18nLabel));
    });
    document.querySelectorAll('.lang-btn').forEach(b => {
      const active = b.dataset.lang === value;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active);
    });
  }

  const t        = key => STRINGS[lang][key] ?? key;
  const category = c   => STRINGS[lang].categories[c] ?? c;

  return { detect, set, t, category, get lang() { return lang; } };
})();

const Data = (() => {
  const FILES = { en: './data.json', es: './dataesp.json' };
  const cache = {};

  async function load(lang) {
    if (!cache[lang]) {
      const res = await fetch(FILES[lang]);
      if (!res.ok) throw new Error(`No se pudo cargar ${FILES[lang]} (${res.status})`);
      cache[lang] = await res.json();
    }
    return cache[lang];
  }
  return { load };
})();


/* ─────────────────────────────────────────────────────────────────────────────
   NOMBRE: versión corta en celular (cámbiala aquí o con "shortName" en el JSON)
   ───────────────────────────────────────────────────────────────────────── */
const SHORT_NAME  = 'Alex Báez';
const mobileQuery = window.matchMedia('(max-width: 680px)');
let profile = null; // datos del idioma visible

function renderName() {
  if (!profile) return;
  const name = mobileQuery.matches ? (profile.shortName || SHORT_NAME) : profile.name;
  const introName = document.getElementById('introName');
  introName.textContent  = name;
  introName.dataset.text = name; // lo usa el efecto glitch
  document.getElementById('nav-name').textContent = name;
}
mobileQuery.addEventListener('change', renderName);


/* ─────────────────────────────────────────────────────────────────────────────
   3. NAVBAR — burger toggle
   ───────────────────────────────────────────────────────────────────────── */
const Navbar = (() => {
  const navbar   = document.getElementById('navbar');
  const burger   = document.getElementById('navBurger');
  const navLinks = navbar.querySelector('.nav-links');

  function init() {
    burger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    });
    navLinks.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => navLinks.classList.remove('open'))
    );
  }

  return { init };
})();


/* ─────────────────────────────────────────────────────────────────────────────
   4. INTRO — foto, nombre, bio, LinkedIn
   ───────────────────────────────────────────────────────────────────────── */
const Intro = (() => {
  function render(data) {
    const photo = document.getElementById('profilePhoto');
    if (data.photo) { photo.src = data.photo; photo.alt = `${I18n.t('photoOf')} ${data.name}`; }

    const liOverlay = document.getElementById('linkedinOverlay');
    if (data.linkedinUrl) liOverlay.href = data.linkedinUrl;

    document.getElementById('introBio').textContent = data.intro || '';
  }
  return { render };
})();


/* ─────────────────────────────────────────────────────────────────────────────
   CONTROLES COMPARTIDOS: <select> y carrusel
   ───────────────────────────────────────────────────────────────────────── */

/** <select> con etiqueta. options = [[valor, claveDeTexto], …] */
function createSelect({ id, labelKey, icon, options = [], value, onChange }) {
  const field = document.createElement('div');
  field.className = 'field';
  field.innerHTML = `
    <label class="field-label" for="${id}">
      <i class="${icon}" aria-hidden="true"></i> <span data-i18n="${labelKey}"></span>
    </label>
    <div class="select-wrap"><select id="${id}" class="select"></select></div>
  `;
  const select = field.querySelector('select');
  options.forEach(([val, key]) => {
    const opt = new Option('', val);
    opt.dataset.i18n = key;
    select.add(opt);
  });
  if (value) select.value = value;
  select.addEventListener('change', () => onChange(select.value));
  return { field, select };
}

const sortSelect = (id, value, onChange) => createSelect({
  id, value, onChange, labelKey: 'sort', icon: 'ri-sort-desc',
  options: [['desc', 'newest'], ['asc', 'oldest']],
});

/** Botones, contador y barra de progreso para una pista con scroll horizontal */
function createCarousel(track, controls) {
  const btnPrev  = controls.querySelector('[data-move="-1"]');
  const btnNext  = controls.querySelector('[data-move="1"]');
  const counter  = controls.querySelector('.tl-counter');
  const progress = controls.querySelector('.tl-progress-bar');

  /** Distancia entre el inicio de una tarjeta y el de la siguiente */
  function step() {
    const [a, b] = track.children;
    return (b && b.offsetLeft - a.offsetLeft) || track.clientWidth || 1;
  }

  function update() {
    const total = track.children.length;
    const max   = track.scrollWidth - track.clientWidth;
    const atEnd = track.scrollLeft >= max - 2;
    const shown = Math.max(1, Math.floor((track.clientWidth + 16) / step()));
    const first = Math.round(track.scrollLeft / step());
    const last  = atEnd ? total : Math.min(total, first + shown);
    const from  = atEnd ? Math.max(1, total - shown + 1) : first + 1;

    counter.textContent = from >= last ? `${last} / ${total}` : `${from}–${last} / ${total}`;
    progress.style.width = `${total ? (last / total) * 100 : 0}%`;
    btnPrev.disabled = track.scrollLeft <= 2;
    btnNext.disabled = atEnd;
  }

  const move     = dir => track.scrollBy({ left: dir * step(), behavior: 'smooth' });
  const position = ()  => Math.round(track.scrollLeft / step());
  function goTo(index) {
    track.scrollTo({ left: index * step(), behavior: 'instant' });
    update();
  }

  btnPrev.addEventListener('click', () => move(-1));
  btnNext.addEventListener('click', () => move(1));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  track.addEventListener('keydown', e => {
    if (e.target !== track) return;
    if (e.key === 'ArrowLeft')  { e.preventDefault(); move(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
  });

  return { position, goTo };
}


/* ─────────────────────────────────────────────────────────────────────────────
   5. TIMELINE — carrusel horizontal de tarjetas
   Se desliza con el dedo (scroll-snap), con los botones o con las flechas.
   ───────────────────────────────────────────────────────────────────────── */
const Timeline = (() => {
  const track    = document.getElementById('timelineTrack');
  let carousel = null;
  let rawItems = [];
  let sortDir  = 'asc';

  function sortItems(items, dir) {
    const asc = [...items].sort((a, b) => parseDateToNum(a.date) - parseDateToNum(b.date));
    // Invertir (en vez de reordenar) también voltea los eventos del mismo mes
    return dir === 'asc' ? asc : asc.reverse();
  }

  function createCard(item) {
    const card = document.createElement('article');
    card.className = 'tl-card';

    const date  = Object.assign(document.createElement('p'),  { className: 'tl-date',  textContent: item.date });
    const title = Object.assign(document.createElement('h3'), { className: 'tl-title', textContent: item.title });
    const desc  = Object.assign(document.createElement('p'),  { className: 'tl-desc',  textContent: item.description || '' });
    card.append(date, title, desc);

    // "#" es un marcador de posición: no se muestra el botón
    if (item.link && item.link !== '#') {
      card.append(Object.assign(document.createElement('a'), {
        className: 'btn-ghost btn-sm tl-link', textContent: I18n.t('learnMore'),
        href: item.link, target: '_blank', rel: 'noopener',
      }));
    }
    return card;
  }

  /** Redibuja las tarjetas; keepPosition conserva el lugar al cambiar de idioma */
  function draw(keepPosition) {
    const position = keepPosition && track.children.length ? carousel.position() : 0;
    track.replaceChildren(...sortItems(rawItems, sortDir).map(createCard));
    carousel.goTo(position);
  }

  function render(items) {
    rawItems = items;
    draw(true);
  }

  function init() {
    const toolbar = document.getElementById('timelineToolbar');
    toolbar.append(sortSelect('timelineSort', sortDir, dir => { sortDir = dir; draw(false); }).field);
    carousel = createCarousel(track, document.getElementById('timelineControls'));
  }

  return { init, render };
})();


/* ─────────────────────────────────────────────────────────────────────────────
   6. PROJECTS — tarjetas con filtro + ordenamiento ASC/DESC
   ─────────────────────────────────────────────────────────────────────────
   NUEVO: barra de ordenamiento. Usa el índice original del JSON (_idx)
   como referencia cronológica (el array va de más antiguo a más reciente
   según el orden en que el autor los añadió al JSON).
   ───────────────────────────────────────────────────────────────────────── */
const Projects = (() => {
  const grid      = document.getElementById('projectsGrid');

  let categorySelect = null;
  let carousel       = null;

  let allProjects   = [];
  let currentFilter = 'all';
  let sortDir       = 'desc'; // proyectos: por defecto más reciente primero

  // ── Categorías ────────────────────────────────────────────────────────────
  function gatherCategories(projects) {
    const cats = new Set();
    projects.forEach(p => p.category.forEach(c => cats.add(c)));
    return [...cats].sort();
  }

  // ── Filtro (las opciones se reconstruyen al cambiar de idioma) ───────────
  function buildFilters(categories) {
    const options = ['all', ...categories].map(cat =>
      new Option(cat === 'all' ? I18n.t('all') : I18n.category(cat), cat)
    );
    categorySelect.replaceChildren(...options);
    categorySelect.value = currentFilter;
  }

  // ── Orden: fecha de fin y, en empate, fecha de inicio ─────────────────────
  function sortProjects(projects, dir) {
    const asc = [...projects].sort((a, b) =>
      parseDateToNum(a.endDate)   - parseDateToNum(b.endDate) ||
      parseDateToNum(a.startDate) - parseDateToNum(b.startDate)
    );
    return dir === 'asc' ? asc : asc.reverse();
  }

  // ── Render ────────────────────────────────────────────────────────────────
  function renderGrid(position = 0) {
    const sorted = sortProjects(allProjects, sortDir);

    // Filtra por categoría
    const visible = currentFilter === 'all'
      ? sorted
      : sorted.filter(p => p.category.includes(currentFilter));

    grid.innerHTML = '';
    visible.forEach(p => grid.appendChild(createCard(p)));
    carousel.goTo(position);
  }

  // ── Tarjeta ───────────────────────────────────────────────────────────────
  function createCard(project) {
    const card = document.createElement('article');
    card.className          = 'project-card';
    card.dataset.id         = project.id;
    card.dataset.categories = project.category.join(',');

    const badges = project.category
      .map(c => `<span class="cat-badge">${I18n.category(c)}</span>`)
      .join('');

    card.innerHTML = `
      <img src="${project.thumb}" alt="${project.title.replace(/"/g, '&quot;')}" loading="lazy" />
      <div class="project-card-overlay">
        <div class="project-cat-badges">${badges}</div>
        <h3 class="project-title">${project.title}</h3>
        <p class="project-short">${project.shortDesc}</p>
        <button class="project-more-btn"
                data-id="${project.id}"
                aria-label="${I18n.t('moreInfo')}: ${project.title.replace(/"/g, '&quot;')}">
          ${I18n.t('moreInfo')}
        </button>
      </div>
    `;

    return card;
  }

  // ── Render por idioma / Init (una sola vez) ──────────────────────────────
  function render(projects) {
    const position = grid.children.length ? carousel.position() : 0;
    allProjects = projects;
    buildFilters(gatherCategories(projects));
    renderGrid(position);
  }

  function init() {
    const category = createSelect({
      id: 'projectCategory', labelKey: 'category', icon: 'ri-filter-3-line',
      onChange: value => { currentFilter = value; renderGrid(); },
    });
    categorySelect = category.select;

    document.getElementById('projectsToolbar').append(
      category.field,
      sortSelect('projectSort', sortDir, dir => { sortDir = dir; renderGrid(); }).field
    );
    carousel = createCarousel(grid, document.getElementById('projectsControls'));

    // Delegación de eventos → "Más información"
    grid.addEventListener('click', e => {
      const btn = e.target.closest('.project-more-btn');
      if (!btn) return;
      const project = allProjects.find(p => p.id === btn.dataset.id);
      if (project) ProjectDetail.open(project);
    });
  }

  return { init, render };
})();


/* ─────────────────────────────────────────────────────────────────────────────
   7. PROJECT DETAIL — modal holográfico (sin cambios de lógica)
   ───────────────────────────────────────────────────────────────────────── */
const ProjectDetail = (() => {
  const overlay  = document.getElementById('projectDetailOverlay');
  const panel    = document.getElementById('projectDetailPanel');
  const closeBtn = document.getElementById('pdClose');
  const pdRole   = document.getElementById('pdRole');
  const pdTitle  = document.getElementById('pdTitle');
  const pdMedia  = document.getElementById('pdMedia');
  const pdDesc   = document.getElementById('pdDesc');
  const pdTech   = document.getElementById('pdTech');

  let isOpen = false, currentId = null;

  function buildMedia(p) {
    // ── YouTube ──────────────────────────────────────────────────────────────
    if (p.mediaType === 'youtube') {
      return `<iframe
        src="https://www.youtube.com/embed/${p.mediaSrc}?rel=0&modestbranding=1"
        title="${p.title.replace(/"/g, '&quot;')}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen></iframe>`;
    }

    // ── Arreglo de imágenes → carrusel ───────────────────────────────────────
    if (Array.isArray(p.mediaSrc) && p.mediaSrc.length > 1) {
      const carouselId = `carousel-${p.id}`;

      const indicators = p.mediaSrc.map((_, i) => `
        <button
          type="button"
          class="sw-carousel-indicator ${i === 0 ? 'active' : ''}"
          data-idx="${i}"
          aria-label="Slide ${i + 1}">
        </button>`).join('');

      const slides = p.mediaSrc.map((src, i) => `
        <div class="sw-carousel-item ${i === 0 ? 'active' : ''}">
          <img src="${src}" alt="${p.title.replace(/"/g, '&quot;')} — ${I18n.t('image')} ${i + 1}" loading="lazy" />
        </div>`).join('');

      return `
        <div class="sw-carousel" id="${carouselId}" data-active="0">
          <div class="sw-carousel-track">${slides}</div>
          <button class="sw-carousel-ctrl sw-carousel-prev" aria-label="${I18n.t('previous')}">&#8249;</button>
          <button class="sw-carousel-ctrl sw-carousel-next" aria-label="${I18n.t('next')}">&#8250;</button>
          <div class="sw-carousel-indicators">${indicators}</div>
        </div>`;
    }

    // ── Imagen única (string o array de 1 elemento) ──────────────────────────
    const src = Array.isArray(p.mediaSrc) ? p.mediaSrc[0] : p.mediaSrc;
    return `<img src="${src}" alt="${p.title.replace(/"/g, '&quot;')}" loading="lazy" />`;
  }

  /** Inicializa el carrusel Star Wars inyectado en el panel */
  function initCarousel(container) {
    const carousel    = container.querySelector('.sw-carousel');
    if (!carousel) return;

    const trackEl     = carousel.querySelector('.sw-carousel-track');
    const items       = carousel.querySelectorAll('.sw-carousel-item');
    const indicators  = carousel.querySelectorAll('.sw-carousel-indicator');
    const btnPrev     = carousel.querySelector('.sw-carousel-prev');
    const btnNext     = carousel.querySelector('.sw-carousel-next');
    let current       = 0;

    function goTo(idx) {
      items[current].classList.remove('active');
      indicators[current].classList.remove('active');
      current = (idx + items.length) % items.length;
      items[current].classList.add('active');
      indicators[current].classList.add('active');
    }

    btnPrev.addEventListener('click', () => goTo(current - 1));
    btnNext.addEventListener('click', () => goTo(current + 1));
    indicators.forEach(ind =>
      ind.addEventListener('click', () => goTo(+ind.dataset.idx))
    );
  }

  function buildTech(arr) {
    return arr.map(t => `<span class="tech-badge">${t}</span>`).join('');
  }

  function inject(p, cb) {
    pdRole.textContent  = p.role;
    pdTitle.textContent = p.title;
    pdMedia.innerHTML   = buildMedia(p);
    pdDesc.textContent  = p.fullDesc;
    pdTech.innerHTML    = buildTech(p.tech);
    // Si se generó un carrusel, inicializa su lógica de navegación
    initCarousel(pdMedia);
    if (cb) cb();
  }

  function showSpinner() {
    pdMedia.innerHTML = `<div class="pd-processing"><div class="spinner"></div><span>${I18n.t('processing')}</span></div>`;
    pdRole.textContent = pdTitle.textContent = '…';
    pdDesc.textContent = ''; pdTech.innerHTML = '';
  }

  function open(p) {
    if (isOpen && currentId === p.id) return;
    currentId = p.id;

    if (!isOpen) {
      overlay.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      isOpen = true;
      inject(p, () => panel.classList.add('fade-in'));
      panel.addEventListener('animationend', () => panel.classList.remove('fade-in'), { once: true });
    } else {
      showSpinner();
      setTimeout(() => {
        inject(p, () => {
          panel.classList.add('fade-in');
          panel.addEventListener('animationend', () => panel.classList.remove('fade-in'), { once: true });
        });
      }, 600);
    }
  }

  function close() {
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
    isOpen = false; currentId = null;
    pdMedia.innerHTML = '';
  }

  function init() {
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) close(); });
  }

  return { init, open };
})();


/* ─────────────────────────────────────────────────────────────────────────────
   8. CONTACT
   ───────────────────────────────────────────────────────────────────────── */
const Contact = (() => {
  const envelope = document.getElementById('envelopeBtn');
  let email = '';

  function init() {
    envelope.addEventListener('click', () => {
      if (email) window.location.href = `mailto:${email}`;
    });
  }

  function render(data) {
    email = data.email || '';
    if (email) envelope.title = `${I18n.t('sendEmail')} ${email}`;
    if (data.whatsappUrl) document.getElementById('waLink').href = data.whatsappUrl;
  }
  return { init, render };
})();


/* ─────────────────────────────────────────────────────────────────────────────
   9. FOOTER
   ───────────────────────────────────────────────────────────────────────── */
const Footer = (() => {
  function render(name) {
    document.getElementById('footerYear').textContent = new Date().getFullYear();
    document.getElementById('footerName').textContent = name || 'Portfolio';
  }
  return { render };
})();


/* ─────────────────────────────────────────────────────────────────────────────
   BOOTSTRAP
   ───────────────────────────────────────────────────────────────────────── */
let requestedLang = null;

async function showLanguage(lang, remember = false) {
  requestedLang = lang;
  try {
    const data = await Data.load(lang);
    if (lang !== requestedLang) return; // el usuario ya pidió otro idioma

    I18n.set(lang, remember);
    profile = data;
    renderName();
    Intro.render(data);
    Timeline.render(data.timeline || []);
    Projects.render(data.projects || []);
    Contact.render(data);
    Footer.render(data.name);
  } catch (err) {
    console.error('[Portfolio] Error al cargar los datos:', err);
    const bio = document.getElementById('introBio');
    if (bio) bio.textContent = STRINGS[lang].error;
  }
}

(() => {
  StarField.init();
  ProjectDetail.init();
  Navbar.init();
  Timeline.init();
  Projects.init();
  Contact.init();

  document.getElementById('langSwitch').addEventListener('click', e => {
    const btn = e.target.closest('.lang-btn');
    if (btn && btn.dataset.lang !== I18n.lang) showLanguage(btn.dataset.lang, true);
  });

  const lang = I18n.detect();
  I18n.set(lang, false);
  showLanguage(lang);
})();