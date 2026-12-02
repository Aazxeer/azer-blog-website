/* Pre-render the EJS views into dist/ — pure static HTML for GitHub Pages. */

const fs = require('fs');
const path = require('path');
const ejs = require('ejs');

const root = __dirname;
const viewsDir = path.join(root, 'src', 'views');
const assetsDir = path.join(root, 'src', 'assets');
const outDir = path.join(root, 'dist');

const pages = [
  {
    file: 'index.html',
    view: 'index.ejs',
    nav: 'index.html',
    title: 'azer — a small blog',
    description: 'azer — a small local-first blog about code and design.',
  },
  {
    file: 'write.html',
    view: 'write.ejs',
    nav: 'write.html',
    title: 'Write — azer',
    description: 'Write a post on azer — drafts save in this browser.',
  },
  {
    file: 'post.html',
    view: 'post.ejs',
    nav: 'index.html',
    title: 'Post — azer',
    description: 'A post on azer — a small local-first blog.',
  },
  {
    file: 'explore.html',
    view: 'explore.ejs',
    nav: 'explore.html',
    title: 'Explore — azer',
    description: 'Links from public APIs — a small reading corner on azer.',
  },
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const page of pages) {
  const viewPath = path.join(viewsDir, page.view);
  const template = fs.readFileSync(viewPath, 'utf8');
  const html = ejs.render(
    template,
    {
      page: {
        file: page.file,
        title: page.title,
        description: page.description,
        nav: page.nav,
      },
    },
    { filename: viewPath }
  );
  fs.writeFileSync(path.join(outDir, page.file), html);
}

fs.cpSync(assetsDir, outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, '.nojekyll'), '');

console.log('Built ' + pages.length + ' EJS pages into dist/');
