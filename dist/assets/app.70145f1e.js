document.addEventListener('DOMContentLoaded', () => {
  // 0. Mobile Navigation Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      mobileMenuBtn.textContent = isOpen ? '✕' : '☰';
    });
  }

  // 1. Scroll Progress Bar & Back To Top (Throttled with rAF + passive)
  const progressBar = document.getElementById('progressBar');
  const backToTop = document.getElementById('backToTop');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        const winScroll = window.scrollY || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (height > 0 && progressBar) {
          progressBar.style.width = ((winScroll / height) * 100) + '%';
        }
        if (backToTop) {
          if (winScroll > 400) backToTop.classList.add('show');
          else backToTop.classList.remove('show');
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // 2. Intersection Observer Scroll Reveal
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 40px 0px' });
    revealElements.forEach(el => observer.observe(el));
  }

  // 3. Persistent Saved Favorites (localStorage)
  const FAV_KEY = 'viralmia_favorites';
  const getFavs = () => {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; }
  };
  const saveFavs = (arr) => {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(arr)); } catch {}
  };
  const updateSavedCountUI = () => {
    const badge = document.getElementById('savedCountBadge');
    if (badge) badge.textContent = String(getFavs().length);
  };

  const heartBtns = document.querySelectorAll('.card-heart-btn');
  const initialFavs = getFavs();
  heartBtns.forEach(btn => {
    const slug = btn.getAttribute('data-slug');
    if (slug && initialFavs.includes(slug)) {
      btn.classList.add('liked');
      btn.textContent = '❤️';
    }
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      let favs = getFavs();
      const isLiked = btn.classList.toggle('liked');
      if (isLiked) {
        btn.textContent = '❤️';
        if (slug && !favs.includes(slug)) favs.push(slug);
        showToast('Saved to your recipe box! ❤️');
      } else {
        btn.textContent = '🤍';
        if (slug) favs = favs.filter(s => s !== slug);
        showToast('Removed from saved recipes');
      }
      saveFavs(favs);
      updateSavedCountUI();
      if (window._applyGridFilters) window._applyGridFilters();
    });
  });
  updateSavedCountUI();

  // 4. Live Search, Quick Sort, Saved Filter & Progressive Load More (with ?q= URL Support)
  const searchInput = document.getElementById('recipe-search');
  const searchEmpty = document.getElementById('search-empty');
  const recipesGrid = document.getElementById('recipes');
  const sortBtns = document.querySelectorAll('.sort-btn');
  const loadMoreWrap = document.getElementById('loadMoreWrap');
  const loadMoreBtn = document.getElementById('loadMoreBtn');
  const loadMoreMeta = document.getElementById('loadMoreMeta');
  const catalogCount = document.getElementById('catalogCount');
  const PAGE_SIZE = 24;
  let visibleLimit = PAGE_SIZE;
  let activeSort = 'newest';

  if (recipesGrid) {
    const applyGridFilters = () => {
      const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
      const cards = Array.from(recipesGrid.querySelectorAll('.post-card'));
      const favs = getFavs();
      const isFiltering = Boolean(query) || activeSort === 'saved';

      // Sort cards first
      if (activeSort === 'fastest') {
        cards.sort((a, b) => Number(a.dataset.time || 999) - Number(b.dataset.time || 999));
      } else if (activeSort === 'rating') {
        cards.sort((a, b) => Number(b.dataset.rating || 0) - Number(a.dataset.rating || 0));
      } else {
        cards.sort((a, b) => Number(a.dataset.index || 0) - Number(b.dataset.index || 0));
      }
      cards.forEach(c => recipesGrid.appendChild(c));

      let matchingCount = 0;
      let shownCount = 0;
      const cap = isFiltering ? Infinity : visibleLimit;

      cards.forEach(card => {
        const title = card.querySelector('.post-card-title').textContent.toLowerCase();
        const desc = card.querySelector('.post-card-desc').textContent.toLowerCase();
        const cat = card.querySelector('.card-badge').textContent.toLowerCase();
        const slug = card.dataset.slug || '';
        const matchesQuery = !query || title.includes(query) || desc.includes(query) || cat.includes(query);
        const matchesSaved = activeSort !== 'saved' || favs.includes(slug);

        if (matchesQuery && matchesSaved) {
          matchingCount++;
          if (shownCount < cap) {
            card.style.display = 'flex';
            shownCount++;
          } else {
            card.style.display = 'none';
          }
        } else {
          card.style.display = 'none';
        }
      });

      if (loadMoreWrap) {
        if (!isFiltering && matchingCount > visibleLimit) {
          loadMoreWrap.style.display = 'block';
          if (loadMoreMeta) {
            loadMoreMeta.textContent = 'Showing ' + shownCount + ' of ' + matchingCount + ' recipes';
          }
        } else {
          loadMoreWrap.style.display = 'none';
        }
      }

      if (catalogCount) {
        catalogCount.textContent = query
          ? 'Showing ' + matchingCount + ' matching recipe' + (matchingCount === 1 ? '' : 's') + ' & guides'
          : (activeSort === 'saved'
            ? 'Showing ' + matchingCount + ' saved recipe' + (matchingCount === 1 ? '' : 's')
            : 'Showing ' + matchingCount + ' recipes & guides');
      }

      if (searchEmpty) {
        searchEmpty.style.display = matchingCount === 0 ? 'block' : 'none';
      }
    };

    window._applyGridFilters = applyGridFilters;

    sortBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sortBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeSort = btn.dataset.sort || 'newest';
        visibleLimit = PAGE_SIZE;
        applyGridFilters();
      });
    });

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        visibleLimit += PAGE_SIZE;
        applyGridFilters();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        visibleLimit = PAGE_SIZE;
        applyGridFilters();
      });
      const initialQuery = new URLSearchParams(window.location.search).get('q');
      if (initialQuery) {
        searchInput.value = initialQuery;
      }
    }

    applyGridFilters();
  }

  // 5. Ingredient Checkboxes with Strikethrough
  document.querySelectorAll('.ing-item').forEach(item => {
    const checkbox = item.querySelector('input[type="checkbox"]');
    if (checkbox) {
      checkbox.addEventListener('change', () => {
        item.classList.toggle('checked', checkbox.checked);
      });
    }
  });

  // 6. Interactive 1x / 2x / 3x Serving Size Scaler
  const scaleBtns = document.querySelectorAll('.scale-btn');
  if (scaleBtns.length > 0) {
    const formatNum = (val) => {
      if (!isFinite(val)) return '';
      const whole = Math.floor(val);
      const frac = val - whole;
      const fracs = [[0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']];
      for (const pair of fracs) {
        if (Math.abs(frac - pair[0]) < 0.04) return whole > 0 ? whole + pair[1] : pair[1];
      }
      const rounded = Math.round(val * 4) / 4;
      if (Number.isInteger(rounded)) return String(rounded);
      const rWhole = Math.floor(rounded);
      const rMap = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
      if (rMap[rounded - rWhole]) return rWhole > 0 ? rWhole + rMap[rounded - rWhole] : rMap[rounded - rWhole];
      return String(Math.round(val * 10) / 10);
    };
    const formatMetric = (val) => {
      if (!isFinite(val)) return '';
      if (val >= 10) return String(Math.round(val));
      return String(Math.round(val * 10) / 10);
    };
    const parseQty = (str) => {
      const uni = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
      if (uni[str] !== undefined) return uni[str];
      const parts = str.trim().split(/\s+/);
      if (parts.length === 2 && parts[1].includes('/')) {
        const f = parts[1].split('/');
        return parseFloat(parts[0]) + (parseFloat(f[0]) / parseFloat(f[1]));
      }
      if (str.includes('/')) {
        const f = str.split('/');
        return parseFloat(f[0]) / parseFloat(f[1]);
      }
      return parseFloat(str);
    };
    const scaleIngredientText = (orig, mult) => {
      if (mult === 1) return orig;
      let out = orig.replace(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|[½¼¾⅓⅔])(\s*-\s*(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?))?/, (m, first, rangePart, second) => {
        const a = parseQty(first);
        if (!isFinite(a)) return m;
        let res = formatNum(a * mult);
        if (second) {
          const b = parseQty(second);
          if (isFinite(b)) res += '-' + formatNum(b * mult);
        }
        return res;
      });
      const leadQty = parseQty((orig.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|[½¼¾⅓⅔])/) || [])[1] || '');
      if (isFinite(leadQty) && leadQty * mult > 1) {
        out = out.replace(/^(\S+(?:-\S+)?\s+)cup\b/, '$1cups');
      }
      out = out.replace(/\((about\s+)?(\d+(?:\.\d+)?)\s*(g|ml)\b([^)]*)\)/g, (m, about, n, unit, rest) => {
        const v = parseFloat(n) * mult;
        if (!isFinite(v)) return m;
        return '(' + (about || '') + formatMetric(v) + ' ' + unit + (rest || '') + ')';
      });
      return out;
    };
    const scaleYieldText = (orig, mult) => {
      if (mult === 1) return orig;
      return orig.replace(/\d+(?:\.\d+)?/g, (n) => {
        const v = parseFloat(n) * mult;
        return isFinite(v) ? formatNum(v) : n;
      }) + ' (' + mult + 'x)';
    };

    const ingLabels = document.querySelectorAll('.ingredients-list label');
    ingLabels.forEach(lbl => { lbl.dataset.original = lbl.textContent.trim(); });
    const yieldEl = document.getElementById('recipeYieldVal');
    if (yieldEl) yieldEl.dataset.original = yieldEl.textContent.trim();

    scaleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        scaleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const mult = parseFloat(btn.dataset.scale || '1');
        ingLabels.forEach(lbl => {
          lbl.textContent = scaleIngredientText(lbl.dataset.original || lbl.textContent, mult);
        });
        if (yieldEl && yieldEl.dataset.original) {
          if (mult === 1) {
            yieldEl.textContent = yieldEl.dataset.original;
          } else {
            yieldEl.textContent = scaleYieldText(yieldEl.dataset.original, mult);
          }
        }
        showToast(mult === 1 ? 'Reset to original 1x servings' : 'Scaled ingredients to ' + mult + 'x batch!');
      });
    });
  }

  // 7. Interactive Step Completion (Tap a step to mark done)
  document.querySelectorAll('.step-row').forEach(step => {
    step.addEventListener('click', () => {
      step.classList.toggle('step-done');
    });
  });

  // 8. Interactive Star Rating Widget
  const starPicker = document.getElementById('starPicker');
  if (starPicker) {
    const slug = starPicker.dataset.slug || '';
    const rateKey = 'viralmia_rating_' + slug;
    const stars = starPicker.querySelectorAll('.star-btn');
    const paintStars = (val) => {
      stars.forEach(s => s.classList.toggle('lit', Number(s.dataset.val) <= val));
    };
    const savedRate = Number(localStorage.getItem(rateKey) || 0);
    if (savedRate) paintStars(savedRate);
    stars.forEach(s => {
      s.addEventListener('click', () => {
        const v = Number(s.dataset.val);
        paintStars(v);
        try { localStorage.setItem(rateKey, String(v)); } catch {}
        showToast('Thanks for rating this ' + v + '/5 stars! ⭐');
      });
    });
  }

  // 9. Interactive FAQ Accordion
  document.querySelectorAll('.faq-header').forEach(header => {
    header.addEventListener('click', () => {
      const card = header.closest('.faq-card');
      if (card) card.classList.toggle('open');
    });
  });
});

