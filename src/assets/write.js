/* Writing desk — autosaves a draft, publishes into localStorage. */

const form = document.getElementById('post-form');
const titleInput = document.getElementById('title');
const authorInput = document.getElementById('author');
const bodyInput = document.getElementById('body');
const tagSelect = document.getElementById('tag');
const statsEl = document.getElementById('stats');
const draftStatus = document.getElementById('draft-status');
const formMsg = document.getElementById('form-msg');
const discardBtn = document.getElementById('discard');

const storageWorks = storageOk();
document.getElementById('storage-warning').hidden = storageWorks;

function selectedTag() {
  return tagSelect.value || 'Notes';
}

function setTag(value) {
  const option = Array.from(tagSelect.options).find((item) => item.value === value);
  tagSelect.value = option ? option.value : 'Notes';
}

function currentDraft() {
  return {
    title: titleInput.value,
    author: authorInput.value,
    body: bodyInput.value,
    tag: selectedTag(),
    savedAt: new Date().toISOString(),
  };
}

function updateStats() {
  const words = wordCount(bodyInput.value);
  statsEl.textContent = words
    ? plural(words, 'word') + ' · ' + readingTime(bodyInput.value) + ' min read'
    : '0 words';
}

/* restore an unfinished draft */
const savedDraft = readJson(STORE.draft, null);
if (savedDraft && typeof savedDraft === 'object') {
  titleInput.value = typeof savedDraft.title === 'string' ? savedDraft.title : '';
  authorInput.value = typeof savedDraft.author === 'string' ? savedDraft.author : '';
  bodyInput.value = typeof savedDraft.body === 'string' ? savedDraft.body : '';
  setTag(savedDraft.tag || 'Notes');
  if (savedDraft.savedAt) draftStatus.textContent = 'Draft saved ' + formatTime(savedDraft.savedAt);
}
if (!authorInput.value) authorInput.value = getLastAuthor();
updateStats();

/* debounce autosave so typing stays cheap */
let saveTimer;
function scheduleSave() {
  updateStats();
  if (!storageWorks) return;
  draftStatus.textContent = 'Saving…';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const draft = currentDraft();
    if (!draft.title && !draft.body) {
      try { localStorage.removeItem(STORE.draft); } catch { /* ignored */ }
      draftStatus.textContent = 'Autosaves as you type';
      return;
    }
    draftStatus.textContent = writeJson(STORE.draft, draft)
      ? 'Draft saved ' + formatTime(draft.savedAt)
      : 'Could not save the draft';
  }, 500);
}

titleInput.addEventListener('input', scheduleSave);
authorInput.addEventListener('input', scheduleSave);
bodyInput.addEventListener('input', scheduleSave);
tagSelect.addEventListener('change', scheduleSave);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  formMsg.textContent = '';

  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  const body = bodyInput.value.trim();

  if (!title || !author || !body) {
    formMsg.textContent = 'Title, name and body are all required.';
    return;
  }

  const post = {
    id: uid(),
    title: title.slice(0, 120),
    author: author.slice(0, 40),
    body: body.slice(0, 20000),
    tag: selectedTag(),
    createdAt: new Date().toISOString(),
    comments: [],
  };

  const posts = getPosts();
  posts.unshift(post);

  if (!savePosts(posts)) {
    formMsg.textContent = 'Could not save the post — browser storage is blocked or full.';
    return;
  }

  clearTimeout(saveTimer);
  try { localStorage.removeItem(STORE.draft); } catch { /* ignored */ }
  saveLastAuthor(author);
  window.location.href = postHref(post.id);
});

discardBtn.addEventListener('click', () => {
  if (!confirm('Throw away this draft? Published posts are not affected.')) return;
  clearTimeout(saveTimer);
  try { localStorage.removeItem(STORE.draft); } catch { /* ignored */ }
  form.reset();
  setTag('Notes');
  authorInput.value = getLastAuthor();
  formMsg.textContent = '';
  draftStatus.textContent = 'Autosaves as you type';
  updateStats();
});
