(() => {
  'use strict';

  // =========================================================================
  // UTILITIES
  // =========================================================================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  function toast(msg) {
    const stack = $('#toastStack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  async function copyText(text, okMsg = 'Скопировано в буфер обмена! 🐾') {
    try {
      await navigator.clipboard.writeText(text);
      toast(okMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast(okMsg);
    }
  }

  // Modal helpers
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.hidden = false;
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.hidden = true;
      if (!$$('.modal-backdrop:not([hidden])').length) {
        document.body.style.overflow = '';
      }
    }
  }

  $$('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.close));
  });

  $$('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop.id);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $$('.modal-backdrop:not([hidden])').forEach((m) => closeModal(m.id));
    }
  });

  // =========================================================================
  // 1. INTERACTIVE GUIDE (TABS, CHECKLIST, PROGRESS, CALCULATOR, AVITO)
  // =========================================================================
  const GUIDE_DATA = {
    plastic: {
      title: 'Схема № 1. Термобокс для кошки из пластикового бака',
      img: '/schemas/cat-plastic.png',
      storageKey: 'cat_guide_checklist_plastic',
      steps: [
        {
          title: '1. Найдите пластиковый бак или контейнер (80–120 л)',
          desc: 'Поищите на Авито в разделе «Отдам даром» после переезда, ремонта или дачи — часто отдают бесплатно.'
        },
        {
          title: '2. Вырежьте смещенный вход 15×15 см',
          desc: 'Сместите лаз влево или вправо (не по центру!), чтобы внутри образовался защищенный от ветра теплый угол.'
        },
        {
          title: '3. Утеплите стенки, дно и крышку пеноплексом 3–5 см',
          desc: 'Плотно выложите листы экструдированного пенополистирола без щелей или вложите внутрь второй меньший ящик.'
        },
        {
          title: '4. Защитите от влаги и закрепите крышку с наклоном',
          desc: 'Проклейте стыки армированным скотчем или пленкой; крышку зафиксируйте под легким уклоном для стока снега.'
        },
        {
          title: '5. Повесьте мягкую прозрачную шторку из ПВХ / силикона',
          desc: 'Нарежьте полосы шириной 4–5 см и прикрутите сверху внахлест (1–1,5 см) — они не дубеют на морозе и держат тепло.'
        },
        {
          title: '6. Насыпьте сухую солому и поставьте на 2 кирпича',
          desc: 'Слой соломы 6–8 см + опора 5–10 см над землей в тихом месте. По желанию добавьте щепотку кошачьей мяты!'
        }
      ]
    },
    wood: {
      title: 'Схема № 2. Утепленный домик для кошки из фанеры / OSB',
      img: '/schemas/cat-wood.png',
      storageKey: 'cat_guide_checklist_wood',
      steps: [
        {
          title: '1. Соберите обрезки фанеры, OSB и брусков 40×40 мм',
          desc: 'На Авито и в мебельных мастерских чистые остатки после ремонта и сборки мебели отдают почти даром.'
        },
        {
          title: '2. Проверьте материалы и соберите двойной каркас',
          desc: 'Удалите старые гвозди и скобы. Ориентировочный размер для кошки — 60×45×45 см (тепло и уютно).'
        },
        {
          title: '3. Вырежьте смещенный вход 15×15 см',
          desc: 'Расположите лаз сбоку, чтобы кошка могла свернуться клубочком в противоположном теплом углу.'
        },
        {
          title: '4. Проложите пеноплекс 4–5 см в пол, стены и потолок',
          desc: 'Утепляйте по всему контуру, включая двойной пол — через холодную землю уходит больше всего тепла.'
        },
        {
          title: '5. Сделайте наклонную крышу с рубероидом и свесом 5–7 см',
          desc: 'Свес защищает стены и шторку от косого дождя и налипающего снега; снаружи обработайте пропиткой без запаха.'
        },
        {
          title: '6. Прикрутите 4 ножки (6–10 см), шторку и положите солому',
          desc: 'Установите домик в безветренной зоне и наклейте аккуратную табличку проекта с QR-кодом.'
        }
      ]
    }
  };

  let activeVariant = 'plastic';

  function renderGuide() {
    const cfg = GUIDE_DATA[activeVariant];
    $('#blueprintImg').src = cfg.img;
    $('#blueprintImg').alt = cfg.title;

    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(cfg.storageKey) || '{}');
    } catch {
      saved = {};
    }

    const list = $('#checklistContainer');
    list.innerHTML = '';

    cfg.steps.forEach((step, idx) => {
      const checked = Boolean(saved[idx]);
      const li = document.createElement('li');
      li.className = `check-item${checked ? ' done' : ''}`;
      li.innerHTML = `
        <input type="checkbox" ${checked ? 'checked' : ''} aria-label="${esc(step.title)}" />
        <div>
          <strong>${esc(step.title)}</strong>
          <small>${esc(step.desc)}</small>
        </div>
      `;
      const input = $('input', li);
      const toggle = () => {
        saved[idx] = input.checked;
        localStorage.setItem(cfg.storageKey, JSON.stringify(saved));
        li.classList.toggle('done', input.checked);
        updateProgress(cfg.steps.length, saved);
      };
      input.addEventListener('change', toggle);
      li.addEventListener('click', (e) => {
        if (e.target !== input) {
          input.checked = !input.checked;
          toggle();
        }
      });
      list.appendChild(li);
    });

    updateProgress(cfg.steps.length, saved);
  }

  function updateProgress(total, saved) {
    const done = Object.values(saved).filter(Boolean).length;
    const pct = Math.round((done / total) * 100);
    $('#progressLabel').textContent = `Готовность: ${done} из ${total} шагов (${pct}%)`;
    $('#progressFill').style.width = `${pct}%`;
  }

  $$('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.tab-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      activeVariant = btn.dataset.variant;
      renderGuide();
    });
  });

  // Lightbox zoom for blueprint
  const openBlueprintLightbox = () => {
    const cfg = GUIDE_DATA[activeVariant];
    $('#lightboxTitle').textContent = cfg.title;
    $('#lightboxImg').src = cfg.img;
    openModal('lightboxModal');
  };
  $('#btnZoomBlueprint').addEventListener('click', openBlueprintLightbox);
  $('#blueprintImg').addEventListener('click', openBlueprintLightbox);

  // Cost Calculator
  const STORE_BASE_PRICE = 3200;
  const DIY_BASE_CONSUMABLES = 350; // крепеж, шторка, скотч если ничего нет дома

  function updateCalculator() {
    let saved = 0;
    let allChecked = true;
    $$('#calcOptions input[type="checkbox"]').forEach((cb) => {
      if (cb.checked) {
        saved += Number(cb.dataset.save || 0);
      } else {
        allChecked = false;
      }
    });
    const rawCost = Math.max(0, (STORE_BASE_PRICE - saved));
    const finalCost = allChecked ? 0 : Math.max(0, rawCost);
    const economy = STORE_BASE_PRICE - finalCost;
    $('#calcPrice').textContent = finalCost === 0 ? '0 ₽ 🎉' : `${finalCost.toLocaleString('ru-RU')} ₽`;
    $('#calcSaved').textContent = `${economy.toLocaleString('ru-RU')} ₽`;
  }

  $$('#calcOptions input').forEach((cb) => cb.addEventListener('change', updateCalculator));
  updateCalculator();

  // Copy Avito queries & donor template
  $('#btnCopyAvitoQuery').addEventListener('click', () => {
    copyText(
      'обрезки фанеры, остатки OSB, пластиковый бак, остатки пеноплекса, поддоны даром, доски после ремонта',
      'Поисковые запросы для Авито скопированы! 🔎'
    );
  });

  $('#btnCopyDonorMsg').addEventListener('click', () => {
    copyText(
      'Здравствуйте! Я участвую в волонтерском проекте «Тёплый дом для котика» (ФФП ВГУ) — делаю теплые домики для бездомных кошек на зиму. Могу аккуратно забрать ваши материалы сегодня или завтра в удобное время. Подскажите, пожалуйста, адрес?',
      'Шаблон сообщения дарителю скопирован! 💌'
    );
  });

  // =========================================================================
  // 2. SHARE MODAL
  // =========================================================================
  function openShareModal(customUrl, customTitle) {
    const url = customUrl || window.location.origin + '/';
    const title = customTitle || 'Тёплый дом для котика — сделай уютный домик своими руками за 1 день (Воронеж · ВГУ)';
    $('#shareUrlInput').value = url;
    $('#shareTgLink').href = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
    $('#shareVkLink').href = `https://vk.com/share.php?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`;
    $('#shareWaLink').href = `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`;
    openModal('shareModal');
  }

  $('#btnCopyShareLink').addEventListener('click', () => {
    copyText($('#shareUrlInput').value, 'Ссылка скопирована! Отправьте её друзьям 🐾');
  });

  ['btnShareTop', 'btnShareHero', 'btnShareAbout'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => openShareModal());
  });

  // =========================================================================
  // 3. STATS & GALLERY (POSTS + PHOTO/VIDEO UPLOAD + COMMENTS + LIKES)
  // =========================================================================
  let allPosts = [];
  let activeGalleryFilter = 'all';
  const likedPosts = new Set(JSON.parse(localStorage.getItem('cat_liked_posts') || '[]'));

  const SHELTER_LABELS = {
    plastic: '📦 Из пластикового бака',
    wood: '🪵 Из фанеры / OSB',
    custom: '✨ Свой вариант'
  };

  async function loadStats() {
    try {
      const res = await fetch('/api/stats');
      if (!res.ok) return;
      const s = await res.json();
      $('#statPosts').textContent = s.postsCount;
      $('#statCats').textContent = s.catsMovedIn;
      $('#statTips').textContent = s.tipsCount;
      $('#statLikes').textContent = s.totalLikes;
    } catch {}
  }

  async function loadPosts() {
    try {
      const res = await fetch('/api/posts');
      if (!res.ok) return;
      allPosts = await res.json();
      renderGallery();
    } catch {}
  }

  function matchesFilter(post, f) {
    if (f === 'all') return true;
    if (f === 'cat') return Boolean(post.catMovedIn);
    if (f === 'video') return post.mediaType === 'video';
    if (f === 'plastic') return post.shelterType === 'plastic';
    if (f === 'wood') return post.shelterType === 'wood';
    return true;
  }

  function renderGallery() {
    const grid = $('#galleryGrid');
    const filtered = allPosts.filter((p) => matchesFilter(p, activeGalleryFilter));

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <p><strong>В этой категории пока нет публикаций 🐾</strong></p>
          <p>Станьте первым — загрузите фото или видео своего домика для котика!</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = '';
    filtered.forEach((post) => {
      const isLiked = likedPosts.has(post.id);
      const card = document.createElement('article');
      card.className = 'post-card';

      const mediaHtml = post.mediaType === 'video'
        ? `<video src="${esc(post.mediaUrl)}" controls playsinline preload="metadata"></video>`
        : `<img src="${esc(post.mediaUrl)}" alt="${esc(post.title)}" loading="lazy" />`;

      card.innerHTML = `
        <div class="post-media" data-open-post="${esc(post.id)}">
          ${mediaHtml}
          <div class="post-badges">
            <span class="pill-badge">${esc(SHELTER_LABELS[post.shelterType] || '✨ Свой вариант')}</span>
            ${post.mediaType === 'video' ? '<span class="pill-badge vid-tag">🎬 Видео</span>' : ''}
            ${post.catMovedIn ? '<span class="pill-badge cat-in">😻 Котик заселился!</span>' : ''}
          </div>
        </div>
        <div class="post-body">
          <div class="post-meta">${esc(post.author)} · ${esc(post.location)} · ${esc(formatDate(post.createdAt))}</div>
          <h3 data-open-post="${esc(post.id)}">${esc(post.title)}</h3>
          <p class="post-desc">${esc(post.description)}</p>
          <div class="post-actions">
            <div class="action-left">
              <button type="button" class="icon-pill${isLiked ? ' liked' : ''}" data-like="${esc(post.id)}">
                ❤️ <span>${post.likes || 0}</span>
              </button>
              <button type="button" class="icon-pill" data-open-post="${esc(post.id)}">
                💬 <span>${(post.comments || []).length}</span>
              </button>
            </div>
            <button type="button" class="icon-pill" data-share-post="${esc(post.id)}" title="Поделиться ссылкой на домик">
              🔗
            </button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });

    // Bind events
    $$('[data-like]', grid).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.like;
        try {
          const res = await fetch(`/api/posts/${id}/like`, { method: 'POST' });
          if (!res.ok) return;
          const data = await res.json();
          likedPosts.add(id);
          localStorage.setItem('cat_liked_posts', JSON.stringify([...likedPosts]));
          const post = allPosts.find((p) => p.id === id);
          if (post) post.likes = data.likes;
          btn.classList.add('liked');
          $('span', btn).textContent = data.likes;
          loadStats();
          toast('Отправили мур-лайк! ❤️');
        } catch {}
      });
    });

    $$('[data-open-post]', grid).forEach((el) => {
      el.addEventListener('click', () => openPostDetail(el.dataset.openPost));
    });

    $$('[data-share-post]', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        const post = allPosts.find((p) => p.id === btn.dataset.sharePost);
        if (!post) return;
        const url = `${window.location.origin}/?post=${encodeURIComponent(post.id)}`;
        openShareModal(url, `${post.title} — Тёплый дом для котика`);
      });
    });
  }

  $$('#galleryFilters .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('#galleryFilters .chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeGalleryFilter = chip.dataset.filter;
      renderGallery();
    });
  });

  function openPostDetail(postId) {
    const post = allPosts.find((p) => p.id === postId);
    if (!post) return;

    $('#postModalTitle').textContent = post.title;
    const body = $('#postModalBody');
    const mediaHtml = post.mediaType === 'video'
      ? `<video src="${esc(post.mediaUrl)}" controls playsinline autoplay muted loop></video>`
      : `<img src="${esc(post.mediaUrl)}" alt="${esc(post.title)}" />`;

    const shareUrl = `${window.location.origin}/?post=${encodeURIComponent(post.id)}`;
    const commentsHtml = (post.comments || []).length
      ? post.comments.map((c) => `
          <div class="comment-item">
            <strong>${esc(c.avatar || '🐾')} ${esc(c.author)}</strong>
            <span class="small-muted"> · ${esc(formatDate(c.createdAt))}</span>
            <p>${esc(c.text)}</p>
          </div>
        `).join('')
      : '<p class="small-muted">Комментариев пока нет — напишите первым! 🐾</p>';

    body.innerHTML = `
      <div class="detail-media">${mediaHtml}</div>
      <div class="post-meta">
        ${esc(post.author)} · ${esc(post.location)} · ${esc(formatDate(post.createdAt))}
        ${post.catMovedIn ? ' · <strong style="color:#4E8767">😻 Котик заселился!</strong>' : ''}
      </div>
      <p style="margin:0">${esc(post.description)}</p>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button type="button" class="btn btn-soft btn-sm" id="detailLikeBtn">❤️ Мур-лайк (${post.likes || 0})</button>
        <button type="button" class="btn btn-ghost btn-sm" id="detailShareBtn">🔗 Поделиться ссылкой на домик</button>
      </div>
      <div>
        <h4 style="margin:8px 0 6px">Комментарии (${(post.comments || []).length})</h4>
        <div class="comments-list" id="detailCommentsList">${commentsHtml}</div>
        <form class="comment-form" id="detailCommentForm">
          <input type="text" id="detailCommentInput" placeholder="Написать теплый комментарий..." maxlength="400" required />
          <button type="submit" class="btn btn-primary btn-sm">Отправить</button>
        </form>
      </div>
    `;

    $('#detailLikeBtn').addEventListener('click', async () => {
      const res = await fetch(`/api/posts/${post.id}/like`, { method: 'POST' });
      if (!res.ok) return;
      const data = await res.json();
      post.likes = data.likes;
      $('#detailLikeBtn').textContent = `❤️ Мур-лайк (${data.likes})`;
      renderGallery();
      loadStats();
      toast('Спасибо за мур-лайк! ❤️');
    });

    $('#detailShareBtn').addEventListener('click', () => {
      openShareModal(shareUrl, `${post.title} — Тёплый дом для котика`);
    });

    $('#detailCommentForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = $('#detailCommentInput');
      const text = input.value.trim();
      if (!text) return;
      const author = (localStorage.getItem('cat_chat_name') || '').trim() || 'Добрый волонтер';
      const avatar = localStorage.getItem('cat_chat_avatar') || '🐾';
      try {
        const res = await fetch(`/api/posts/${post.id}/comments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ author, avatar, text })
        });
        if (!res.ok) return;
        const newComment = await res.json();
        post.comments = post.comments || [];
        post.comments.push(newComment);
        openPostDetail(post.id);
        renderGallery();
        toast('Комментарий добавлен! 💬');
      } catch {}
    });

    openModal('postModal');
  }

  // Upload modal logic (drag & drop + real upload to /api/upload)
  let selectedFile = null;

  function resetUploadForm() {
    selectedFile = null;
    $('#uploadForm').reset();
    $('#uploadPreview').hidden = true;
    $('#uploadPreview').innerHTML = '';
    $('#dropzoneUi').hidden = false;
  }

  ['btnOpenUploadTop', 'btnOpenUploadHero', 'btnOpenUploadGallery'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener('click', () => {
        const savedName = localStorage.getItem('cat_chat_name') || '';
        if (savedName) $('#upAuthor').value = savedName;
        openModal('uploadModal');
      });
    }
  });

  function handleSelectedFile(file) {
    if (!file) return;
    if (file.size > 45 * 1024 * 1024) {
      toast('Файл слишком большой (максимум 45 МБ)');
      return;
    }
    selectedFile = file;
    const url = URL.createObjectURL(file);
    const prev = $('#uploadPreview');
    prev.innerHTML = file.type.startsWith('video/')
      ? `<video src="${url}" controls muted playsinline></video>`
      : `<img src="${url}" alt="Предпросмотр" />`;
    prev.hidden = false;
    $('#dropzoneUi').hidden = true;
  }

  $('#upFile').addEventListener('change', (e) => {
    handleSelectedFile(e.target.files[0]);
  });

  const dropzone = $('#dropzone');
  ['dragenter', 'dragover'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
  });
  ['dragleave', 'drop'].forEach((ev) => {
    dropzone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
    });
  });
  dropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer?.files?.[0];
    if (file) handleSelectedFile(file);
  });

  $('#uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast('Пожалуйста, выберите фото или видео домика 📸');
      return;
    }

    const submitBtn = $('#btnSubmitPost');
    const origText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Загружаем... ⏳';

    try {
      const upRes = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': selectedFile.type || 'application/octet-stream' },
        body: selectedFile
      });
      const upData = await upRes.json();
      if (!upRes.ok) {
        toast(upData.error || 'Не удалось загрузить файл');
        return;
      }

      const postPayload = {
        author: $('#upAuthor').value.trim(),
        location: $('#upLocation').value.trim() || 'Воронеж',
        title: $('#upTitle').value.trim(),
        shelterType: $('#upType').value,
        description: $('#upDesc').value.trim(),
        catMovedIn: $('#upCatMoved').checked,
        mediaUrl: upData.url,
        mediaType: upData.mediaType
      };

      const postRes = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postPayload)
      });
      const postData = await postRes.json();
      if (!postRes.ok) {
        toast(postData.error || 'Не удалось сохранить публикацию');
        return;
      }

      closeModal('uploadModal');
      resetUploadForm();
      await Promise.all([loadPosts(), loadStats()]);
      toast('Ура! Ваш домик появился в общей галерее! 🐾📸');
    } catch {
      toast('Ошибка соединения с сервером');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = origText;
    }
  });

  // =========================================================================
  // 4. TIPS WALL («ПОЛЕЗНЫЕ СОВЕТЫ»)
  // =========================================================================
  let allTips = [];
  let activeTipCat = 'all';
  const likedTips = new Set(JSON.parse(localStorage.getItem('cat_liked_tips') || '[]'));

  async function loadTips() {
    try {
      const res = await fetch('/api/tips');
      if (!res.ok) return;
      allTips = await res.json();
      renderTips();
    } catch {}
  }

  function renderTips() {
    const grid = $('#tipsGrid');
    const filtered = activeTipCat === 'all'
      ? allTips
      : allTips.filter((t) => t.category === activeTipCat);

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state"><p>В этой теме пока нет советов — поделитесь первым! 💡</p></div>`;
      return;
    }

    grid.innerHTML = '';
    filtered.forEach((tip) => {
      const voted = likedTips.has(tip.id);
      const el = document.createElement('article');
      el.className = 'tip-card';
      el.innerHTML = `
        <div class="tip-top">
          <span class="tip-cat">${esc(tip.category)}</span>
          <span class="small-muted">${esc(formatDate(tip.createdAt))}</span>
        </div>
        <h3>${esc(tip.title)}</h3>
        <p>${esc(tip.text)}</p>
        <div class="tip-foot">
          <span>🐾 ${esc(tip.author)}</span>
          <button type="button" class="icon-pill${voted ? ' liked' : ''}" data-tip-like="${esc(tip.id)}">
            👍 Полезно · <span>${tip.helpful || 0}</span>
          </button>
        </div>
      `;
      grid.appendChild(el);
    });

    $$('[data-tip-like]', grid).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.tipLike;
        try {
          const res = await fetch(`/api/tips/${id}/like`, { method: 'POST' });
          if (!res.ok) return;
          const data = await res.json();
          likedTips.add(id);
          localStorage.setItem('cat_liked_tips', JSON.stringify([...likedTips]));
          const tip = allTips.find((t) => t.id === id);
          if (tip) tip.helpful = data.helpful;
          btn.classList.add('liked');
          $('span', btn).textContent = data.helpful;
          toast('Спасибо за оценку совета! 👍');
        } catch {}
      });
    });
  }

  $$('#tipsFilters .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('#tipsFilters .chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeTipCat = chip.dataset.cat;
      renderTips();
    });
  });

  $('#btnOpenTipModal').addEventListener('click', () => {
    const savedName = localStorage.getItem('cat_chat_name') || '';
    if (savedName) $('#tipAuthor').value = savedName;
    openModal('tipModal');
  });

  $('#tipForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      author: $('#tipAuthor').value.trim(),
      category: $('#tipCategory').value,
      title: $('#tipTitle').value.trim(),
      text: $('#tipText').value.trim()
    };
    try {
      const res = await fetch('/api/tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const err = await res.json();
        toast(err.error || 'Ошибка сохранения совета');
        return;
      }
      closeModal('tipModal');
      $('#tipForm').reset();
      await Promise.all([loadTips(), loadStats()]);
      toast('Ваш совет опубликован! Спасибо 💡🐾');
    } catch {
      toast('Ошибка сети');
    }
  });

  // =========================================================================
  // 5. LIVE COMMUNITY CHAT («КОШАЧЬЯ БЕСЕДКА»)
  // =========================================================================
  const chatNameInput = $('#chatNameInput');
  chatNameInput.value = localStorage.getItem('cat_chat_name') || '';
  let selectedAvatar = localStorage.getItem('cat_chat_avatar') || '🐱';

  function syncAvatarUI() {
    $$('#avatarPicker .av-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.av === selectedAvatar);
    });
  }
  syncAvatarUI();

  chatNameInput.addEventListener('input', () => {
    localStorage.setItem('cat_chat_name', chatNameInput.value.trim());
  });

  $$('#avatarPicker .av-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedAvatar = btn.dataset.av;
      localStorage.setItem('cat_chat_avatar', selectedAvatar);
      syncAvatarUI();
    });
  });

  let lastChatSignature = '';

  async function loadChat(forceScroll = false) {
    try {
      const res = await fetch('/api/chat');
      if (!res.ok) return;
      const msgs = await res.json();
      const sig = JSON.stringify(msgs.map((m) => [m.id, m.reactions]));
      if (sig === lastChatSignature && !forceScroll) return;
      lastChatSignature = sig;

      const box = $('#chatMessages');
      const myName = (chatNameInput.value || '').trim().toLowerCase();
      const wasNearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 80;

      box.innerHTML = msgs.map((m) => {
        const isMine = myName && m.author.toLowerCase() === myName;
        const reacts = Object.entries(m.reactions || {})
          .filter(([, count]) => count > 0)
          .map(([em, count]) => `<button type="button" class="react-btn" data-react-msg="${esc(m.id)}" data-emoji="${esc(em)}">${esc(em)} ${count}</button>`)
          .join('');

        return `
          <div class="msg-row${isMine ? ' mine' : ''}">
            <div class="msg-avatar">${esc(m.avatar || '🐱')}</div>
            <div class="msg-bubble">
              <div class="msg-head">
                <strong>${esc(m.author)}</strong>
                <span>${esc(formatDate(m.createdAt))}</span>
              </div>
              <p class="msg-text">${esc(m.text)}</p>
              <div class="msg-reacts">
                ${reacts}
                <button type="button" class="react-btn" data-react-msg="${esc(m.id)}" data-emoji="🐾" title="Поддержать лапкой">+🐾</button>
                <button type="button" class="react-btn" data-react-msg="${esc(m.id)}" data-emoji="❤️" title="Сердечко">+❤️</button>
              </div>
            </div>
          </div>
        `;
      }).join('');

      $$('[data-react-msg]', box).forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await fetch(`/api/chat/${btn.dataset.reactMsg}/react`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ emoji: btn.dataset.emoji })
            });
            loadChat();
          } catch {}
        });
      });

      if (forceScroll || wasNearBottom) {
        box.scrollTop = box.scrollHeight;
      }
    } catch {}
  }

  $('#chatForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('#chatTextInput');
    const text = input.value.trim();
    if (!text) return;

    let author = chatNameInput.value.trim();
    if (!author) {
      author = 'Добрый гость';
      chatNameInput.value = author;
      localStorage.setItem('cat_chat_name', author);
    }

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author, avatar: selectedAvatar, text })
      });
      if (!res.ok) return;
      input.value = '';
      await loadChat(true);
    } catch {
      toast('Не удалось отправить сообщение');
    }
  });

  // Poll chat every 3.5 seconds for live conversation
  setInterval(() => loadChat(false), 3500);

  // =========================================================================
  // INIT + DEEP LINK (?post=ID)
  // =========================================================================
  renderGuide();
  Promise.all([loadStats(), loadPosts(), loadTips(), loadChat(true)]).then(() => {
    const params = new URLSearchParams(window.location.search);
    const postId = params.get('post');
    if (postId && allPosts.some((p) => p.id === postId)) {
      openPostDetail(postId);
    }
  });
})();
