/* =========================================================
   CONTENT.JS — все тексты сайта в одном месте.
   Хочешь поменять слово — меняй здесь, логику трогать не нужно.
   ========================================================= */

window.SITE = {
  name: 'Каныкей',
  telegram: 'kanykei_anarbaeva',

  // позы мини-я
  poses: {
    base:     'images/avatar/mini-ya-01-base.webp',
    hello:    'images/avatar/mini-ya-02-hello.webp',
    works:    'images/avatar/mini-ya-03-works.webp',
    contacts: 'images/avatar/mini-ya-04-contacts.webp',
    thinking: 'images/avatar/mini-ya-05-thinking.webp',
    heart:    'images/avatar/mini-ya-06-heart.webp',
    oops:     'images/avatar/mini-ya-07-oops.webp',
    down:     'images/avatar/mini-ya-08-down.webp',   // показываю вниз — вместо works на телефоне вертикально
  },

  // растровые вырезки (place: 'bottom' — стоит рядом, 'hang' — висит сверху)
  objects: {
    laptop:    { src: 'images/objects/laptop.webp',    place: 'bottom', alt: 'Ноутбук' },
    bulb:      { src: 'images/objects/bulb.webp',      place: 'bottom', alt: 'Лампочка' },
    clapper:   { src: 'images/objects/clapper-base.webp',  place: 'bottom', alt: 'Хлопушка' },
    megaphone: { src: 'images/objects/megaphone-base.webp',place: 'bottom', alt: 'Громкоговоритель' },
    phone:     { src: 'images/objects/phone.webp',     place: 'hang',   alt: 'Телефонная трубка' },
  },

  // тексты формы
  form: {
    name:        { label: 'Как тебя зовут?', placeholder: 'Твоё имя' },
    telegram:    { label: 'Твой Telegram',   placeholder: '@username' },
    message:     { label: 'Твоё сообщение',  placeholder: 'Расскажи, что нужно' },
    submit:      'Отправить',
    sending:     'Отправляю…',
    sent:        'Отправлено ✓',
    success:     'Ура, письмо у меня! Скоро отвечу.',
    empty:       'Упс! Здесь пока пусто. Напишешь пару слов?',
    gibberish:   'Упс! Кажется, по клавиатуре прошёлся кот. Попробуешь ещё раз?',
    rude:        'Упс! Давай общаться по-доброму. Перефразируешь?',
    badTelegram: 'Упс! Кажется, ник в Telegram записан не так. Например: @username',
    failed:      'Не получилось отправить. Напиши мне напрямую в Telegram — я на связи!',
  },
};

/* ---------------------------------------------------------
   ЭКРАНЫ ЧАТА
   say: что говорит Каныкей (строка = облачко чата;
        объект = особый блок: block, list, chips, steps, works, form, tg)
   options: кнопки ответа; to: 'back' = назад, откуда пришли
   --------------------------------------------------------- */
