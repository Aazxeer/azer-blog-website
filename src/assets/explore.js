/* Explore — two public, CORS-friendly APIs. Fails gracefully. */

const quoteText = document.getElementById('quote-text');
const quoteAuthor = document.getElementById('quote-author');
const quoteRefresh = document.getElementById('quote-refresh');
const articlesBox = document.getElementById('articles');

async function loadQuote() {
  quoteRefresh.disabled = true;
  quoteText.textContent = 'Looking for a good line…';
  quoteAuthor.textContent = '';

  try {
    const response = await fetch('https://dummyjson.com/quotes/random', { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (!data || !data.quote) throw new Error('Unexpected response');
    quoteText.textContent = data.quote;
    quoteAuthor.textContent = data.author ? '— ' + data.author : '';
  } catch (err) {
    quoteText.textContent = 'The quote API didn’t answer this time.';
    quoteAuthor.textContent = 'It’s a public API — sometimes it naps.';
  } finally {
    quoteRefresh.disabled = false;
  }
}

function articleCard(article) {
  const tags = Array.isArray(article.tag_list) ? article.tag_list.slice(0, 3) : [];

  return el('a', {
    class: 'article-card',
    href: article.url,
    target: '_blank',
    rel: 'noopener noreferrer',
  },
    el('div', { class: 'article-body' },
      el('div', { class: 'article-tags' }, ...tags.map((tag) => el('span', { class: 'tag tag-quiet' }, tag))),
      el('h3', {}, article.title || 'Untitled'),
      el('p', { class: 'story-excerpt' }, excerpt(article.description || 'No description.', 130)),
      el('p', { class: 'meta' },
        ((article.user && article.user.name) || 'dev.to') + ' · ' +
        (article.reading_time_minutes || 1) + ' min read')
    )
  );
}

async function loadArticles() {
  articlesBox.replaceChildren(el('p', { class: 'meta' }, 'Fetching the week’s posts…'));

  try {
    const response = await fetch('https://dev.to/api/articles?per_page=8&top=7');
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (!Array.isArray(data) || !data.length) throw new Error('No articles returned');
    articlesBox.replaceChildren(...data.map(articleCard));
  } catch (err) {
    articlesBox.replaceChildren(
      el('div', { class: 'empty' },
        el('p', { class: 'eyebrow' }, 'Offline'),
        el('h3', {}, 'Couldn’t reach dev.to.'),
        el('p', { class: 'meta' }, 'The rest of the site still works — this panel just needs the network.'),
        el('a', {
          class: 'btn ghost',
          href: 'https://dev.to',
          target: '_blank',
          rel: 'noopener noreferrer',
        }, 'Open dev.to instead')
      )
    );
  }
}

quoteRefresh.addEventListener('click', loadQuote);
loadQuote();
loadArticles();
