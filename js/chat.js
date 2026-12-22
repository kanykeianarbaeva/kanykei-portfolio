/* =========================================================
   CHAT.JS — логика разговора.
   Тексты лежат в content.js, здесь только «как это работает».
   ========================================================= */
(function () {
  'use strict';

  const SITE = window.SITE;
  const SCREENS = window.SCREENS;
  const WORKS = window.WORKS;

  const $ = (sel, root = document) => root.querySelector(sel);
  const feed = $('#feed');
  const optionsEl = $('#options');
  const avatar = $('#avatar');
  const sceneObject = $('#scene-object');
  const sceneImg = $('#scene-object-img');
  const stickersEl = $('#stickers');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));

  let current = null;   // текущий экран
  let history = [];     // сохранённые прошлые страницы — для кнопки «Назад»
  let busy = false;     // пока Каныкей «печатает», кнопки не нажимаются
  let runId = 0;        // защищает от гонок при перезапуске

  /* ---------- маленький помощник для создания элементов ---------- */
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key === 'style') node.setAttribute('style', value);
      else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? '' : value);
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child.nodeType ? child : document.createTextNode(child));
    }
    return node;
  }

  /* ---------- стикеры (бумажные вырезки кодом) ---------- */
  const STICKER_PATHS = {
    heart: 'M50 88 14 60 4 34 12 12 32 6 50 22 68 6 88 12 96 34 86 60Z',
    star: 'M50 6 62 36 95 37 69 58 79 92 50 72 21 92 31 58 5 37 38 36Z',
    sparkle: 'M50 0 60 40 100 50 60 60 50 100 40 60 0 50 40 40Z',
    question: 'M30 30 C30 8 70 4 74 28 C78 48 56 50 56 66 L42 66 C40 44 60 42 58 30 C56 20 44 20 44 32Z M40 74 H58 V92 H40Z',
  };
  function stickerSvg(shape, color) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '-10 -10 120 120');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', STICKER_PATHS[shape] || STICKER_PATHS.star);
    path.setAttribute('fill', color);
    path.setAttribute('stroke', '#fff');
    path.setAttribute('stroke-width', '9');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('paint-order', 'stroke');
    svg.append(path);
    return svg;
  }

  /* ---------- сцена: поза, предмет, стикеры, цвет ---------- */
  const POSE_ALT = {
    base: 'Каныкей спокойно смотрит на тебя',
    hello: 'Каныкей машет рукой',
    works: 'Каныкей показывает свои работы',
    contacts: 'Каныкей прислушивается к трубке телефона',
    thinking: 'Каныкей задумалась',
    heart: 'Каныкей показывает сердечко руками',
    oops: 'Каныкей говорит «упс»',
    down: 'Каныкей показывает вниз, на свои работы',
  };

  // заранее подгружаем все позы, чтобы смена была мгновенной
  Object.values(SITE.poses).forEach((src) => { const i = new Image(); i.src = src; });

  // телефон вертикально (одна колонка, работы под тобой) — то же условие, что в style.css
  const oneColumn = window.matchMedia('(max-width: 860px) and (orientation: portrait), (max-width: 560px)');
  let poseName = null;

  async function setPose(name) {
    poseName = name;
    // на телефоне работы внизу — показываю вниз, а не вправо
    if (name === 'works' && oneColumn.matches) name = 'down';
    const src = SITE.poses[name];
    if (!src || avatar.getAttribute('src') === src) return;
    avatar.classList.add('is-swapping');
    await wait(180);
    avatar.src = src;
    avatar.alt = POSE_ALT[name] || 'Каныкей';
    avatar.classList.remove('is-swapping');
  }

  // повернули телефон — поза «показываю работы» меняет направление
  oneColumn.addEventListener('change', () => { if (poseName === 'works') setPose('works'); });

  async function setObject(key) {
    const obj = key ? SITE.objects[key] : null;
    if (!obj) {
      sceneObject.classList.add('is-hidden');
      await wait(250);
      if (!sceneObject.classList.contains('is-hidden')) return;
      sceneObject.hidden = true;
      return;
    }
    if (sceneObject.dataset.object === key && !sceneObject.hidden) {
      sceneObject.classList.remove('is-hidden');
      return;
    }
    sceneObject.classList.add('is-hidden');
    await wait(200);
    sceneImg.src = obj.src;
    sceneImg.alt = obj.alt || '';
    sceneObject.dataset.place = obj.place || 'bottom';
    sceneObject.dataset.object = key;
    if (window.FX) FX.object(key, sceneObject);   // «фишка» предмета: код, свечение, молнии, хлопушка
    sceneObject.hidden = false;
    requestAnimationFrame(() => sceneObject.classList.remove('is-hidden'));
  }

  function setStickers(list) {
    stickersEl.replaceChildren(
      ...(list || []).map(([shape, color]) => el('span', { class: 'sticker' }, stickerSvg(shape, color)))
    );
  }

  function setScene(screen) {
    document.documentElement.style.setProperty('--accent', screen.color);
    // метка страницы: по ней в CSS у каждой страницы своя расстановка украшений
    $('#stage').dataset.screen = current;
    document.documentElement.dataset.screen = current;
    setPose(screen.pose);
    setObject(screen.object);
    setStickers(screen.stickers);
  }

  /* ---------- сообщения ---------- */
  function addMessage(content, { who = 'her', wide = false } = {}) {
    const msg = el('div', { class: `msg msg--${who}${wide ? ' msg--wide' : ''}` },
      el('div', { class: 'msg__paper' }, content));
    feed.append(msg);
    return msg;
  }

  async function typing(ms) {
    const dots = addMessage([el('i'), el('i'), el('i')]);
    dots.classList.add('typing');
    dots.setAttribute('aria-label', 'Каныкей печатает');
    await wait(ms);
    dots.remove();
  }

  function typingTime(item) {
    if (typeof item === 'string') return Math.min(380 + item.length * 9, 1100);
    if (item.type === 'works' || item.type === 'form') return 450;
    return 650;
  }

  /* ---------- особые блоки ---------- */
  function renderBlock(item) {
    switch (item.type) {
      case 'block':
        return addMessage([el('h3', { class: 'block-title', text: item.title }), el('p', { text: item.text })], { wide: true });
      case 'list':
        return addMessage([
          el('h3', { class: 'block-title', text: item.title }),
          item.text ? el('p', { text: item.text }) : null,
          el('ul', { class: 'stars' }, item.items.map((t) => el('li', { text: t }))),
        ], { wide: true });
      case 'chips':
        return addMessage([
          el('h3', { class: 'block-title', text: item.title }),
          el('ul', { class: 'chips' }, item.items.map((t) => el('li', { class: 'chip', text: t }))),
        ], { wide: true });
      case 'steps':
        return addMessage([
          el('h3', { class: 'block-title', text: item.title }),
          el('ol', { class: 'steps' }, item.items.map((t) => el('li', { text: t }))),
        ], { wide: true });
      case 'works':
        return renderWorks(item.items);
      case 'form':
        return renderForm(item.variant);
      case 'tg':
        return addMessage(el('p', { class: 'tg-line' },
          'Или пиши напрямую: ',
          el('a', { href: `https://t.me/${SITE.telegram}`, target: '_blank', rel: 'noopener', text: `@${SITE.telegram}` })));
      default:
        return null;
    }
  }

  /* ---------- работы ---------- */
  function renderWorks(ids) {
    const wrap = el('div', { class: 'works' }, ids.map((id) => renderWork(WORKS[id])).filter(Boolean));
    feed.append(wrap);
    return wrap;
  }

  function workBody(w) {
    return el('div', { class: 'work__body' },
      w.tag ? el('span', { class: 'work__tag', text: w.tag }) : null,
      el('h3', { class: 'work__title', text: w.title }),
      w.palette ? el('div', { class: 'palette', 'aria-label': 'Палитра' },
        w.palette.map((c) => el('span', { style: `background:${c}`, title: c }))) : null,
      el('p', { class: 'work__text', text: w.text }),
      w.highlight ? el('p', { class: 'work__highlight' }, el('b', { text: `${w.highlight.label}: ` }), w.highlight.text) : null,
      w.tools && w.tools.length ? el('ul', { class: 'chips work__tools', 'aria-label': 'Инструменты' },
        w.tools.map((t) => el('li', { class: 'chip', text: t }))) : null,
      w.links && w.links.length ? el('div', { class: 'work__links' },
        w.links.map((l, i) => el('a', {
          class: `btn${i > 0 ? ' btn--ghost' : ''}`, href: l.url, target: '_blank', rel: 'noopener', text: `${l.label} ↗`,
        }))) : null
    );
  }

  function renderWork(w) {
    if (!w) return null;
    if (w.kind === 'video') return renderVideoWork(w);

    let media = null;
    if (w.kind === 'site' || w.kind === 'gallery') media = renderGallery(w.images, w.ratio || '2 / 1');
    if (w.kind === 'grid') media = el('div', { class: 'grid3' }, w.images.map((im) => el('img', { src: im.src, alt: im.alt, loading: 'lazy' })));
    if (w.kind === 'soon') {
      media = el('div', { class: 'soon' },
        el('img', { src: w.image.src, alt: w.image.alt, loading: 'lazy' }),
        el('span', { class: 'soon__badge', text: 'Скоро' }));
    }
    return el('article', { class: `work work--${w.kind}` }, el('div', { class: 'work__media' }, media), workBody(w));
  }

  function renderGallery(images, ratio) {
    const track = el('div', { class: 'gallery__track', tabindex: '0', 'aria-label': 'Галерея, листай вбок' },
      images.map((im) => el('div', { class: 'gallery__slide', style: `--ratio:${ratio}` },
        el('img', { src: im.src, alt: im.alt, loading: 'lazy' }))));
    const gallery = el('div', { class: 'gallery' }, track);
    if (images.length < 2) return gallery;

    const dots = el('div', { class: 'gallery__dots', 'aria-hidden': 'true' }, images.map(() => el('i')));
    const prev = el('button', { class: 'gallery__nav gallery__nav--prev', type: 'button', 'aria-label': 'Предыдущая картинка', text: '‹' });
    const next = el('button', { class: 'gallery__nav gallery__nav--next', type: 'button', 'aria-label': 'Следующая картинка', text: '›' });
    gallery.append(prev, next, dots);

    const index = () => Math.round(track.scrollLeft / track.clientWidth);
    const update = () => {
      const i = index();
      [...dots.children].forEach((d, n) => d.classList.toggle('is-on', n === i));
      prev.disabled = i <= 0;
      next.disabled = i >= images.length - 1;
    };
    const goTo = (i) => track.scrollTo({ left: i * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => goTo(index() - 1));
    next.addEventListener('click', () => goTo(index() + 1));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index() - 1); }
    });
    requestAnimationFrame(update);
    return gallery;
  }

  function renderVideoWork(w) {
    const screen = el('div', { class: 'phone__screen' });
    const playIcon = el('span', { class: 'play__icon' });
    playIcon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg>';
    const play = el('button', { class: 'play', type: 'button', 'aria-label': `Смотреть видео «${w.title}»` }, playIcon);
    screen.append(el('img', { src: w.poster, alt: `Кадр из видео «${w.title}»`, loading: 'lazy' }), play);

    play.addEventListener('click', () => {
      // останавливаем другие видео, чтобы звук не накладывался
      document.querySelectorAll('.phone video').forEach((v) => v.pause());
      // в меню плеера оставляем только нужное: без скачивания, скорости и «картинки в картинке»
      const video = el('video', {
        src: w.video, poster: w.poster, controls: true, playsinline: true, preload: 'auto',
        controlslist: 'nodownload noplaybackrate noremoteplayback',
        disablepictureinpicture: true, disableremoteplayback: true,
        oncontextmenu: (e) => e.preventDefault(),
      });
      screen.replaceChildren(video);
      video.play().catch(() => {});
    });

    return el('article', { class: 'work work--video' },
      el('div', { class: 'work__media' }, el('div', { class: 'phone' }, screen)),
      workBody(w));
  }

  /* ---------- форма ---------- */
  const RUDE_ROOTS = ['бля', 'хуй', 'хуе', 'хуё', 'хуя', 'пизд', 'ебл', 'ёб', 'еба', 'ебу', 'муда', 'мудо', 'долбо', 'сука', 'суки', 'сучк',
    'гандон', 'шлюх', 'говн', 'дерьм', 'идиот', 'дебил', 'урод', 'тупая', 'тупой', 'дура', 'дурак', 'отвал', 'заткн',
    'fuck', 'shit', 'bitch', 'idiot', 'stupid', 'dumb', 'asshole', 'bastard'];

  function words(text) {
    return text.toLowerCase().replace(/ё/g, 'е').match(/[a-zа-я]+/g) || [];
  }

  function isRude(text) {
    return words(text).some((w) => RUDE_ROOTS.some((root) => w.startsWith(root.replace(/ё/g, 'е'))));
  }

  function isGibberish(text) {
    const t = text.trim().toLowerCase();
    const letters = t.match(/[a-zа-яё]/g) || [];
    if (letters.length < 2) return true;                                  // одни цифры и знаки
    if (letters.length / t.replace(/\s/g, '').length < 0.5) return true;  // знаков больше, чем букв
    if (/(.)\1{4,}/.test(t)) return true;                                 // ааааа, !!!!!
    if (/(йцук|цуке|фыва|ывап|ячсм|qwer|wert|asdf|sdfg|zxcv|hjkl)/.test(t)) return true; // клавиатурный ряд
    const ws = words(t);
    const vowels = /[аеёиоуыэюяaeiouy]/;
    const longNoVowel = ws.filter((w) => w.length >= 5 && !vowels.test(w)).length;
    const consonantRun = ws.some((w) => /[бвгджзйклмнпрстфхцчшщbcdfghjklmnpqrstvwxz]{6,}/.test(w));
    if (consonantRun) return true;
    if (ws.length && longNoVowel / ws.length > 0.3) return true;
    return false;
  }

  function normalizeTelegram(value) {
    let v = value.trim();
    v = v.replace(/^https?:\/\/(www\.)?(t\.me|telegram\.me)\//i, '').replace(/^@/, '');
    return v;
  }

  function validate(data) {
    if (!data.name.trim() || !data.telegram.trim() || !data.message.trim()) {
      const field = !data.name.trim() ? 'name' : !data.telegram.trim() ? 'telegram' : 'message';
      return { error: 'empty', field };
    }
    if (isRude(data.name) || isRude(data.message)) {
      return { error: 'rude', field: isRude(data.message) ? 'message' : 'name' };
    }
    const tg = normalizeTelegram(data.telegram);
    const phone = /^\+?[\d\s()-]{7,20}$/.test(data.telegram.trim());
    if (!phone && !/^[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(tg)) return { error: 'badTelegram', field: 'telegram' };
    if (isGibberish(data.message)) return { error: 'gibberish', field: 'message' };
    if (isGibberish(data.name)) return { error: 'gibberish', field: 'name' };
    return null;
  }

  async function sendToTelegram(data) {
    const isLocal = location.protocol === 'file:' || ['localhost', '127.0.0.1', ''].includes(location.hostname);
    if (isLocal) {
      // на компьютере функции Netlify нет — показываем, как всё будет работать
      console.info('[демо] письмо не отправлено, это локальная проверка:', data);
      await wait(700);
      return;
    }
    // страницы сайта живут на GitHub Pages, а «почтальон» — на Netlify, поэтому адрес полный
    const res = await fetch('https://kanykei-portfolio.netlify.app/.netlify/functions/send-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`Ошибка ${res.status}`);
  }

  function renderForm(variant) {
    const F = SITE.form;
    const field = (name, multiline) => {
      const control = multiline
        ? el('textarea', { name, rows: '4', placeholder: F[name].placeholder, maxlength: '1500' })
        : el('input', { name, type: 'text', placeholder: F[name].placeholder, maxlength: name === 'telegram' ? '64' : '80',
          autocomplete: name === 'name' ? 'name' : 'off' });
      return el('label', { class: 'field', 'data-field': name }, F[name].label, control);
    };

    const status = el('p', { class: 'form__status', role: 'status' });
    const submit = el('button', { class: 'btn', type: 'submit', text: F.submit });
    const form = el('form', { class: `form form--${variant}`, novalidate: true },
      field('name'), field('telegram'), field('message', true),
      el('input', { class: 'hp', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' }),
      submit, status);

    const input = (n) => form.elements.namedItem(n);
    const clearError = () => {
      form.querySelectorAll('.field.is-error').forEach((f) => f.classList.remove('is-error'));
      if (status.textContent && !status.classList.contains('is-ok')) status.textContent = '';
      if (current) setPose(SCREENS[current].pose);
    };
    form.addEventListener('input', clearError);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {
        name: input('name').value,
        telegram: input('telegram').value,
        message: input('message').value,
        source: variant === 'special' ? 'Особенный запрос' : 'Контакты',
      };
      if (input('website').value) return; // бот заполнил скрытое поле — тихо игнорируем

      const problem = validate(data);
      if (problem) {
        form.querySelectorAll('.field').forEach((f) => f.classList.toggle('is-error', f.dataset.field === problem.field));
        status.classList.remove('is-ok');
        status.textContent = F[problem.error];
        setPose('oops');
        input(problem.field).focus({ preventScroll: true });
        return;
      }

      submit.disabled = true;
      submit.textContent = F.sending;
      try {
        await sendToTelegram({ ...data, telegram: normalizeTelegram(data.telegram) });
        status.classList.add('is-ok');
        status.textContent = F.success;
        form.querySelectorAll('input, textarea, button').forEach((c) => { c.disabled = true; });
        submit.textContent = F.sent;
        setPose('heart');
        if (window.FX) FX.confetti(submit);
        await wait(2800);
        restart();
      } catch (err) {
        console.error(err);
        submit.disabled = false;
        submit.textContent = F.submit;
        status.classList.remove('is-ok');
        status.textContent = F.failed;
      }
    });

    const msg = addMessage(form, { wide: true });
    msg.classList.add('msg--form');
    return msg;
  }

  /* ---------- варианты ответа ---------- */
  function renderOptions(options) {
    optionsEl.replaceChildren(...options.map((o) => {
      const target = o.to === 'back' ? null : SCREENS[o.to];
      const plain = o.to === 'back' || o.to === 'start';
      return el('button', {
        class: `opt${plain ? ' opt--plain' : ''}`,
        type: 'button',
        style: target && !plain ? `--c:${target.color}` : null,
        text: o.label,
        onclick: () => choose(o),
      });
    }));
  }

  function choose(option) {
    if (busy) return;
    go(option.to, option.label);
  }

  /* ---------- страницы ----------
     Каждый сценарий — отдельная страница: при переходе лента плавно
     уходит, появляется новая. Уходя вперёд, сохраняем текущую страницу
     целиком (сообщения, галереи, введённый текст), чтобы «Назад»
     вернул её такой же, без повторного «печатания». */
  const chatEl = $('.chat');

  function savePage() {
    // запоминаем, на какой картинке остановились галереи
    const tracks = [...feed.querySelectorAll('.gallery__track, .grid3')].map((t) => [t, t.scrollLeft]);
    return { id: current, nodes: [...feed.childNodes], scroll: window.scrollY, tracks };
  }

  function restoreTracks(tracks) {
    tracks.forEach(([t, left]) => { t.scrollLeft = left; });
  }

  async function leavePage() {
    document.querySelectorAll('.phone video').forEach((v) => v.pause());
    if (!feed.childNodes.length) return;
    chatEl.classList.remove('is-entering');
    chatEl.classList.add('is-leaving');
    await wait(260);
  }

  function enterPage() {
    chatEl.classList.remove('is-leaving');
    chatEl.classList.add('is-entering');
  }
  // убираем класс, только когда закончилась анимация самой страницы, а не сообщений внутри
  chatEl.addEventListener('animationend', (e) => {
    if (e.target === chatEl) chatEl.classList.remove('is-entering');
  });

  /* ---------- переходы ---------- */
  async function go(to, userLabel) {
    busy = true;
    const myRun = ++runId;
    optionsEl.replaceChildren();

    let target = to;
    let saved = null;
    if (to === 'back') {
      saved = history.pop() || null;
      target = saved ? saved.id : 'start';
    } else if (to === 'start') {
      history = [];
    } else if (current) {
      history.push(savePage());
    }

    await leavePage();
    if (myRun !== runId) return;

    feed.replaceChildren();
    current = target;
    const screen = SCREENS[target];
    setScene(screen);

    // возвращаемся на сохранённую страницу — показываем её сразу, как была
    if (saved) {
      feed.append(...saved.nodes);
      restoreTracks(saved.tracks);
      renderOptions(screen.options);
      window.scrollTo({ top: saved.scroll, behavior: 'instant' });
      enterPage();
      busy = false;
      return;
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    enterPage();

    // новая страница начинается с выбранного ответа — так понятно, куда пришли
    if (userLabel && to !== 'back' && to !== 'start') addMessage(userLabel, { who: 'user' });

    for (const item of screen.say) {
      await typing(typingTime(item));
      if (myRun !== runId) return;
      if (typeof item === 'string') addMessage(item);
      else renderBlock(item);
      await wait(120);
    }

    if (myRun !== runId) return;
    renderOptions(screen.options);
    busy = false;
  }

  function restart() {
    runId++;
    busy = false;
    history = [];
    go('start');
  }

  $('#logo').addEventListener('click', restart);

  go('start');
})();