window.SCREENS = {
  start: {
    pose: 'hello',
    color: '#F055A5',
    // слева: сердце сверху, звезда ниже; справа: звезда сверху, сердце ниже
    stickers: [['heart', '#F055A5'], ['star', '#FABE37'], ['star', '#7A88FE'], ['heart', '#CCD537']],
    say: [
      'Привет! Я Каныкей.',
      'AI-креатор: придумываю и делаю сайты, дизайн и видео, а ИИ — мой главный напарник.',
      'Длинные тексты читать не придётся: выбери, что тебе интересно, и я всё покажу.',
    ],
    options: [
      { label: 'Все работы сразу',        to: 'all' },
      { label: 'Хочу сайт',               to: 'sites' },
      { label: 'Нужен дизайн',            to: 'design' },
      { label: 'Покажи видео с ИИ',       to: 'video' },
      { label: 'У меня особенный запрос', to: 'special' },
      { label: 'Расскажи о себе',         to: 'about' },
    ],
  },

  about: {
    pose: 'base',
    color: '#BFDFF2',
    // та же расстановка, что на главной, но другие цвета палитры
    stickers: [['heart', '#BFDFF2'], ['question', '#F055A5'], ['question', '#CCD537'], ['heart', '#FABE37']],
    say: [
      { type: 'block', title: 'Кто я',
        text: 'Я начинающий AI-креатор из Кыргызстана. Люблю необычные задачи и креативные решения. Работаю в трёх направлениях: сайты, дизайн и ИИ-контент. Пробую новое и довожу смелые идеи до готовых вещей. На курс по ИИ я пришла, чтобы дать волю фантазии, делать креативное и полезное и идти в ногу со временем — ИИ для этого мощный инструмент.' },
      { type: 'list', title: 'Чему я научилась',
        text: 'На курсе по ИИ я поняла главное: нейросеть — не волшебная кнопка, а напарник, с которым нужно уметь договориться. Теперь я умею:',
        items: [
          'ставить ИИ задачи так, чтобы получался нужный результат',
          'работать с документами, данными и deep research',
          'делать сайты на HTML, CSS и JavaScript',
          'создавать дизайн в Figma и с нейросетями',
          'генерировать и монтировать видео',
          'проходить путь от идеи до готового проекта',
        ] },
      { type: 'chips', title: 'Мои инструменты',
        items: ['ChatGPT', 'Claude', 'Gemini', 'Google Flow', 'Lovable', 'Figma', 'VS Code', 'CapCut'] },
      { type: 'steps', title: 'Как я работаю',
        items: [
          'Слушаю: что нужно и для кого.',
          'Придумываю идею, план и пару неожиданных ходов.',
          'Создаю вместе с ИИ.',
          'Докручиваю детали, пока не станет «вау».',
          'Отдаю готовое.',
        ] },
    ],
    options: [
      { label: 'Сайты',      to: 'sites' },
      { label: 'Дизайн',     to: 'design' },
      { label: 'ИИ-контент', to: 'video' },
      { label: 'Все работы', to: 'all' },
      { label: 'В начало',   to: 'start' },
    ],
  },

  // все работы на одной странице — для тех, кто хочет посмотреть портфолио сразу, без диалога
  all: {
    pose: 'works',
    color: '#F055A5',
    stickers: [['heart', '#F055A5'], ['star', '#FABE37'], ['star', '#7A88FE'], ['heart', '#CCD537']],
    say: [
      'Вот все мои работы сразу — листай!',
      'Сначала сайты:',
      { type: 'works', items: ['jojo', 'rokky', 'bloom'] },
      'Дизайн:',
      { type: 'works', items: ['bookworm', 'wb'] },
      'И видео, созданные с нейросетями:',
      { type: 'works', items: ['coffee', 'nostalgia', 'newyear'] },
      'Понравилось? Сайт, дизайн или видео — напиши, и обсудим твою задачу!',
    ],
    options: [
      { label: 'Да, давай!', to: 'contacts' },
      { label: 'Назад',      to: 'back' },
    ],
  },

  sites: {
    pose: 'works',
    color: '#7A88FE',
    object: 'laptop',
    stickers: [['star', '#7A88FE'], ['sparkle', '#7A88FE']],
    say: [
      'Сайты — моя любимая головоломка. Смотри, что получилось!',
      { type: 'works', items: ['jojo', 'rokky', 'bloom'] },
      'Хочешь свой сайт? Лендинг, портфолио или полезный веб-сервис — придумаю и соберу. Обсудим?',
    ],
    options: [
      { label: 'Да, давай!', to: 'contacts' },
      { label: 'Назад',      to: 'back' },
    ],
  },

  design: {
    pose: 'works',
    color: '#FABE37',
    object: 'bulb',
    stickers: [['star', '#FABE37'], ['sparkle', '#FABE37']],
    say: [
      'Здесь я придумываю, как вещи выглядят и ощущаются.',
      { type: 'works', items: ['bookworm', 'wb'] },
      'Нужен дизайн? Концепция бренда, карточки для маркетплейсов или визуал для соцсетей. Обсудим?',
    ],
    options: [
      { label: 'Да, давай!', to: 'contacts' },
      { label: 'Назад',      to: 'back' },
    ],
  },

  video: {
    pose: 'works',
    color: '#FF9B28',
    object: 'clapper',
    stickers: [['star', '#FF9B28'], ['sparkle', '#FF9B28']],
    say: [
      'Эти видео я создала с нейросетями — от идеи до монтажа.',
      { type: 'works', items: ['coffee', 'nostalgia', 'newyear'] },
      'Хочешь видео для бизнеса или соцсетей? Придумаю идею, сгенерирую и смонтирую. Обсудим?',
    ],
    options: [
      { label: 'Да, давай!', to: 'contacts' },
      { label: 'Назад',      to: 'back' },
    ],
  },

  special: {
    pose: 'thinking',
    color: '#CCD537',
    object: 'megaphone',
    stickers: [['star', '#CCD537'], ['sparkle', '#CCD537']],
    say: [
      'Особенный запрос? Обожаю такие! Напиши — обсудим.',
      { type: 'form', variant: 'special' },
      { type: 'tg' },
    ],
    options: [
      { label: 'Назад', to: 'back' },
    ],
  },

  contacts: {
    pose: 'contacts',
    color: '#F055A5',
    object: 'phone',
    stickers: [['heart', '#F055A5'], ['sparkle', '#F055A5']],
    say: [
      'Напиши мне прямо здесь — сообщение сразу прилетит мне в Telegram.',
      { type: 'form', variant: 'contacts' },
      { type: 'tg' },
    ],
    options: [
      { label: 'Назад', to: 'back' },
    ],
  },
};

