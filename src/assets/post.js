/* A single post — read, comment, delete. All local. */

const postBox = document.getElementById('post');
const commentsList = document.getElementById('comments-list');
const commentCount = document.getElementById('comment-count');
const commentForm = document.getElementById('comment-form');
const commentMsg = document.getElementById('comment-msg');
const cAuthor = document.getElementById('c-author');
const cBody = document.getElementById('c-body');

const postId = new URLSearchParams(location.search).get('id');
let post = postId ? getPost(postId) : null;

function renderMissing() {
  document.title = 'Post not found — azer';
  postBox.replaceChildren(
    el('p', { class: 'eyebrow' }, '404'),
    el('h1', { class: 'post-title' }, 'This post isn’t here.'),
    el('p', { class: 'lede' },
      'It may have been deleted, or it lives in a different browser. Posts stay local to the device that made them.'),
    el('p', { class: 'post-actions' },
      el('a', { class: 'btn', href: 'index.html' }, 'Back to the index')
    )
  );
  commentForm.hidden = true;
  commentCount.textContent = '';
  commentsList.replaceChildren();
}

function renderComments(comments) {
  commentCount.textContent = comments.length
    ? comments.length + (comments.length === 1 ? ' comment' : ' comments')
    : '';

  if (!comments.length) {
    commentsList.replaceChildren(
      el('li', { class: 'comment empty-note' }, 'No comments yet.')
    );
    return;
  }

  commentsList.replaceChildren(...comments.map((comment) =>
    el('li', { class: 'comment' },
      el('p', { class: 'comment-meta' },
        (comment.author || 'anonymous') + ' · ' + formatDate(comment.createdAt)),
      el('p', { class: 'comment-body' }, comment.body || '')
    )
  ));
}

function renderPost() {
  document.title = post.title + ' — azer';

  postBox.replaceChildren(
    el('p', { class: 'eyebrow' }, post.tag || 'Post'),
    el('h1', { class: 'post-title' }, post.title),
    el('p', { class: 'meta post-meta' },
      (post.author || 'anonymous') + ' · ' + formatDate(post.createdAt) + ' · ' +
      readingTime(post.body) + ' min read'),
    el('div', { class: 'post-body' }, post.body),
    el('div', { class: 'post-actions' },
      el('a', { class: 'btn ghost', href: 'index.html' }, '← All posts'),
      el('button', { class: 'btn danger', type: 'button', id: 'delete-post' }, 'Delete post')
    )
  );

  document.getElementById('delete-post').addEventListener('click', () => {
    if (!confirm('Delete this post from this browser? This cannot be undone.')) return;
    removePost(post.id);
    window.location.href = 'index.html';
  });

  renderComments(commentsOf(post));
  cAuthor.value = getLastAuthor();
}

commentForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!post) return;

  const author = cAuthor.value.trim();
  const body = cBody.value.trim();
  if (!author || !body) {
    commentMsg.className = 'error';
    commentMsg.textContent = 'A name and a comment are both required.';
    return;
  }

  const comments = commentsOf(post);
  comments.push({
    id: uid(),
    author: author.slice(0, 40),
    body: body.slice(0, 1000),
    createdAt: new Date().toISOString(),
  });
  post.comments = comments;

  const posts = getPosts().map((item) => (item.id === post.id ? post : item));
  if (!savePosts(posts)) {
    commentMsg.className = 'error';
    commentMsg.textContent = 'Could not save the comment — storage is blocked or full.';
    return;
  }

  saveLastAuthor(author);
  cBody.value = '';
  commentMsg.className = 'meta';
  commentMsg.textContent = 'Comment added.';
  renderComments(comments);
  initChrome();
});

if (post) renderPost();
else renderMissing();
