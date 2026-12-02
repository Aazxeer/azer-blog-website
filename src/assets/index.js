/* Home — latest post plus a simple archive list. */

const featuredEl = document.getElementById('featured');
const feedEl = document.getElementById('feed');
const countEl = document.getElementById('post-count');
const searchEl = document.getElementById('search');

document.getElementById('today').textContent = new Date().toLocaleDateString(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

function metaLine(post) {
  const bits = [post.author || 'anonymous', formatDate(post.createdAt), readingTime(post.body) + ' min read'];
  const count = commentsOf(post).length;
  if (count) bits.push(count + (count === 1 ? ' comment' : ' comments'));
  return bits.join(' · ');
}

function featuredCard(post) {
  return el('div', { class: 'featured' },
    post.tag ? el('div', { class: 'featured-top' }, el('span', { class: 'tag' }, post.tag)) : null,
    el('h2', {}, el('a', { href: postHref(post.id) }, post.title)),
    el('p', { class: 'lede' }, excerpt(post.body, 240)),
    el('p', { class: 'meta' }, metaLine(post))
  );
}

function storyCard(post) {
  return el('article', { class: 'story' },
    post.tag ? el('p', { class: 'tag' }, post.tag) : null,
    el('h3', {}, el('a', { href: postHref(post.id) }, post.title)),
    el('p', { class: 'story-excerpt' }, excerpt(post.body, 130)),
    el('p', { class: 'meta' }, metaLine(post))
  );
}

function emptyState(query) {
  if (query) {
    return el('div', { class: 'empty' },
      el('h3', {}, 'No posts match “' + query + '”.'),
      el('button', { class: 'btn ghost', type: 'button', id: 'clear-search' }, 'Clear search')
    );
  }
  return el('div', { class: 'empty' },
    el('h3', {}, 'No posts yet.'),
    el('a', { class: 'btn', href: 'write.html' }, 'Write the first one')
  );
}

function render() {
  const posts = getPosts()
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const query = searchEl.value.trim().toLowerCase();
  const results = query
    ? posts.filter((post) =>
        [post.title, post.body, post.tag, post.author].join(' ').toLowerCase().includes(query)
      )
    : posts;

  if (!query && posts.length) {
    featuredEl.hidden = false;
    featuredEl.replaceChildren(featuredCard(posts[0]));
  } else {
    featuredEl.hidden = true;
    featuredEl.replaceChildren();
  }

  countEl.textContent = query
    ? results.length + ' match' + (results.length === 1 ? '' : 'es')
    : posts.length + (posts.length === 1 ? ' post' : ' posts');

  if (!results.length) {
    feedEl.replaceChildren(emptyState(query));
    const clear = document.getElementById('clear-search');
    if (clear) {
      clear.addEventListener('click', () => {
        searchEl.value = '';
        render();
        searchEl.focus();
      });
    }
    return;
  }

  const rest = query ? results : posts.slice(1);
  if (!rest.length) {
    feedEl.replaceChildren(
      el('p', { class: 'meta empty-note' }, 'That’s all for now.'),
      el('p', {}, el('a', { class: 'link', href: 'write.html' }, 'Write another post'))
    );
    return;
  }

  feedEl.replaceChildren(...rest.map(storyCard));
}

searchEl.addEventListener('input', render);
render();
