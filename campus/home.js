// Add public https links once an article or a submission form is ready.
const links = {
  posts: [],
  collection: []
};
for (const [id, items] of Object.entries(links)) {
  const ready = items.filter(item => item.title && /^https:\/\//.test(item.url));
  if (!ready.length) continue;
  const container = document.getElementById(id);
  container.replaceChildren();
  for (const item of ready) {
    const a = document.createElement('a');
    a.className = 'text-link';
    a.href = item.url;
    a.textContent = item.title + ' ↗';
    a.rel = 'noopener noreferrer';
    a.target = '_blank';
    container.append(a);
  }
}

// Hero slideshow
const slides = [...document.querySelectorAll('.gallery img')];
let current = 0;
function change(step) {
  current = (current + step + slides.length) % slides.length;
  slides.forEach((img, i) => {
    img.classList.toggle('active', i === current);
    img.setAttribute('aria-hidden', String(i !== current));
  });
  document.querySelector('#num').textContent = String(current + 1).padStart(2, '0');
  document.querySelector('.rule i').style.width = (current + 1) / slides.length * 100 + '%';
  document.querySelector('#caption').textContent = slides[current].dataset.title;
}
document.querySelectorAll('.switch button').forEach((btn, i) => {
  btn.onclick = () => change(i ? 1 : -1);
});

// Mobile menu
const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '收起菜单' : '展开菜单');
  nav.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && !nav.contains(e.target)) toggleMenu(false);
});

// Hero touch swipe
let heroStart;
const hero = document.querySelector('.hero');
hero.addEventListener('touchstart', e => {
  heroStart = e.touches.length === 1 ? e.touches[0] : null;
}, { passive: true });
hero.addEventListener('touchend', e => {
  if (!heroStart) return;
  const x = e.changedTouches[0].clientX - heroStart.clientX;
  const y = e.changedTouches[0].clientY - heroStart.clientY;
  if (Math.abs(x) > 60 && Math.abs(x) > 2 * Math.abs(y)) change(x < 0 ? 1 : -1);
  heroStart = null;
}, { passive: true });

// Before / After Comparison Slider (#process)
const compareStage = document.getElementById('compare-stage');
const compareHandle = document.getElementById('compare-handle');
const compareClay = document.getElementById('compare-clay');
const compareReal = document.getElementById('compare-real');
const compareNote = document.getElementById('compare-note');
const compareTabs = [...document.querySelectorAll('.compare-tab')];
let splitPct = 50;

function setSplit(pct) {
  splitPct = Math.max(0, Math.min(100, pct));
  compareStage.style.setProperty('--split', splitPct.toFixed(2) + '%');
  compareHandle.setAttribute('aria-valuenow', String(Math.round(splitPct)));
  compareStage.classList.toggle('hide-left-badge', splitPct < 14);
  compareStage.classList.toggle('hide-right-badge', splitPct > 86);
}

function updateFromClientX(clientX) {
  const rect = compareStage.getBoundingClientRect();
  if (!rect.width) return;
  setSplit(((clientX - rect.left) / rect.width) * 100);
}

let dragging = false;
compareStage.addEventListener('pointerdown', e => {
  if (e.button !== 0 && e.pointerType === 'mouse') return;
  dragging = true;
  compareStage.classList.add('dragging');
  compareStage.setPointerCapture(e.pointerId);
  updateFromClientX(e.clientX);
});
compareStage.addEventListener('pointermove', e => {
  if (!dragging) return;
  updateFromClientX(e.clientX);
});
function stopDrag(e) {
  if (!dragging) return;
  dragging = false;
  compareStage.classList.remove('dragging');
  if (compareStage.hasPointerCapture(e.pointerId)) {
    compareStage.releasePointerCapture(e.pointerId);
  }
}
compareStage.addEventListener('pointerup', stopDrag);
compareStage.addEventListener('pointercancel', stopDrag);

compareHandle.addEventListener('keydown', e => {
  const step = e.shiftKey ? 10 : 2;
  if (e.key === 'ArrowLeft') { e.preventDefault(); setSplit(splitPct - step); }
  else if (e.key === 'ArrowRight') { e.preventDefault(); setSplit(splitPct + step); }
  else if (e.key === 'Home') { e.preventDefault(); setSplit(0); }
  else if (e.key === 'End') { e.preventDefault(); setSplit(100); }
});

compareTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    compareTabs.forEach(t => {
      const active = t === tab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    compareClay.src = tab.dataset.clay;
    compareClay.alt = tab.dataset.altClay;
    compareReal.src = tab.dataset.real;
    compareReal.alt = tab.dataset.altReal;
    compareNote.textContent = tab.dataset.note;
  });
});

// Gallery Lightbox (#gallery)
const cards = [...document.querySelectorAll('.gallery-card')];
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbTitle = document.getElementById('lb-title');
const lbDesc = document.getElementById('lb-desc');
const lbIndex = document.getElementById('lb-index');
const lbClose = document.getElementById('lb-close');
const lbPrev = document.getElementById('lb-prev');
const lbNext = document.getElementById('lb-next');
let lbCurrent = 0;
let lastTrigger = null;

function renderLightbox(idx) {
  lbCurrent = (idx + cards.length) % cards.length;
  const card = cards[lbCurrent];
  lbImg.src = card.dataset.src;
  lbImg.alt = card.querySelector('img').alt;
  lbTitle.textContent = card.dataset.title;
  lbDesc.textContent = card.dataset.desc;
  lbIndex.textContent = `${String(lbCurrent + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
}

function openLightbox(idx, trigger) {
  lastTrigger = trigger || cards[idx];
  renderLightbox(idx);
  lightbox.hidden = false;
  document.body.classList.add('modal-open');
  lbClose.focus();
}

function closeLightbox() {
  if (lightbox.hidden) return;
  lightbox.hidden = true;
  document.body.classList.remove('modal-open');
  if (lastTrigger) lastTrigger.focus();
}

cards.forEach((card, i) => {
  card.addEventListener('click', () => openLightbox(i, card));
});
lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => renderLightbox(lbCurrent - 1));
lbNext.addEventListener('click', () => renderLightbox(lbCurrent + 1));
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

let lbStart;
lightbox.addEventListener('touchstart', e => {
  lbStart = e.touches.length === 1 ? e.touches[0] : null;
}, { passive: true });
lightbox.addEventListener('touchend', e => {
  if (!lbStart) return;
  const x = e.changedTouches[0].clientX - lbStart.clientX;
  const y = e.changedTouches[0].clientY - lbStart.clientY;
  if (Math.abs(x) > 50 && Math.abs(x) > 1.8 * Math.abs(y)) renderLightbox(lbCurrent + (x < 0 ? 1 : -1));
  lbStart = null;
}, { passive: true });

// Global keyboard shortcuts (scoped cleanly)
document.addEventListener('keydown', e => {
  if (!lightbox.hidden) {
    if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); renderLightbox(lbCurrent - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); renderLightbox(lbCurrent + 1); }
    return;
  }
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
    return;
  }
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !compareStage.contains(document.activeElement)) {
    change(e.key === 'ArrowLeft' ? -1 : 1);
  }
});
