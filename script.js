(function () {

  /* ── CURSOR ─────────────────────────────────── */
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  let mx = 0, my = 0, rx = 0, ry = 0;
  const trails = [];
  const TRAIL_COUNT = 6;

  if (window.innerWidth > 600) {
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const t = document.createElement('div');
      t.className = 'cursor-trail';
      document.body.appendChild(t);
      trails.push({ el: t, x: 0, y: 0 });
    }

    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px'; dot.style.top = my + 'px';
    });

    const hoverEls = document.querySelectorAll('a, button, .product-card, .why-card, .slider-dot');
    hoverEls.forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hovered'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hovered'));
    });

    (function animCursor() {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      ring.style.left = rx + 'px'; ring.style.top = ry + 'px';

      for (let i = trails.length - 1; i >= 0; i--) {
        const t = trails[i];
        const prev = i === 0 ? { x: mx, y: my } : trails[i - 1];
        t.x += (prev.x - t.x) * 0.18;
        t.y += (prev.y - t.y) * 0.18;
        t.el.style.left = t.x + 'px';
        t.el.style.top = t.y + 'px';
        t.el.style.opacity = (1 - i / TRAIL_COUNT) * 0.5;
      }
      requestAnimationFrame(animCursor);
    })();
  }

  /* ── HAMBURGER ──────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });
  document.querySelectorAll('.mob-link, .mob-cta').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });

  /* ── HERO SLIDER ────────────────────────────── */
  const slides = document.querySelectorAll('.slide');
  const navContainer = document.getElementById('sliderNav');
  const counterEl = document.getElementById('slideCurrentNum');
  const TOTAL = slides.length;
  let current = 0;
  let timer = null;

  const dots = [];
  for (let i = 0; i < TOTAL; i++) {
    const d = document.createElement('button');
    d.className = 'slider-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    d.innerHTML = '<div class="fill"></div>';
    d.addEventListener('click', () => goTo(i));
    navContainer.appendChild(d);
    dots.push(d);
  }

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (idx + TOTAL) % TOTAL;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
    counterEl.textContent = String(current + 1).padStart(2, '0');
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 7000);
  }

  timer = setInterval(() => goTo(current + 1), 7000);

  /* Touch swipe on hero */
  let touchStartX = 0;
  document.querySelector('.hero').addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  document.querySelector('.hero').addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ── MARQUEE BUILD ──────────────────────────── */
  const items = [
    'Living Room Sets', 'Bedroom Suites', 'Marble Tables', 'Custom Orders',
    'Velvet Sofas', 'King Beds', 'Wardrobes', 'TV Stands', 'Chaise Lounges',
    '48hr Delivery', 'Quality Guaranteed', 'Nairobi & Kenya'
  ];
  const track = document.getElementById('marqueeTrack');
  const doubled = [...items, ...items];
  doubled.forEach(txt => {
    const span = document.createElement('span');
    span.className = 'marquee-item';
    span.innerHTML = `<span class="dot"></span>${txt}`;
    track.appendChild(span);
  });

  /* ── FILTER TABS ────────────────────────────── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        if (filter === 'all' || card.dataset.cat === filter) {
          card.style.display = '';
          setTimeout(() => { card.style.opacity = '1'; card.style.transform = ''; }, 10);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => { card.style.display = 'none'; }, 300);
        }
      });
    });
  });

  /* ── SCROLL REVEAL ──────────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ── NAV SCROLL SHADOW ──────────────────────── */
  const mainNav = document.getElementById('mainNav');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      mainNav.style.boxShadow = '0 4px 24px rgba(0,0,0,0.25)';
    } else {
      mainNav.style.boxShadow = 'none';
    }
  }, { passive: true });

  /* ── TESTIMONIALS DRAG SCROLL ───────────────── */
  const track2 = document.getElementById('testimonialsTrack');
  let isDown = false, startX, scrollLeft;
  track2.addEventListener('mousedown', e => {
    isDown = true; track2.style.cursor = 'grabbing';
    startX = e.pageX - track2.offsetLeft;
    scrollLeft = track2.scrollLeft;
  });
  track2.addEventListener('mouseleave', () => { isDown = false; track2.style.cursor = ''; });
  track2.addEventListener('mouseup', () => { isDown = false; track2.style.cursor = ''; });
  track2.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track2.offsetLeft;
    track2.scrollLeft = scrollLeft - (x - startX) * 1.5;
  });

})();