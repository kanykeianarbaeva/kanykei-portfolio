/* =========================================================
   «Фишки» и анимации, которым нужен JavaScript (шаг 5).
   chat.js вызывает:
     FX.object(key, wrapper) — оживить предмет сцены;
     FX.confetti()           — конфетти после отправки письма.
   Стили — в css/anim.css.
   ========================================================= */
window.FX = (() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  }

  function layerImg(src, cls, under) {
    const img = document.createElement('img');
    img.src = src;
    img.alt = '';
    img.className = `fx-layer ${under ? 'fx-under' : 'fx-over'} ${cls}`;
    img.setAttribute('aria-hidden', 'true');
    return img;
  }

  /* ---------- ноутбук: код на экране ---------- */
  // углы экрана на картинке laptop.webp (796×800): ЛВ, ПВ, ПН, ЛН
  const SCREEN = '66,213 530,180 546,467 101,527';
  // строки кода: [отступ, ширина, цвет] — в координатах «плоскости экрана» 468×318
  const CODE = [
    [34, 120, '#FABE37'], [34, 210, '#FFFFFF'],
    [62, 150, '#CCD537'], [62, 230, '#FFFFFF'],
    [62, 110, '#F055A5'], [34, 170, '#FFFFFF'],
    [34, 90, '#FABE37'],
  ];

  function laptopCode() {
    const svg = svgEl('svg', { viewBox: '0 0 796 800', class: 'fx-layer fx-over fx-code', 'aria-hidden': 'true' });
    const screen = svgEl('g', { class: 'fx-code__screen' });
    screen.append(svgEl('polygon', { points: SCREEN, fill: '#7B89FD' }));
    // наклон строк повторяет наклон экрана ноутбука
    const plane = svgEl('g', { transform: 'matrix(1 -0.0726 0.11 1 64 211)' });
    CODE.forEach(([x, w, color], i) => {
      const line = svgEl('rect', {
        x, y: 46 + i * 34, width: w, height: 16, rx: 8, fill: color, class: 'fx-code__line',
      });
      line.style.setProperty('--i', i);
      plane.append(line);
    });
    screen.append(plane);
    svg.append(screen);
    return svg;
  }

  /* ---------- предмет сцены ---------- */
  function object(key, wrapper) {
    wrapper.querySelectorAll('.fx-layer, .fx-glow').forEach((n) => n.remove());
    if (key === 'laptop') wrapper.append(laptopCode());
    if (key === 'bulb') {
      const glow = document.createElement('span');
      glow.className = 'fx-glow fx-over';
      glow.style.zIndex = 2;
      wrapper.append(glow);
    }
    if (key === 'megaphone') wrapper.append(layerImg('images/objects/megaphone-bolts.webp', 'fx-bolts', false));
    // планка хлопушки лежит ПОД уголком с винтами
    if (key === 'clapper') wrapper.prepend(layerImg('images/objects/clapper-arm.webp', 'fx-arm', true));
  }

  /* ---------- конфетти: падает сверху по всему экрану ---------- */
  const COLORS = ['#F055A5', '#FABE37', '#7A88FE', '#CCD537', '#FF9B28', '#BFDFF2'];
  const HEART = 'M50 88 14 60 4 34 12 12 32 6 50 22 68 6 88 12 96 34 86 60Z';
  const STAR = 'M50 4 61 38 96 38 68 59 78 94 50 73 22 94 32 59 4 38 39 38Z';

  function confetti() {
    if (reduceMotion) return;
    const layer = document.createElement('div');
    layer.className = 'fx-confetti';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);

    const N = Math.round(Math.min(70, Math.max(36, innerWidth / 22)));   // на телефоне меньше, на ноутбуке больше
    let left = N;
    for (let i = 0; i < N; i++) {
      const piece = document.createElement('span');
      piece.className = 'fx-confetti__piece';
      piece.style.left = `${Math.random() * 100}%`;
      const svg = svgEl('svg', { viewBox: '0 0 100 100' });
      svg.append(svgEl('path', {
        d: i % 3 === 0 ? STAR : HEART, fill: COLORS[i % COLORS.length],
        stroke: '#fff', 'stroke-width': 8, 'stroke-linejoin': 'round', 'paint-order': 'stroke',
      }));
      piece.append(svg);
      layer.append(piece);

      const fall = innerHeight + 60;
      const sway = (Math.random() < .5 ? -1 : 1) * (20 + Math.random() * 40);   // покачивание, как у листика
      const spin = (Math.random() < .5 ? -1 : 1) * (180 + Math.random() * 360);
      const size = .7 + Math.random() * .6;
      piece.animate([
        { transform: `translate(0, 0) rotate(0deg) scale(${size})`, opacity: 1 },
        { transform: `translate(${sway}px, ${fall * .35}px) rotate(${spin * .35}deg) scale(${size})`, offset: .35 },
        { transform: `translate(${-sway * .6}px, ${fall * .7}px) rotate(${spin * .7}deg) scale(${size})`, opacity: 1, offset: .7 },
        { transform: `translate(${sway * .4}px, ${fall}px) rotate(${spin}deg) scale(${size})`, opacity: .2 },
      ], {
        duration: 2200 + Math.random() * 1300,
        delay: Math.random() * 700,
        easing: 'linear',
        fill: 'both',
      }).finished.then(() => { if (--left === 0) layer.remove(); });
    }
  }

  return { object, confetti };
})();
