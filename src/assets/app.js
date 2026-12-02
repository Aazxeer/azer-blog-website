/* azer. — shared helpers, storage and page chrome.
   Everything lives in localStorage. There is no server and no build step. */

const STORE = {
  posts: 'azer-blog:posts:v1',
  draft: 'azer-blog:draft:v1',
  seeded: 'azer-blog:seeded:v1',
  author: 'azer-blog:author:v1',
};

/* ---------- tiny DOM helper (text only, never innerHTML) ---------- */

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === false || value === null || value === undefined) continue;
    if (key === 'class') node.className = value;
    else node.setAttribute(key, value);
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

function uid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

/* ---------- formatting ---------- */

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'unknown date';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

function wordCount(text) {
  const trimmed = String(text || '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function readingTime(text) {
  return Math.max(1, Math.ceil(wordCount(text) / 200));
}

function excerpt(text, max = 160) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max).trimEnd() + '…' : clean;
}

function plural(count, word) {
  return count + ' ' + word + (count === 1 ? '' : 's');
}

function postHref(id) {
  return 'post.html?id=' + encodeURIComponent(id);
}

/* ---------- storage ---------- */

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error('Could not write to localStorage', err);
    return false;
  }
}

function storageOk() {
  try {
    const key = 'azer-blog:probe';
    localStorage.setItem(key, '1');
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function getPosts() {
  const posts = readJson(STORE.posts, []);
  if (!Array.isArray(posts)) return [];
  return posts.filter(
    (post) => post && typeof post === 'object' && typeof post.id === 'string' && typeof post.title === 'string'
  );
}

function savePosts(posts) {
  return writeJson(STORE.posts, posts);
}

function getPost(id) {
  return getPosts().find((post) => post.id === id) || null;
}

function removePost(id) {
  return savePosts(getPosts().filter((post) => post.id !== id));
}

function commentsOf(post) {
  return post && Array.isArray(post.comments) ? post.comments : [];
}

function getLastAuthor() {
  const name = readJson(STORE.author, '');
  return typeof name === 'string' ? name : '';
}

function saveLastAuthor(name) {
  writeJson(STORE.author, String(name || '').slice(0, 40));
}

/* ---------- seed a couple of sample posts on the very first visit ---------- */

function seedIfNeeded() {
  if (readJson(STORE.seeded, false)) return;
  writeJson(STORE.seeded, true);
  if (getPosts().length) return;

  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000).toISOString();

  savePosts([
    {
      id: 'seed-welcome',
      title: 'Welcome to azer.',
      author: 'azer',
      tag: 'Notes',
      body: `This is a blog with no backend. Everything you write here — posts, drafts, comments — is kept in your browser's localStorage and nowhere else.

Write something from the Write page. It shows up here straight away and survives a refresh. Move to another browser or device and it won't follow you — posts live only in the browser that made them.

The small print: clearing site data wipes the archive. That is the trade for having no account, no database and nothing to maintain.`,
      createdAt: hoursAgo(26),
      comments: [
        {
          id: 'seed-comment-1',
          author: 'the internet',
          body: 'First! (Locally, anyway.)',
          createdAt: hoursAgo(20),
        },
      ],
    },
    {
      id: 'seed-quiet-stack',
      title: 'Notes on a very quiet stack',
      author: 'azer',
      tag: 'Build Log',
      body: `No framework, no build step, no environment variables. Just an HTML file per page, one stylesheet, and a handful of small scripts that read and write to the browser.

Static hosting makes this feel almost too easy: push the folder, let GitHub Pages serve it, done.

The interesting constraint is storage. localStorage is fast and boring, which is exactly what you want for drafts. For anything that needs to outlive the browser, a JSON export is the escape hatch.`,
      createdAt: hoursAgo(6),
      comments: [],
    },
  ]);
}

/* ---------- rail, nav and counters ---------- */

function initChrome() {
  const posts = getPosts();
  const comments = posts.reduce((total, post) => total + commentsOf(post).length, 0);

  document.querySelectorAll('[data-stats]').forEach((node) => {
    node.textContent = plural(posts.length, 'post') + ' · ' + plural(comments, 'comment');
  });
}

seedIfNeeded();
initChrome();