function showToast(msg) {
  const toast = document.getElementById('toastMsg');
  const text = document.getElementById('toastText');
  if (toast && text) {
    text.textContent = msg;
    toast.classList.add('show');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }
}

let wakeLock = null;
async function toggleCookMode() {
  const btn = document.getElementById('cookModeBtn');
  const txt = document.getElementById('cookModeText');
  if ('wakeLock' in navigator) {
    try {
      if (!wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        if (btn) btn.classList.add('active');
        if (txt) txt.textContent = 'Cook Mode: ON (Screen Awake)';
        showToast('🔥 Cook Mode ON: Screen will stay awake while cooking!');
        wakeLock.addEventListener('release', () => {
          wakeLock = null;
          if (btn) btn.classList.remove('active');
          if (txt) txt.textContent = 'Cook Mode (Keep Screen Awake)';
        });
      } else {
        await wakeLock.release();
        wakeLock = null;
        if (btn) btn.classList.remove('active');
        if (txt) txt.textContent = 'Cook Mode (Keep Screen Awake)';
        showToast('💤 Cook Mode OFF');
      }
    } catch (err) {
      showToast('Cook mode not supported on this device');
    }
  } else {
    showToast('Wake Lock API not supported in this browser');
  }
}

function copyIngredients() {
  const items = Array.from(document.querySelectorAll('.ingredients-list label')).map(l => '• ' + l.textContent.trim()).join('\n');
  const title = document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : 'Recipe';
  const text = title + ' - Ingredients:\n\n' + items + '\n\nSource: ' + window.location.href;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('📋 Ingredients copied to clipboard!');
    }).catch(() => {
      showToast('Could not copy to clipboard');
    });
  } else {
    showToast('Clipboard not supported');
  }
}
