const PHOTOS = [
  { id: 1,  seed: 'forest1',     category: 'landscape', caption: 'Morning Mist, Oregon Coast',        w: 800,  h: 1067 },
  { id: 2,  seed: 'citynight2',  category: 'urban',     caption: 'Portland Skyline at Dusk',          w: 1200, h: 800  },
  { id: 3,  seed: 'person11',    category: 'portrait',  caption: 'Untitled Portrait, Series I',        w: 800,  h: 1000 },
  { id: 4,  seed: 'mountains22', category: 'landscape', caption: 'First Light, Mount Hood',            w: 1200, h: 800  },
  { id: 5,  seed: 'archway5',    category: 'urban',     caption: 'Old Town Arches',                   w: 800,  h: 1067 },
  { id: 6,  seed: 'person22',    category: 'portrait',  caption: 'Golden Hour, Series III',            w: 800,  h: 1000 },
  { id: 7,  seed: 'coast7',      category: 'landscape', caption: 'Pacific Shoreline, Late October',   w: 1200, h: 800  },
  { id: 8,  seed: 'nightcity8',  category: 'urban',     caption: 'Reflections, Pearl District',       w: 1200, h: 800  },
  { id: 9,  seed: 'person33',    category: 'portrait',  caption: 'Silence, Series II',                w: 800,  h: 1000 },
  { id: 10, seed: 'valley10',    category: 'landscape', caption: 'Willamette Valley at Dusk',         w: 1200, h: 800  },
  { id: 11, seed: 'bridge11',    category: 'urban',     caption: 'Steel Bridge, Blue Hour',           w: 800,  h: 1067 },
  { id: 12, seed: 'person44',    category: 'portrait',  caption: 'Window Light, Series IV',           w: 800,  h: 1000 },
];

function buildSrc(photo) {
  return `https://picsum.photos/seed/${photo.seed}/${photo.w}/${photo.h}`;
}

let currentIndex = 0;
let currentItems = [];

export function handleLightboxKey(e) {
  const lb = document.getElementById('lightbox');
  if (lb.hasAttribute('hidden')) return;
  if (e.key === 'Escape')     closeLightbox();
  if (e.key === 'ArrowLeft')  navigate(-1);
  if (e.key === 'ArrowRight') navigate(1);
}

function openLightbox(index, items) {
  currentIndex = index;
  currentItems = items;
  const lb = document.getElementById('lightbox');
  setLightboxPhoto(index);
  lb.removeAttribute('hidden');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => lb.classList.add('lightbox--visible'));
  });
  document.body.style.overflow = 'hidden';
  lb.querySelector('.lightbox__close').focus();
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  lb.classList.remove('lightbox--visible');
  lb.addEventListener(
    'transitionend',
    () => {
      lb.setAttribute('hidden', '');
      document.body.style.overflow = '';
    },
    { once: true }
  );
}

function navigate(dir) {
  currentIndex = (currentIndex + dir + currentItems.length) % currentItems.length;
  setLightboxPhoto(currentIndex);
}

function setLightboxPhoto(index) {
  const photo = currentItems[index];
  const img = document.querySelector('.lightbox__img');
  img.classList.remove('loaded');
  img.alt = photo.caption;
  img.src = buildSrc(photo);
  img.onload = () => img.classList.add('loaded');
  document.querySelector('.lightbox__caption').textContent = photo.caption;
}

function renderGallery(filter = 'all') {
  const grid = document.getElementById('gallery-grid');
  const items = filter === 'all' ? PHOTOS : PHOTOS.filter(p => p.category === filter);

  grid.innerHTML = '';
  items.forEach((photo, index) => {
    const item = document.createElement('div');
    item.className = 'gallery-item reveal';
    item.setAttribute('role', 'listitem');
    item.setAttribute('tabindex', '0');
    item.dataset.index = index;
    item.dataset.category = photo.category;
    item.style.transitionDelay = `${index * 55}ms`;
    item.innerHTML = `<img
      src="${buildSrc(photo)}"
      alt="${photo.caption}"
      loading="lazy"
      width="${photo.w}"
      height="${photo.h}"
    />`;

    const open = () => openLightbox(index, items);
    item.addEventListener('click', open);
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
    grid.appendChild(item);
  });

  /* re-observe new items for scroll-reveal */
  document.querySelectorAll('.gallery-item.reveal').forEach(el => {
    revealObserver.observe(el);
  });
}

/* Shared observer exported so main.js can import if needed */
export const revealObserver = new IntersectionObserver(
  entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  }),
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
);

/* Filter buttons */
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.remove('filter-btn--active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('filter-btn--active');
    btn.setAttribute('aria-selected', 'true');
    renderGallery(btn.dataset.filter);
  });
});

/* Lightbox controls */
document.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
document.querySelector('.lightbox__prev').addEventListener('click', () => navigate(-1));
document.querySelector('.lightbox__next').addEventListener('click', () => navigate(1));

/* Close on backdrop click */
document.getElementById('lightbox').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeLightbox();
});

/* Init */
renderGallery();
