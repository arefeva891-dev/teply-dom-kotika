const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const UPLOADS_DIR = path.join(ROOT, 'uploads');
const DATA_DIR = path.join(ROOT, 'data');
const DB_FILE = fs.existsSync(path.join(PUBLIC_DIR, '..', 'data', 'db.json'))
  ? path.join(DATA_DIR, 'db.json')
  : fs.existsSync(path.join(ROOT, 'db.json'))
    ? path.join(ROOT, 'db.json')
    : path.join(DATA_DIR, 'db.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

const INITIAL_DB = {
  posts: [
    {
      id: 'post-ryzhik-home',
      author: 'Алина Пешкова',
      location: 'Советский р-н, Воронеж (у ВГУ)',
      title: 'Первый деревянный домик «Рыжик» у Студгородка ВГУ',
      description: 'Собрали из обрезков фанеры и брусков, которые нам бесплатно отдали на Авито после ремонта! Утеплили пеноплексом 4 см, обшили крышу рубероидом, повесили мягкие полосы ПВХ и насыпали сухую солому. Рыжик заселился буквально в первый же вечер — теперь спит в тепле!',
      shelterType: 'wood',
      mediaUrl: '/images/hero-cat-house.jpg',
      mediaType: 'image',
      catMovedIn: true,
      likes: 24,
      createdAt: '2026-12-20T14:30:00.000Z',
      comments: [
        {
          id: 'c-1',
          author: 'Софья Анистратенко',
          avatar: '😺',
          text: 'Какой уютный рыжик! Солома внутри осталась полностью сухой даже после вчерашнего снегопада.',
          createdAt: '2026-12-20T16:10:00.000Z'
        },
        {
          id: 'c-2',
          author: 'Марина, ВГУ',
          avatar: '🐾',
          text: 'Спасибо вам огромное! Скинула ссылку одногруппникам, сделаем такой же на следующей неделе.',
          createdAt: '2026-12-21T09:15:00.000Z'
        }
      ]
    },
    {
      id: 'post-calico-box',
      author: 'Софья Анистратенко',
      location: 'Центральный р-н, Воронеж',
      title: 'Термобокс из пластикового бака за 35 минут',
      description: 'Идеальный вариант для новичков! Пластиковый контейнер на 100 литров забрали бесплатно на Авито, утеплили изнутри остатками пеноплекса, сделали смещенный вход с прозрачной шторкой и поставили на 2 кирпича, чтобы дно не тянуло холодом. Кошечка уже оценила сухую солому!',
      shelterType: 'plastic',
      mediaUrl: '/images/card-plastic-box.jpg',
      mediaType: 'image',
      catMovedIn: true,
      likes: 31,
      createdAt: '2026-12-22T11:00:00.000Z',
      comments: [
        {
          id: 'c-3',
          author: 'Дмитрий',
          avatar: '🐱',
          text: 'Ого, реально за полчаса собирается! Подскажите, скотч обычный или армированный лучше брать?',
          createdAt: '2026-12-22T13:40:00.000Z'
        },
        {
          id: 'c-4',
          author: 'Софья Анистратенко',
          avatar: '😺',
          text: 'Дмитрий, лучше армированный (сантехнический) или обшить сверху плотной пленкой — он мороза и влаги вообще не боится!',
          createdAt: '2026-12-22T14:05:00.000Z'
        }
      ]
    },
    {
      id: 'post-workshop-vsu',
      author: 'Волонтеры ФФП ВГУ',
      location: 'ФФП ВГУ, Воронеж',
      title: 'Сборка партии домиков на мастер-классе в университете',
      description: 'Вчера с первокурсниками и второкурсниками ФФП ВГУ собрали сразу 3 уютных домика из обрезков OSB и вагонки, которые передала мебельная мастерская. Ушло меньше часа на каждый! Делимся атмосферой и напоминаем: проверяйте, чтобы внутри не торчали саморезы.',
      shelterType: 'wood',
      mediaUrl: '/images/card-diy-workshop.jpg',
      mediaType: 'image',
      catMovedIn: false,
      likes: 19,
      createdAt: '2026-12-24T17:20:00.000Z',
      comments: [
        {
          id: 'c-5',
          author: 'Катя (2 курс)',
          avatar: '🧡',
          text: 'Было очень душевно! Оказывается, сделать теплый дом коту своими руками совсем не страшно и не дорого.',
          createdAt: '2026-12-24T18:00:00.000Z'
        }
      ]
    }
  ],
  tips: [
    {
      id: 'tip-1',
      author: 'Пешкова Алина (ФФП ВГУ)',
      category: 'Тепло и солома',
      title: 'Почему НЕЛЬЗЯ класть внутрь старые пледы, куртки и полотенца',
      text: 'Ткань впитывает влагу с кошачьих лап и конденсат, отсыревает и за одну ночь на морозе превращается в ледяную корку. Единственная правильная зимняя подстилка — сухая натуральная солома: она полая внутри, не впитывает воду и держит тепло тела кошки!',
      helpful: 28,
      createdAt: '2026-12-18T10:00:00.000Z'
    },
    {
      id: 'tip-2',
      author: 'Анистратенко Софья (ФФП ВГУ)',
      category: 'Авито и материалы',
      title: 'Как найти бесплатные материалы на Авито за 1–2 дня',
      text: 'Поставьте фильтр «Бесплатно» / «Отдам даром» в радиусе +15 км по Воронежу и сохраните 5 запросов: «обрезки фанеры», «остатки OSB», «пластиковый бак», «остатки пеноплекса», «поддоны». Включите уведомления — хорошие остатки забирают за пару часов!',
      helpful: 24,
      createdAt: '2026-12-19T12:30:00.000Z'
    },
    {
      id: 'tip-3',
      author: 'Елена, куратор кошек (Коминтерновский р-н)',
      category: 'Как приучить котика',
      title: 'Щепотка кошачьей мяты и «вкусный след» к входу',
      text: 'Чтобы пугливый котенок быстрее понял, что внутри безопасно и тепло, положите у самого входа 3–4 кусочка корма, а внутрь на солому добавьте щепотку сушеной кошачьей мяты или валерианы (только чуть-чуть, чтобы не пачкать подстилку).',
      helpful: 19,
      createdAt: '2026-12-21T15:00:00.000Z'
    },
    {
      id: 'tip-4',
      author: 'Игорь, студент ВГУ',
      category: 'Где поставить',
      title: 'Выбирайте тихий угол и обязательно приподнимайте дно',
      text: 'Ставьте домик на 2 кирпича или бруска (5–10 см над землей), входом к стене или кустам, чтобы ветер не задувал внутрь. Избегайте детских площадок и обочин дорог, а на домик приклейте аккуратную табличку с QR-кодом — дворники и прохожие относятся с уважением!',
      helpful: 16,
      createdAt: '2026-12-23T19:15:00.000Z'
    }
  ],
  chat: [
    {
      id: 'm-1',
      author: 'Алина Пешкова',
      avatar: '🧡',
      text: 'Всем привет! Рады видеть вас в «Кошачьей беседке» нашего проекта ФФП ВГУ 🐾 Делитесь здесь успехами, задавайте вопросы по сборке или пишите, если нашли свободные материалы на Авито в Воронеже!',
      reactions: { '🐾': 5, '❤️': 4 },
      createdAt: '2026-12-24T10:00:00.000Z'
    },
    {
      id: 'm-2',
      author: 'Софья Анистратенко',
      avatar: '😺',
      text: 'Ребята, выложили в инструкцию обе схемы-разрезы (из пластикового бака и из фанеры) — можно открыть прямо с телефона во время сборки! Если сделаете домик сами, обязательно загрузите фото в галерею 📸',
      reactions: { '😻': 6, '🔥': 3 },
      createdAt: '2026-12-24T11:15:00.000Z'
    },
    {
      id: 'm-3',
      author: 'Аня (Воронеж)',
      avatar: '🐱',
      text: 'Только что на Авито отдают пластиковый контейнер 90 л в Северном районе! Кто рядом — забирайте, отличный подойдет под первый домик для котика ❄️',
      reactions: { '❤️': 7, '🐾': 2 },
      createdAt: '2026-12-25T13:40:00.000Z'
    }
  ]
};

function loadDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
      return structuredClone(INITIAL_DB);
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    parsed.posts ||= [];
    parsed.tips ||= [];
    parsed.chat ||= [];
    return parsed;
  } catch (err) {
    console.error('DB load error, re-initializing:', err);
    fs.writeFileSync(DB_FILE, JSON.stringify(INITIAL_DB, null, 2), 'utf8');
    return structuredClone(INITIAL_DB);
  }
}

