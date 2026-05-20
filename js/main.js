import { handleLightboxKey, revealObserver } from './gallery.js';

/* ── Year ── */
document.getElementById('year').textContent = new Date().getFullYear();

/* ── Nav scroll state ── */
const header = document.getElementById('site-header');
const heroSection = document.getElementById('hero');

const navObserver = new IntersectionObserver(
  ([entry]) => header.classList.toggle('site-header--scrolled', !entry.isIntersecting),
  { threshold: 0.05 }
);
navObserver.observe(heroSection);

/* ── Mobile nav toggle ── */
const toggle = document.querySelector('.nav__toggle');
const navLinks = document.getElementById('nav-links');

toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', String(!open));
  navLinks.classList.toggle('nav__links--open', !open);
  document.body.classList.toggle('no-scroll', !open);
});

navLinks.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('nav__links--open');
    document.body.classList.remove('no-scroll');
  });
});

/* ── Smooth scroll for anchor links ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ── Scroll-reveal for static elements (non-gallery) ── */
document.querySelectorAll('.reveal:not(.gallery-item)').forEach(el => {
  revealObserver.observe(el);
});

/* ── Hero reveals on load ── */
window.addEventListener('load', () => {
  document.querySelectorAll('.hero .reveal').forEach((el, i) => {
    setTimeout(() => el.classList.add('revealed'), 200 + i * 120);
  });
});

/* ── Contact form ── */
const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');

function validateField(input) {
  const errorEl = document.getElementById(input.id + '-error');
  if (!errorEl) return true;
  const group = input.closest('.form-group');

  if (!input.validity.valid) {
    const msg = input.validity.valueMissing
      ? 'This field is required.'
      : input.type === 'email'
        ? 'Please enter a valid email address.'
        : 'Please check this field.';
    errorEl.textContent = msg;
    group.classList.add('form-group--error');
    return false;
  }
  errorEl.textContent = '';
  group.classList.remove('form-group--error');
  return true;
}

form.querySelectorAll('.form-input').forEach(input => {
  input.addEventListener('blur', () => validateField(input));
  input.addEventListener('input', () => {
    if (input.closest('.form-group').classList.contains('form-group--error')) {
      validateField(input);
    }
  });
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  const inputs = [...form.querySelectorAll('.form-input')];
  const allValid = inputs.map(validateField).every(Boolean);
  if (!allValid) return;

  const btn = form.querySelector('.form-submit');
  btn.disabled = true;
  btn.textContent = 'Sending…';
  statusEl.textContent = '';
  statusEl.className = 'form-status';

  await new Promise(r => setTimeout(r, 1200));

  statusEl.textContent = 'Thank you! Your message has been sent.';
  statusEl.classList.add('form-status--success');
  form.reset();
  btn.disabled = false;
  btn.textContent = 'Send Message';
});

/* ── Global keyboard handler ── */
document.addEventListener('keydown', handleLightboxKey);
