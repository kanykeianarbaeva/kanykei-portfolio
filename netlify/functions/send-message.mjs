/* =========================================================
   Netlify Function «send-message» — почтальон формы.
   Сайт присылает сюда письмо (имя, Telegram, сообщение),
   а функция пересылает его Каныкей в Telegram через бота.

   Секреты НЕ хранятся в коде. Их вписывают в настройках Netlify
   (Project configuration → Environment variables):
     TELEGRAM_BOT_TOKEN — токен бота от @BotFather
     TELEGRAM_CHAT_ID   — твой chat id от @userinfobot
   ========================================================= */

const LIMITS = { name: 80, telegram: 64, message: 1500 };

// письма принимаем только с наших страниц:
// GitHub Pages (основной адрес сайта) и Netlify (сам «почтальон» и бесплатные предпросмотры)
const NETLIFY_HOST = 'kanykei-portfolio.netlify.app';
const PAGES_HOST = 'kanykeianarbaeva.github.io';

function allowedOrigin(req) {
  const origin = req.headers.get('origin') || req.headers.get('referer') || '';
  try {
    const url = new URL(origin);
    const host = url.hostname;
    if (host === PAGES_HOST || host === NETLIFY_HOST || host.endsWith(`--${NETLIFY_HOST}`)) return url.origin;
  } catch { /* нет адреса — не наш сайт */ }
  return null;
}

// разрешение браузеру отправлять письмо с другого адреса (GitHub Pages → Netlify)
const cors = (origin) => (origin ? {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  'Vary': 'Origin',
} : { 'Vary': 'Origin' });

const reply = (status, body, origin) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors(origin) },
  });

const clean = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

export default async (req) => {
  const origin = allowedOrigin(req);

  // браузер сначала «спрашивает разрешения» (OPTIONS), потом отправляет письмо (POST)
  if (req.method === 'OPTIONS') return new Response(null, { status: origin ? 204 : 403, headers: cors(origin) });
  if (req.method !== 'POST') return reply(405, { ok: false, error: 'method' }, origin);
  if (!origin) return reply(403, { ok: false, error: 'origin' }, null);

  let data;
  try { data = await req.json(); } catch { return reply(400, { ok: false, error: 'json' }, origin); }

  const name = clean(data.name, LIMITS.name);
  const telegram = clean(data.telegram, LIMITS.telegram);
  // в сообщении сохраняем переносы строк, убираем только лишние пробелы по краям
  const message = String(data.message ?? '').trim().slice(0, LIMITS.message);
  const source = data.source === 'Особенный запрос' ? 'Особенный запрос' : 'Контакты';

  if (!name || !telegram || message.length < 2) return reply(400, { ok: false, error: 'empty' }, origin);

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error('Не заданы TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID в настройках Netlify');
    return reply(500, { ok: false, error: 'config' }, origin);
  }

  // ник превращаем в ссылку, чтобы ответить в одно касание
  const nick = telegram.replace(/^https?:\/\/t\.me\//i, '').replace(/^@/, '');
  const contact = /^[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(nick) ? `@${nick} (t.me/${nick})` : telegram;

  const text = [
    `💌 Новое письмо с сайта — ${source}`,
    '',
    `Имя: ${name}`,
    `Telegram: ${contact}`,
    '',
    'Сообщение:',
    message,
  ].join('\n');

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // обычный текст без разметки: что бы ни написал посетитель, сообщение не «сломается»
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    });
    if (!tg.ok) {
      // в журнал пишем только код ошибки — без токена
      console.error('Telegram ответил ошибкой', tg.status, await tg.text());
      return reply(502, { ok: false, error: 'telegram' }, origin);
    }
  } catch (err) {
    console.error('Не удалось связаться с Telegram', err.message);
    return reply(502, { ok: false, error: 'network' }, origin);
  }

  return reply(200, { ok: true }, origin);
};
