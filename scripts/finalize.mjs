import { readFile, writeFile } from 'node:fs/promises';
const site = 'https://satyaprakash2206.github.io/portfolio-website/';
const html = await readFile('dist/index.html', 'utf8');
const metadata = `<link rel="canonical" href="${site}"/><meta property="og:url" content="${site}"/><meta property="og:image" content="${site}social-preview.png"/><meta name="twitter:card" content="summary_large_image"/><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Person',name:'Satya Prakash Tadisetti',jobTitle:'Data & AI Engineer',url:site,sameAs:['https://www.linkedin.com/in/satya-tadisetti-6847b416a/'],email:'mailto:tsprakash2206@gmail.com'})}</script>`;
await writeFile('dist/index.html', html.replace('</head>', `${metadata}</head>`));
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`);
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}</loc></url></urlset>`);
