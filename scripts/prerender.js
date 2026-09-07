const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const dist = path.join(root, 'dist');
const origin = 'https://www.pratix.io';
const metadata = { title: 'Free Schema Generator — JSON-LD Structured Data | Pratix.io', description: 'Free JSON-LD schema generator for structured data: create valid markup for rich results in your browser. No signup, no uploads, unlimited use.', route: '/en/schema-generator' };
const faqs = [
  { q: 'What is a schema generator?', a: 'A schema generator creates JSON-LD structured data that helps search engines understand your page and show rich results such as ratings, prices and FAQ snippets.' },
  { q: 'Is this schema generator free?', a: 'Yes. The Pratix schema generator is completely free, needs no signup and has no usage limits.' },
  { q: 'Does my data leave the browser?', a: 'No. Everything runs locally in your browser, so your content is never uploaded to a server.' },
  { q: 'Which platforms are supported?', a: 'Any website works, with ready presets for Shopify, WooCommerce, Webflow, Wix, Squarespace and Magento.' },
  { q: 'How do I use the generated markup?', a: 'Copy the JSON-LD snippet and paste it into a script tag with type application/ld+json in your page head or body.' },
];
function esc(v) { return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'); }
function decode(v) { const m = v.match(/atob\(\"([A-Za-z0-9+/=]+)\"\)/); if (!m) throw new Error('encoded template not found'); return Buffer.from(m[1], 'base64').toString('utf8'); }
function tag(html, pattern, replacement) { return pattern.test(html) ? html.replace(pattern, replacement) : html.replace('</head>', replacement + '\n</head>'); }
let html = decode(source).replaceAll('https://yourdomain.com', origin);
html = tag(html, /<html\s+lang=\"[^\"]*\"[^>]*>/, `<html lang=\"en\">`);
html = tag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(metadata.title)}</title>`);
html = tag(html, /<meta\s+name=\"description\"[\s\S]*?\/>/, `<meta name=\"description\" content=\"${esc(metadata.description)}\" />`);
html = tag(html, /<link\s+rel=\"canonical\"[^>]*>/, `<link rel=\"canonical\" href=\"${origin}${metadata.route}\" />`);
html = tag(html, /<meta\s+property=\"og:title\"[^>]*>/, `<meta property=\"og:title\" content=\"${esc(metadata.title)}\" />`);
html = tag(html, /<meta\s+property=\"og:description\"[^>]*>/, `<meta property=\"og:description\" content=\"${esc(metadata.description)}\" />`);
html = tag(html, /<meta\s+property=\"og:url\"[^>]*>/, `<meta property=\"og:url\" content=\"${origin}${metadata.route}\" />`);
html = html.replace(/\s*<link\s+rel=\"alternate\"\s+hreflang=\"[^\"]*\"[^>]*>/g, '');
const faqJsonLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
html = html.replace('</head>', `  <meta name=\"twitter:card\" content=\"summary\" />\n  <meta name=\"twitter:title\" content=\"${esc(metadata.title)}\" />\n  <meta name=\"twitter:description\" content=\"${esc(metadata.description)}\" />\n  <link rel=\"alternate\" hreflang=\"en\" href=\"${origin}${metadata.route}\" data-prerender-hreflang=\"true\" />\n  <link rel=\"alternate\" hreflang=\"x-default\" href=\"${origin}${metadata.route}\" data-prerender-hreflang=\"true\" />\n  <script type=\"application/ld+json\" data-faq-jsonld=\"true\">${JSON.stringify(faqJsonLd)}</script>\n</head>`);
const faqSection = faqs.map(f => `<h2>${esc(f.q)}</h2><p>${esc(f.a)}</p>`).join('');
html = html.replace('<body>', `<body>\n<section id=\"prerendered-seo-content\"><h1>${esc(metadata.title)}</h1><p>${esc(metadata.description)}</p><div id=\"faq\">${faqSection}</div></section>`);
fs.rmSync(dist, {recursive:true, force:true});
fs.mkdirSync(path.join(dist, 'en', metadata.route.split('/').pop()), {recursive:true});
fs.writeFileSync(path.join(dist, 'index.html'), html);
fs.writeFileSync(path.join(dist, 'en', metadata.route.split('/').pop(), 'index.html'), html);
console.log('Prerendered 2 English pages into dist/');