let db = loadDb();

function saveDb() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(body);
}

function readJsonBody(req, limitBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > limitBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/mp4',
  '.ogg': 'video/ogg',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.ico': 'image/x-icon'
};

const ALLOWED_UPLOAD_MIME = {
  'image/jpeg': { ext: '.jpg', type: 'image' },
  'image/jpg': { ext: '.jpg', type: 'image' },
  'image/png': { ext: '.png', type: 'image' },
  'image/webp': { ext: '.webp', type: 'image' },
  'image/gif': { ext: '.gif', type: 'image' },
  'video/mp4': { ext: '.mp4', type: 'video' },
  'video/webm': { ext: '.webm', type: 'video' },
  'video/quicktime': { ext: '.mov', type: 'video' },
  'video/ogg': { ext: '.ogg', type: 'video' }
};

function serveFileWithRange(req, res, filePath, contentType, extraHeaders = {}) {
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  const range = req.headers.range;
  if (range && (contentType.startsWith('video/') || contentType.startsWith('audio/'))) {
    const match = range.match(/bytes=(\d*)-(\d*)/);
    if (!match) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    const start = match[1] ? parseInt(match[1], 10) : 0;
    const end = match[2] ? parseInt(match[2], 10) : stat.size - 1;
    if (start >= stat.size || end >= stat.size || start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': contentType,
      ...extraHeaders
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': stat.size,
    'Accept-Ranges': 'bytes',
    ...extraHeaders
  });
  fs.createReadStream(filePath).pipe(res);
}

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolveStaticFile(safePath) {
  const inPublic = path.join(PUBLIC_DIR, safePath);
  if (inPublic.startsWith(PUBLIC_DIR) && fs.existsSync(inPublic) && fs.statSync(inPublic).isFile()) {
    return inPublic;
  }
  const ext = path.extname(safePath).toLowerCase();
  const baseName = path.basename(safePath);
  const allowedRootFallback =
    safePath === 'app.js' ||
    safePath === 'styles.css' ||
    ['.css', '.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.ico'].includes(ext);
  if (allowedRootFallback) {
    const inRoot = path.join(ROOT, baseName);
    if (fs.existsSync(inRoot) && fs.statSync(inRoot).isFile()) {
      return inRoot;
    }
  }
  return null;
}