/* ---------------------------------------------------------
   РАБОТЫ
   kind: site | soon | gallery | grid | video
   --------------------------------------------------------- */
window.WORKS = {
  jojo: {
    kind: 'site',
    title: 'JoJo',
    tag: 'To-do list',
    images: [
      { src: 'images/works/jojo-1.webp', alt: 'JoJo: список задач и целое яйцо' },
      { src: 'images/works/jojo-2.webp', alt: 'JoJo: задачи выполняются, яйцо треснуло' },
      { src: 'images/works/jojo-3.webp', alt: 'JoJo: все задачи выполнены, цыплёнок вылупился' },
    ],
    text: 'To-do list, где цыплёнок JoJo вылупляется из яйца, пока ты выполняешь задачи. Помогает не терять фокус за ноутбуком через тёплую мотивацию, а не давление.',
    highlight: { label: 'Фишка', text: 'Яйцо трескается по мере выполнения задач, а в финале цыплёнок вылупляется с анимацией. Есть заметки и тёмная тема.' },
    tools: ['Figma', 'Claude', 'VS Code', 'HTML · CSS · JS'],
    links: [
      { label: 'Открыть сайт',  url: 'https://kanykeianarbaeva.github.io/jojo.github.io/' },
      { label: 'Код на GitHub', url: 'https://github.com/kanykeianarbaeva/jojo.github.io' },
    ],
  },

  rokky: {
    kind: 'site',
    title: 'Рокки',
    tag: 'Pomodoro-таймер',
    images: [
      { src: 'images/works/rokky-1.webp', alt: 'Рокки ждёт начала работы' },
      { src: 'images/works/rokky-2.webp', alt: 'Рокки учится вместе с тобой, идёт таймер' },
      { src: 'images/works/rokky-3.webp', alt: 'Награда за задачу: новый друг-динозавр' },
      { src: 'images/works/rokky-4.webp', alt: 'Коллекция динозавров' },
    ],
    text: 'Pomodoro-таймер с пиксельным динозавриком Рокки. Он учится вместе с тобой, отдыхает на перерывах, а за каждую выполненную задачу дарит нового друга в коллекцию. Если сложно начать, жми «Ask Rokky», и он поможет разбить задачу на шаги.',
    highlight: { label: 'Чем горжусь', text: 'Визуальной и логической частью: от пиксельных динозавров до системы наград.' },
    tools: ['Lovable'],
    links: [
      { label: 'Открыть сайт',  url: 'https://rokky-your-digital-friend.lovable.app' },
      { label: 'Код на GitHub', url: 'https://github.com/kanykeianarbaeva/rokky-your-digital-friend' },
    ],
  },

  bloom: {
    kind: 'soon',
    title: 'Bloom',
    tag: 'Скоро',
    image: { src: 'images/works/bloom-soon.webp', alt: 'Размытое превью проекта Bloom' },
    text: 'Bloom — твоё безопасное пространство. Цифровой дневник и трекер настроения в виде уютного рабочего стола, где каждый предмет ведёт в свой раздел.',
  },

  bookworm: {
    kind: 'gallery',
    title: 'Bookworm',
    tag: 'Айдентика книжного клуба',
    ratio: '2 / 1',
    images: [
      { src: 'images/works/bookworm-1.webp', alt: 'Логотип BOOKWORM — Garden Book Club' },
      { src: 'images/works/bookworm-2.webp', alt: 'Знак: очки из букв OO' },
      { src: 'images/works/bookworm-3.webp', alt: 'Палитра Bookworm' },
    ],
    palette: ['#641C2D', '#421117', '#FAF6EE', '#68705A', '#B08D57', '#282321'],
    text: 'Айдентика для моего книжного клуба Bookworm. Буквы «OO» в названии превращаются в очки книжного червячка, а тёплая винная палитра с оливковым и золотым создаёт уют, как вечер с книгой.',
    highlight: { label: 'Чем горжусь', text: 'Идею с очками в слове я придумала сама — и получилось стильно.' },
    tools: ['Figma'],
  },

  wb: {
    kind: 'grid',
    title: 'Карточки для Wildberries',
    tag: 'Дизайн для маркетплейса',
    images: [
      { src: 'images/works/wb-1.webp', alt: 'Карточка сумки INSIDE OUT' },
      { src: 'images/works/wb-2.webp', alt: 'Карточка многоразового стакана: дом, офис, парк' },
      { src: 'images/works/wb-3.webp', alt: 'Карточка косметички «Розовый леопард»' },
    ],
    text: 'Чаще всего это редизайн карточек, которые, на мой взгляд, не продавали: я переосмысливаю подачу — сильная обложка, понятные выгоды и сценарии использования, единый стиль.',
    highlight: { label: 'Чем горжусь', text: 'Карточки минималистичные, но цепляющие и продающие — и отвечают на все вопросы покупателя.' },
    tools: ['Figma', 'ChatGPT'],
    links: [{ label: 'Больше карточек в Telegram', url: 'https://t.me/kanykei_anarbaeva_teasers' }],
  },

  coffee: {
    kind: 'video',
    title: 'Garden',
    tag: 'Рилс для инклюзивной кофейни',
    video: 'videos/video-coffee.mp4',
    poster: 'images/works/video-coffee-poster.webp',
    text: 'Рилс для Garden — инклюзивной кофейни в Караколе, где работают люди с инвалидностью. История глазами мамы, которой двенадцать лет назад сказали, что её сын безнадёжен. Это наш реальный проект и моё первое ИИ-видео.',
    highlight: { label: 'Чем горжусь', text: 'Видео получилось глубоким, со смыслом, который знаком многим в нашем сообществе.' },
    tools: ['ChatGPT', 'Google Flow'],
    links: [],
  },

  nostalgia: {
    kind: 'video',
    title: 'Ностальгия',
    tag: 'Видео про детство',
    video: 'videos/video-nostalgia.mp4',
    poster: 'images/works/video-nostalgia-poster.webp',
    text: 'Видео про детство и ностальгию: ковёр на стене, хрусталь в серванте, старый будильник и кухня, куда сейчас хочется прибежать с первого раза. Для всех, кто вырос на постсоветском пространстве и узнает здесь свой дом.',
    highlight: { label: 'Чем горжусь', text: 'Эстетикой камеры и тем, как реалистично получились предметы.' },
    tools: ['ChatGPT', 'Google Flow'],
    links: [{ label: 'Смотреть в Instagram', url: 'https://www.instagram.com/p/Dg-CZlFtL3D/' }],
  },

  newyear: {
    kind: 'video',
    title: 'Новый год',
    tag: 'Праздничное видео',
    video: 'videos/video-newyear.mp4',
    poster: 'images/works/video-newyear-poster.webp',
    text: 'Новогоднее видео: от 22:47 до полуночи через ёлочный шар, мандарины, подарки и свечу. Его задача — пробудить то самое предновогоднее настроение.',
    highlight: { label: 'Чем горжусь', text: 'Атмосферой и визуальной частью.' },
    tools: ['ChatGPT', 'Google Flow'],
    links: [{ label: 'Смотреть в Instagram', url: 'https://www.instagram.com/p/DhLEwDrg-x4/' }],
  },
};
