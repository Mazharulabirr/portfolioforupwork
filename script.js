/* =========================================================
   ATLAS REID — interactions
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Loader (with counter) ---------- */
  const loader = document.getElementById('loader');
  const loaderCount = document.getElementById('loaderCount');
  const loaderDuration = 1600;
  const loaderStart = performance.now();

  const tickLoader = (now) => {
    const t = Math.min((now - loaderStart) / loaderDuration, 1);
    const val = Math.floor(t * 100);
    if (loaderCount) loaderCount.textContent = String(val).padStart(3, '0');
    if (t < 1) requestAnimationFrame(tickLoader);
    else setTimeout(() => loader.classList.add('done'), 250);
  };
  requestAnimationFrame(tickLoader);
  // Failsafe
  setTimeout(() => loader.classList.add('done'), 2800);

  /* ---------- Custom cursor ---------- */
  const cursor = document.getElementById('cursor');
  const cursorLabel = document.getElementById('cursorLabel');
  let mx = 0, my = 0, cx = 0, cy = 0;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
  });

  const follow = () => {
    cx += (mx - cx) * 0.22;
    cy += (my - cy) * 0.22;
    cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(follow);
  };
  follow();

  // Cursor hover targets
  const hoverables = document.querySelectorAll('a, button, .work-item, .film-card, .p-cell');
  hoverables.forEach(el => {
    const label = el.dataset.cursorLabel || (el.classList.contains('work-item') ? 'View' :
                                            el.classList.contains('film-card') ? 'Watch' :
                                            el.classList.contains('p-cell') ? 'View' : '');
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('hover');
      if (label && cursorLabel) cursorLabel.textContent = label;
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('hover');
      if (cursorLabel) cursorLabel.textContent = '';
    });
  });

  /* ---------- Sticky nav scroll state ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 80) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav toggle ---------- */
  const toggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav-links');
  toggle?.addEventListener('click', () => {
    toggle.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      toggle?.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* ---------- Live LA time ---------- */
  const timeEl = document.getElementById('navTime');
  const updateTime = () => {
    if (!timeEl) return;
    try {
      const now = new Date();
      const opts = { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Los_Angeles' };
      const t = new Intl.DateTimeFormat('en-US', opts).format(now);
      timeEl.textContent = `LA · ${t}`;
    } catch (e) {
      // ignore
    }
  };
  updateTime();
  setInterval(updateTime, 30000);

  /* ---------- Work list — image preview follows cursor ---------- */
  const workItems = document.querySelectorAll('.work-item');
  const preview = document.getElementById('workPreview');
  const previewImg = document.getElementById('previewImg');
  let activeImg = null;

  workItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      const src = item.dataset.img;
      if (src && src !== activeImg) {
        previewImg.src = src;
        activeImg = src;
      }
      preview.classList.add('show');
    });
    item.addEventListener('mouseleave', () => {
      preview.classList.remove('show');
    });
  });

  document.addEventListener('mousemove', (e) => {
    if (preview.classList.contains('show')) {
      preview.style.left = `${e.clientX}px`;
      preview.style.top = `${e.clientY}px`;
    }
  });

  /* ---------- Smooth scroll for anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href.length > 1) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          const offset = 60;
          window.scrollTo({
            top: target.getBoundingClientRect().top + window.scrollY - offset,
            behavior: 'smooth'
          });
        }
      }
    });
  });

  /* ---------- Newsletter UX ---------- */
  document.querySelectorAll('.footer-newsletter').forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      if (input.value) {
        input.value = '';
        const orig = input.placeholder;
        input.placeholder = 'Thank you — talk soon.';
        setTimeout(() => input.placeholder = orig, 3500);
      }
    });
  });

  /* ---------- Photography drag slider ---------- */
  const slider = document.getElementById('photoSlider');
  const track = document.getElementById('psTrack');
  const slides = track ? Array.from(track.querySelectorAll('.ps-slide')) : [];
  const pcCurrent = document.getElementById('pcCurrent');
  const pcTotal = document.getElementById('pcTotal');
  const pcTitle = document.getElementById('pcTitle');
  const pcProgress = document.getElementById('pcProgress');
  const pcPrev = document.getElementById('pcPrev');
  const pcNext = document.getElementById('pcNext');

  if (slider && slides.length) {
    pcTotal.textContent = String(slides.length).padStart(2, '0');

    // Track active slide based on which is closest to viewport center
    const updateActive = () => {
      const sliderRect = slider.getBoundingClientRect();
      const centerX = sliderRect.left + sliderRect.width / 2;
      let bestIdx = 0;
      let bestDist = Infinity;
      slides.forEach((slide, i) => {
        const r = slide.getBoundingClientRect();
        const slideCenter = r.left + r.width / 2;
        const dist = Math.abs(slideCenter - centerX);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      const active = slides[bestIdx];
      pcCurrent.textContent = String(bestIdx + 1).padStart(2, '0');
      pcTitle.textContent = active.dataset.title || '';

      // progress bar
      const max = slider.scrollWidth - slider.clientWidth;
      const pct = max > 0 ? (slider.scrollLeft / max) * 100 : 0;
      pcProgress.style.width = `${pct}%`;

      // disabled state
      pcPrev.disabled = bestIdx === 0;
      pcNext.disabled = bestIdx === slides.length - 1;
    };

    slider.addEventListener('scroll', updateActive, { passive: true });
    setTimeout(updateActive, 50);

    // Prev/Next — scroll to neighbor slide centers
    const scrollToIdx = (idx) => {
      idx = Math.max(0, Math.min(slides.length - 1, idx));
      const slide = slides[idx];
      const sliderRect = slider.getBoundingClientRect();
      const slideRect = slide.getBoundingClientRect();
      const offset = (slideRect.left + slideRect.width / 2) - (sliderRect.left + sliderRect.width / 2);
      slider.scrollTo({ left: slider.scrollLeft + offset, behavior: 'smooth' });
    };
    pcPrev.addEventListener('click', () => {
      const idx = parseInt(pcCurrent.textContent, 10) - 1;
      scrollToIdx(idx - 1);
    });
    pcNext.addEventListener('click', () => {
      const idx = parseInt(pcCurrent.textContent, 10) - 1;
      scrollToIdx(idx + 1);
    });

    // Mouse drag-to-scroll on desktop
    let isDown = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    slider.addEventListener('mousedown', (e) => {
      isDown = true;
      moved = false;
      startX = e.pageX;
      startScroll = slider.scrollLeft;
      slider.classList.add('dragging');
    });
    window.addEventListener('mouseup', () => {
      if (isDown) {
        isDown = false;
        slider.classList.remove('dragging');
      }
    });
    window.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const dx = e.pageX - startX;
      if (Math.abs(dx) > 4) moved = true;
      slider.scrollLeft = startScroll - dx;
    });
    // Prevent click after drag
    slider.addEventListener('click', (e) => {
      if (moved) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    // Mouse wheel — vertical wheel scrolls horizontally
    slider.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        slider.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    // Keyboard
    document.addEventListener('keydown', (e) => {
      const rect = slider.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (!inView) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); pcNext.click(); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); pcPrev.click(); }
    });
  }

  /* ---------- Hero timecode (24fps) ---------- */
  const tc = document.getElementById('timecode');
  if (tc) {
    let frames = 0;
    const pad = (n) => String(n).padStart(2, '0');
    setInterval(() => {
      frames++;
      const f = frames % 24;
      const s = Math.floor(frames / 24) % 60;
      const m = Math.floor(frames / (24 * 60)) % 60;
      const h = Math.floor(frames / (24 * 3600));
      tc.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
    }, 1000 / 24);
  }

  /* ---------- Hero video — graceful fallback to poster image ---------- */
  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo) {
    const hideVideo = () => { heroVideo.style.display = 'none'; };
    heroVideo.addEventListener('error', hideVideo);
    // If video stalls and never starts playing within 4s, fall back to image
    setTimeout(() => {
      if (heroVideo.readyState < 2) hideVideo();
    }, 4000);
  }

  /* ---------- Play button — open in same tab as placeholder ---------- */
  document.querySelector('.play-btn')?.addEventListener('click', () => {
    // Replace with real reel URL when client provides it
    alert('Reel placeholder — replace with actual Vimeo/MP4 embed.');
  });

});