function serveIndexHtml(req, res, urlObj) {
  const pubIdx = path.join(PUBLIC_DIR, 'index.html');
  const rootIdx = path.join(ROOT, 'index.html');
  const indexPath = fs.existsSync(pubIdx) ? pubIdx : rootIdx;
  let html = fs.readFileSync(indexPath, 'utf8');

  const postId = urlObj.searchParams.get('post');
  const shareTitle = 'Тёплый дом для котика — домики своими руками за 1 день (Воронеж · ВГУ)';
  const shareDesc = 'Открытый волонтерский проект ФФП ВГУ: пошаговые схемы, бесплатные материалы с Авито, галерея фото и видео домиков, советы и живой чат.';
  const shareImg = '/images/hero-cat-house.jpg';

  let ogTitle = shareTitle;
  let ogDesc = shareDesc;
  let ogImg = shareImg;

  if (postId) {
    const found = db.posts.find((p) => p.id === postId);
    if (found) {
      ogTitle = `${found.title} — Тёплый дом для котика`;
      ogDesc = `${found.author} (${found.location}): ${found.description.slice(0, 140)}`;
      if (found.mediaType === 'image' && found.mediaUrl) {
        ogImg = found.mediaUrl;
      }
    }
  }

  html = html
    .replace(/__OG_TITLE__/g, escapeAttr(ogTitle))
    .replace(/__OG_DESC__/g, escapeAttr(ogDesc))
    .replace(/__OG_IMAGE__/g, escapeAttr(ogImg));

  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-cache'
  });
  res.end(html);
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(urlObj.pathname);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-File-Name'
    });
    res.end();
    return;
  }

  // API: Stats
  if (req.method === 'GET' && pathname === '/api/stats') {
    const totalLikes = db.posts.reduce((s, p) => s + (p.likes || 0), 0);
    const catsMovedIn = db.posts.filter((p) => p.catMovedIn).length;
    return sendJson(res, 200, {
      postsCount: db.posts.length,
      catsMovedIn,
      tipsCount: db.tips.length,
      chatCount: db.chat.length,
      totalLikes
    });
  }

  // API: Upload photo or video
  if (req.method === 'POST' && pathname === '/api/upload') {
    const rawMime = (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    const spec = ALLOWED_UPLOAD_MIME[rawMime];
    if (!spec) {
      return sendJson(res, 400, { error: 'Поддерживаются фото (JPG, PNG, WebP, GIF) и видео (MP4, WebM, MOV).' });
    }
    const maxBytes = 45 * 1024 * 1024; // 45 MB
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        res.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Файл слишком большой (максимум 45 МБ).' }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (total === 0) {
        return sendJson(res, 400, { error: 'Пустой файл.' });
      }
      const id = crypto.randomBytes(8).toString('hex');
      const filename = `${Date.now()}-${id}${spec.ext}`;
      const dest = path.join(UPLOADS_DIR, filename);
      fs.writeFileSync(dest, Buffer.concat(chunks));
      return sendJson(res, 201, {
        url: `/uploads/${filename}`,
        mediaType: spec.type
      });
    });
    req.on('error', () => {
      if (!res.headersSent) sendJson(res, 500, { error: 'Ошибка загрузки файла.' });
    });
    return;
  }

  // API: Posts list
  if (req.method === 'GET' && pathname === '/api/posts') {
    const sorted = [...db.posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return sendJson(res, 200, sorted);
  }

  // API: Create post
  if (req.method === 'POST' && pathname === '/api/posts') {
    try {
      const body = await readJsonBody(req);
      const author = String(body.author || '').trim().slice(0, 60);
      const location = String(body.location || 'Воронеж').trim().slice(0, 80);
      const title = String(body.title || '').trim().slice(0, 100);
      const description = String(body.description || '').trim().slice(0, 800);
      const shelterType = ['plastic', 'wood', 'custom'].includes(body.shelterType) ? body.shelterType : 'custom';
      const mediaUrl = String(body.mediaUrl || '').trim();
      const mediaType = body.mediaType === 'video' ? 'video' : 'image';
      const catMovedIn = Boolean(body.catMovedIn);

      if (!author || !title || !description) {
        return sendJson(res, 400, { error: 'Заполните имя, название и рассказ о домике.' });
      }
      if (!mediaUrl.startsWith('/uploads/') && !mediaUrl.startsWith('/images/')) {
        return sendJson(res, 400, { error: 'Прикрепите фото или видео вашего домика.' });
      }

      const newPost = {
        id: `post-${crypto.randomBytes(5).toString('hex')}`,
        author,
        location,
        title,
        description,
        shelterType,
        mediaUrl,
        mediaType,
        catMovedIn,
        likes: 0,
        createdAt: new Date().toISOString(),
        comments: []
      };
      db.posts.push(newPost);
      saveDb();
      return sendJson(res, 201, newPost);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // API: Single post / Like / Comment
  const postMatch = pathname.match(/^\/api\/posts\/([a-zA-Z0-9_-]+)(?:\/(like|comments))?$/);
  if (postMatch) {
    const [, postId, action] = postMatch;
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return sendJson(res, 404, { error: 'Публикация не найдена.' });

    if (req.method === 'GET' && !action) {
      return sendJson(res, 200, post);
    }
    if (req.method === 'POST' && action === 'like') {
      post.likes = (post.likes || 0) + 1;
      saveDb();
      return sendJson(res, 200, { id: post.id, likes: post.likes });
    }
    if (req.method === 'POST' && action === 'comments') {
      try {
        const body = await readJsonBody(req);
        const author = String(body.author || 'Добрый волонтер').trim().slice(0, 50);
        const avatar = String(body.avatar || '🐾').trim().slice(0, 8);
        const text = String(body.text || '').trim().slice(0, 400);
        if (!text) return sendJson(res, 400, { error: 'Напишите текст комментария.' });
        const comment = {
          id: `c-${crypto.randomBytes(4).toString('hex')}`,
          author,
          avatar,
          text,
          createdAt: new Date().toISOString()
        };
        post.comments.push(comment);
        saveDb();
        return sendJson(res, 201, comment);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }
  }

  // API: Tips
  if (req.method === 'GET' && pathname === '/api/tips') {
    const sorted = [...db.tips].sort((a, b) => (b.helpful || 0) - (a.helpful || 0));
    return sendJson(res, 200, sorted);
  }

  if (req.method === 'POST' && pathname === '/api/tips') {
    try {
      const body = await readJsonBody(req);
      const author = String(body.author || 'Волонтер').trim().slice(0, 60);
      const category = String(body.category || 'Полезный совет').trim().slice(0, 40);
      const title = String(body.title || '').trim().slice(0, 100);
      const text = String(body.text || '').trim().slice(0, 600);
      if (!title || !text) {
        return sendJson(res, 400, { error: 'Заполните заголовок и текст совета.' });
      }
      const tip = {
        id: `tip-${crypto.randomBytes(5).toString('hex')}`,
        author,
        category,
        title,
        text,
        helpful: 1,
        createdAt: new Date().toISOString()
      };
      db.tips.unshift(tip);
      saveDb();
      return sendJson(res, 201, tip);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  const tipLikeMatch = pathname.match(/^\/api\/tips\/([a-zA-Z0-9_-]+)\/like$/);
  if (req.method === 'POST' && tipLikeMatch) {
    const tip = db.tips.find((t) => t.id === tipLikeMatch[1]);
    if (!tip) return sendJson(res, 404, { error: 'Совет не найден.' });
    tip.helpful = (tip.helpful || 0) + 1;
    saveDb();
    return sendJson(res, 200, { id: tip.id, helpful: tip.helpful });
  }

  // API: Live Chat
  if (req.method === 'GET' && pathname === '/api/chat') {
    return sendJson(res, 200, db.chat.slice(-100));
  }

  if (req.method === 'POST' && pathname === '/api/chat') {
    try {
      const body = await readJsonBody(req);
      const author = String(body.author || 'Гость беседки').trim().slice(0, 50);
      const avatar = String(body.avatar || '🐱').trim().slice(0, 8);
      const text = String(body.text || '').trim().slice(0, 500);
      if (!text) return sendJson(res, 400, { error: 'Введите сообщение.' });
      const msg = {
        id: `m-${crypto.randomBytes(5).toString('hex')}`,
        author,
        avatar,
        text,
        reactions: {},
        createdAt: new Date().toISOString()
      };
      db.chat.push(msg);
      if (db.chat.length > 300) db.chat = db.chat.slice(-300);
      saveDb();
      return sendJson(res, 201, msg);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  const reactMatch = pathname.match(/^\/api\/chat\/([a-zA-Z0-9_-]+)\/react$/);
  if (req.method === 'POST' && reactMatch) {
    const msg = db.chat.find((m) => m.id === reactMatch[1]);
    if (!msg) return sendJson(res, 404, { error: 'Сообщение не найдено.' });
    try {
      const body = await readJsonBody(req);
      const emoji = ['🐾', '❤️', '😻', '🔥'].includes(body.emoji) ? body.emoji : '❤️';
      msg.reactions ||= {};
      msg.reactions[emoji] = (msg.reactions[emoji] || 0) + 1;
      saveDb();
      return sendJson(res, 200, { id: msg.id, reactions: msg.reactions });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // Download Word document
  if (req.method === 'GET' && pathname === '/download/project') {
    const pubDoc = path.join(PUBLIC_DIR, 'project-vsu.docx');
    const docPath = fs.existsSync(pubDoc) ? pubDoc : path.join(ROOT, 'project-vsu.docx');
    return serveFileWithRange(
      req,
      res,
      docPath,
      MIME_MAP['.docx'],
      { 'Content-Disposition': "attachment; filename*=UTF-8''%D0%A1%D0%BE%D1%86%D0%B8%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D0%BF%D1%80%D0%BE%D0%B5%D0%BA%D1%82_%D0%A2%D1%91%D0%BF%D0%BB%D1%8B%D0%B9_%D0%B4%D0%BE%D0%BC_%D0%B4%D0%BB%D1%8F_%D0%BA%D0%BE%D1%82%D0%B8%D0%BA%D0%B0_%D0%92%D0%93%D0%A3.docx" }
    );
  }

  // Serve uploaded media
  if (req.method === 'GET' && pathname.startsWith('/uploads/')) {
    const safeName = path.basename(pathname);
    const filePath = path.join(UPLOADS_DIR, safeName);
    const ext = path.extname(safeName).toLowerCase();
    const mime = MIME_MAP[ext] || 'application/octet-stream';
    return serveFileWithRange(req, res, filePath, mime, { 'Cache-Control': 'public, max-age=31536000' });
  }

  // Serve index.html on root
  if (req.method === 'GET' && pathname === '/') {
    return serveIndexHtml(req, res, urlObj);
  }

  // Serve static files from public/ (with root fallback for flat GitHub uploads)
  if (req.method === 'GET') {
    const rel = pathname.replace(/^\/+/, '');
    const safePath = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, '');
    const filePath = resolveStaticFile(safePath);
    if (filePath) {
      const ext = path.extname(filePath).toLowerCase();
      const mime = MIME_MAP[ext] || 'application/octet-stream';
      return serveFileWithRange(req, res, filePath, mime, { 'Cache-Control': 'public, max-age=3600' });
    }
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('404 Not Found');
});

server.listen(PORT, HOST, () => {
  console.log(`🐾 Сайт «Тёплый дом для котика» запущен на http://${HOST}:${PORT}`);
});
