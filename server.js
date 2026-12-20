/*
 * 毛毛熊的私人空间 · 同源静态服务 + 安全音频代理
 *
 * 本地开发：node server.js
 * 指定白名单：AUDIO_PROXY_ALLOWLIST=music.example.com,*.cdn.example.com APP_ORIGIN=https://你的域名 node server.js
 *
 * 设计要点：
 * 1. 前端先尝试同源/原生 CORS 直连；只有失败才请求 /audio-proxy?url=...
 * 2. 这里不依赖任何公共免费 CORS 代理；目标域名必须命中白名单。
 * 3. 完整透传 Range / If-Range，并回传 206 + Content-Range，播放器进度条可拖动。
 * 4. Referer / User-Agent 可配置，处理源站防盗链；不转发客户端 Cookie/Authorization。
 * 5. CORS 只放行 APP_ORIGIN；有限流与访问日志。
 * 6. 同一服务同时承载静态页面和代理，日记模块复用已有云服务后端，不引入第二个代理服务。
 *
 * 如果线上已有 Nginx，也可用下面的等价片段替代本代理（同样要白名单、Range、CORS 精确域名）：
 *
 *   location /audio-proxy {
 *     resolver 8.8.8.8 valid=30s;
 *     set $target $arg_url;
 *     if ($target !~ "^https?://(music\.example\.com|cdn\.example\.com)(/|$)") { return 403; }
 *     proxy_pass $target;
 *     proxy_set_header Range $http_range;
 *     proxy_set_header If-Range $http_if_range;
 *     proxy_set_header Referer "https://music.example.com/";
 *     proxy_set_header User-Agent "Mozilla/5.0";
 *     proxy_set_header Accept-Encoding "";
 *     proxy_hide_header Access-Control-Allow-Origin;
 *     add_header Access-Control-Allow-Origin "https://你的域名" always;
 *     add_header Accept-Ranges bytes always;
 *   }
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { Readable, Transform } = require('stream');
const { pipeline } = require('stream/promises');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 4173);
const APP_ORIGIN = process.env.APP_ORIGIN || `http://localhost:${PORT}`;
const ALLOWLIST = (process.env.AUDIO_PROXY_ALLOWLIST || 'localhost,127.0.0.1')
  .split(',')
  .map(s => s.trim().toLowerCase())
  .filter(Boolean);
const REFERER = process.env.AUDIO_PROXY_REFERER || '';
const UA = process.env.AUDIO_PROXY_UA || 'Mozilla/5.0 (compatible; MaomaoAudioProxy/1.0)';
const RATE_WINDOW = Number(process.env.AUDIO_PROXY_WINDOW_MS || 60000);
const RATE_MAX = Number(process.env.AUDIO_PROXY_MAX || 60);
const MAX_BODY = Number(process.env.AUDIO_PROXY_MAX_BYTES || 40 * 1024 * 1024);
const DATA_DIR = path.join(ROOT, 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const STATE_FILE = path.join(DATA_DIR, 'state.json');

const buckets = new Map();

function ensureData() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function defaultState() {
  return {
    togetherDate: '2026-12-18', cover: '', panelCovers: {}, usPhotos: [], storyPhotos: {},
    posts: [], extraPhotos: [], sharedSongs: {}, audioByKey: {}, deletedAlbum: [], moments: []
  };
}

function getState() {
  ensureData();
  if (!fs.existsSync(STATE_FILE)) return defaultState();
  try {
    const s = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    return Object.assign(defaultState(), s || {});
  } catch (e) {
    return defaultState();
  }
}

function saveState(obj) {
  ensureData();
  const tmp = STATE_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, STATE_FILE);
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > limit) {
        reject(new Error('body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  applyCors({ headers: {} }, res);
  res.end(JSON.stringify(obj));
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.flac': 'audio/flac',
  '.mp4': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.ico': 'image/x-icon'
};

function log(...parts) {
  console.log(`[${new Date().toISOString()}]`, ...parts);
}

function clientIp(req) {
  return (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket.remoteAddress || 'unknown';
}

function allowHost(host) {
  const h = String(host || '').toLowerCase();
  return ALLOWLIST.some(rule => {
    if (rule.startsWith('*.')) return h.endsWith(rule.slice(1));
    return h === rule;
  });
}

function isPrivateHost(host) {
  const h = String(host || '').toLowerCase();
  if (h === 'localhost' || h === '::1') return true;
  const m = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (!m) return false;
  const a = Number(m[1]), b = Number(m[2]);
  return a === 10 || a === 127 || a === 0 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254);
}

function rateOk(ip) {
  const now = Date.now();
  const b = buckets.get(ip) || { start: now, count: 0 };
  if (now - b.start > RATE_WINDOW) {
    b.start = now;
    b.count = 0;
  }
  b.count += 1;
  buckets.set(ip, b);
  return b.count <= RATE_MAX;
}

const EXTRA_ORIGINS = [
  'https://relanch.github.io',
  'https://bearmas-wish.app.workbuddy.host'
];
function applyCors(req, res) {
  const origin = req.headers.origin || '';
  if (origin === APP_ORIGIN || EXTRA_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, HEAD');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range, If-Range');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Accept-Ranges');
  }
}

function send(res, status, message) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  applyCors({ headers: {} }, res);
  res.end(message);
}

function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname || '/');
  if (rel === '/' || rel === '') rel = '/index.html';
  const file = path.join(ROOT, path.normalize(rel).replace(/^([/\\])+/, ''));
  if (!file.startsWith(ROOT)) return send(res, 403, 'Forbidden');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'Not found');
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    res.setHeader('Content-Type', type);
    res.setHeader('Accept-Ranges', 'bytes');
    const range = req.headers.range;
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim());
      if (m) {
        let start = m[1] === '' ? 0 : parseInt(m[1], 10);
        let end = m[2] === '' ? st.size - 1 : parseInt(m[2], 10);
        if (isNaN(start) || start < 0 || start >= st.size || end < start) {
          res.statusCode = 416;
          res.setHeader('Content-Range', 'bytes */' + st.size);
          return res.end();
        }
        end = Math.min(end, st.size - 1);
        res.statusCode = 206;
        res.setHeader('Content-Length', end - start + 1);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${st.size}`);
        return fs.createReadStream(file, { start, end }).pipe(res);
      }
    }
    res.statusCode = 200;
    res.setHeader('Content-Length', st.size);
    fs.createReadStream(file).pipe(res);
  });
}

async function proxyAudio(req, res, url) {
  const ip = clientIp(req);
  const raw = url.searchParams.get('url');
  if (!raw) return send(res, 400, 'Missing url');

  let target;
  try {
    target = new URL(raw);
  } catch (e) {
    return send(res, 400, 'Invalid url');
  }
  if (!['http:', 'https:'].includes(target.protocol)) return send(res, 400, 'Unsupported protocol');

  const host = target.hostname.toLowerCase();
  if (!allowHost(host)) {
    log('AUDIO_PROXY_BLOCKED', ip, host, 'not-in-allowlist');
    return send(res, 403, 'Target host is not in allowlist');
  }
  if (isPrivateHost(host) && !ALLOWLIST.includes(host)) {
    log('AUDIO_PROXY_BLOCKED', ip, host, 'private-host');
    return send(res, 403, 'Private host blocked');
  }
  if (!rateOk(ip)) {
    log('AUDIO_PROXY_LIMIT', ip, host);
    return send(res, 429, 'Too many requests');
  }

  const headers = {
    'User-Agent': UA,
    'Referer': REFERER || target.origin + '/',
    'Accept': req.headers.accept || 'audio/*,*/*;q=0.8',
    'Accept-Encoding': 'identity'
  };
  if (req.headers.range) headers.Range = req.headers.range;
  if (req.headers['if-range']) headers['If-Range'] = req.headers['if-range'];

  const started = Date.now();
  let bytes = 0;
  try {
    const upstream = await fetch(target.toString(), {
      method: 'GET',
      headers,
      redirect: 'follow',
      signal: AbortSignal.timeout(20000)
    });

    res.statusCode = upstream.status;
    ['content-type', 'content-length', 'content-range', 'accept-ranges',
      'etag', 'last-modified', 'cache-control'].forEach(h => {
      const v = upstream.headers.get(h);
      if (v) res.setHeader(h, v);
    });
    res.setHeader('Accept-Ranges', 'bytes');
    applyCors(req, res);

    if (!upstream.ok || !upstream.body) {
      const text = await upstream.text().catch(() => '');
      log('AUDIO_PROXY_UPSTREAM', ip, host, upstream.status, Date.now() - started + 'ms');
      return res.end(text.slice(0, 500));
    }

    const counter = new Transform({
      transform(chunk, enc, cb) {
        bytes += chunk.length;
        if (bytes > MAX_BODY) return cb(new Error('body too large'));
        cb(null, chunk);
      }
    });
    await pipeline(Readable.fromWeb(upstream.body), counter, res);
    log('AUDIO_PROXY_OK', ip, host, upstream.status, bytes + 'B', Date.now() - started + 'ms');
  } catch (e) {
    log('AUDIO_PROXY_ERROR', ip, host, e && e.message ? e.message : 'unknown');
    if (!res.headersSent) send(res, 502, 'Audio proxy failed');
    else res.end();
  }
}

const server = http.createServer(async (req, res) => {
  applyCors(req, res);
  let url;
  try {
    url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  } catch (e) {
    return send(res, 400, 'Bad request');
  }

  if (req.method === 'OPTIONS') {
    applyCors(req, res);
    res.statusCode = 204;
    return res.end();
  }

  if (url.pathname === '/audio-proxy') {
    if (req.method !== 'GET') return send(res, 405, 'Method not allowed');
    return proxyAudio(req, res, url);
  }

  if (url.pathname === '/api/state') {
    const ip = clientIp(req);
    if (!rateOk(ip)) return sendJson(res, 429, { ok: false, error: 'Too many requests' });
    if (req.method === 'GET') return sendJson(res, 200, getState());
    if (req.method === 'POST') {
      try {
        const raw = await readBody(req, 8 * 1024 * 1024);
        const obj = JSON.parse(raw);
        if (!obj || typeof obj !== 'object') return sendJson(res, 400, { ok: false, error: 'Invalid state' });
        saveState(obj);
        log('STATE_SAVED', ip, (obj.posts || []).length + ' posts');
        return sendJson(res, 200, { ok: true });
      } catch (e) {
        return sendJson(res, 400, { ok: false, error: e.message });
      }
    }
    return send(res, 405, 'Method not allowed');
  }

  if (url.pathname === '/api/upload') {
    const ip = clientIp(req);
    if (!rateOk(ip)) return sendJson(res, 429, { ok: false, error: 'Too many requests' });
    if (req.method !== 'POST') return send(res, 405, 'Method not allowed');
    try {
      const raw = await readBody(req, 80 * 1024 * 1024);
      const body = JSON.parse(raw);
      const m = String(body.dataUrl || '').match(/^data:([^;,]+);base64,(.+)$/i);
      if (!m) return sendJson(res, 400, { ok: false, error: 'Only dataUrl upload supported' });
      const mime = String(m[1] || '').toLowerCase();
      const isImage = /^image\/(png|jpeg|jpg|webp|gif)$/.test(mime);
      const isAudio = /^audio\/(mpeg|mp3|mp4|m4a|x-m4a|aac|wav|webm|ogg|flac)$/.test(mime);
      const isVideo = /^video\/(mp4|webm|ogg|quicktime)$/.test(mime);
      if (!isImage && !isAudio && !isVideo) return sendJson(res, 400, { ok: false, error: 'Only image/audio/video dataUrl supported' });
      const extMap = {
        'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
        'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/m4a': 'm4a',
        'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/wav': 'wav', 'audio/webm': 'webm',
        'audio/ogg': 'ogg', 'audio/flac': 'flac',
        'video/mp4': 'mp4', 'video/webm': 'webm', 'video/ogg': 'ogg', 'video/quicktime': 'mov'
      };
      const ext = extMap[mime] || 'bin';
      const buf = Buffer.from(m[2], 'base64');
      const max = isVideo ? 40 * 1024 * 1024 : (isAudio ? 25 * 1024 * 1024 : 10 * 1024 * 1024);
      if (buf.length > max) return sendJson(res, 413, { ok: false, error: (isVideo ? 'Video' : (isAudio ? 'Audio' : 'Image')) + ' too large' });
      ensureData();
      const name = Date.now() + '-' + Math.random().toString(36).slice(2) + '.' + ext;
      fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
      log('UPLOAD_OK', ip, name, buf.length + 'B', mime);
      return sendJson(res, 200, { ok: true, path: '/data/uploads/' + name });
    } catch (e) {
      return sendJson(res, 400, { ok: false, error: e.message });
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
  serveStatic(req, res, url);
});

server.listen(PORT, '0.0.0.0', () => {
  log('SERVER_READY', `http://0.0.0.0:${PORT}`);
  log('AUDIO_PROXY_ALLOWLIST', ALLOWLIST.join(',') || '(empty)');
  log('CORS_ORIGIN', APP_ORIGIN);
});
