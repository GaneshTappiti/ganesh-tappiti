import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const SITE_ORIGIN = 'https://ganeshtappiti.ganeshtappitii.workers.dev';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { data: {}, body: normalized };
  }
  const end = normalized.indexOf('\n---\n', 4);
  if (end === -1) {
    return { data: {}, body: normalized };
  }
  const fmText = normalized.slice(4, end);
  const body = normalized.slice(end + 5).trim();
  const data = {};
  let currentListKey = null;

  for (const line of fmText.split('\n')) {
    if (/^\s*-\s+/.test(line) && currentListKey) {
      data[currentListKey].push(line.replace(/^\s*-\s+/, '').trim());
      continue;
    }
    currentListKey = null;
    const match = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!match) continue;
    const [, key, val] = match;
    if (val === '') {
      data[key] = [];
      currentListKey = key;
    } else {
      data[key] = val.replace(/^["']|["']$/g, '').trim();
    }
  }
  return { data, body };
}

function renderInline(text) {
  const codeSpans = [];
  let out = escapeHtml(text).replace(/`([^`]+)`/g, (_, code) => {
    const token = `\u0000CODE${codeSpans.length}\u0000`;
    codeSpans.push(`<code>${code}</code>`);
    return token;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const isExt = /^https?:\/\//i.test(href);
    const attrs = isExt ? ' rel="noopener" target="_blank"' : '';
    const sr = isExt ? '<span class="sr-only"> (opens in a new tab)</span>' : '';
    return `<a href="${escapeHtml(href)}"${attrs}>${label}${sr}</a>`;
  });
  return out.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => codeSpans[Number(i)]);
}

function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }

    if (line.startsWith('```')) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(escapeHtml(lines[i]));
        i++;
      }
      i++;
      html.push(`<pre><code>${codeLines.join('\n')}</code></pre>`);
      continue;
    }

    if (line.startsWith('### ')) {
      html.push(`<h3>${renderInline(line.slice(4).trim())}</h3>`);
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      html.push(`<h2>${renderInline(line.slice(3).trim())}</h2>`);
      i++;
      continue;
    }

    if (line.startsWith('> ')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        quoteLines.push(renderInline(lines[i].slice(2).trim()));
        i++;
      }
      html.push(`<blockquote><p>${quoteLines.join('<br/>')}</p></blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(`<li>${renderInline(lines[i].replace(/^[-*]\s+/, '').trim())}</li>`);
        i++;
      }
      html.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${renderInline(lines[i].replace(/^\d+\.\s+/, '').trim())}</li>`);
        i++;
      }
      html.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith('## ') &&
      !lines[i].startsWith('### ') &&
      !lines[i].startsWith('> ') &&
      !lines[i].startsWith('```') &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    html.push(`<p>${renderInline(paraLines.join(' '))}</p>`);
  }

  return html.join('\n');
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function imageVariants(imagePath) {
  const base = imagePath.replace(/\.webp$/, '');
  return {
    src800: `${base}-800.webp`,
    src1200: `${base}-1200.webp`,
    src1600: `${base}-1600.webp`,
    full: imagePath,
  };
}

const ARROW_SVG = '<svg aria-hidden="true" fill="none" viewBox="0 0 16 16"><path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" stroke-width="1.6"></path></svg>';
const PERSON_LD = `{
 "@context": "https://schema.org",
 "@type": "Person",
 "@id": "${SITE_ORIGIN}/en#person",
 "name": "Ganesh Tappiti",
 "alternateName": "Tappiti Ganesh",
 "url": "${SITE_ORIGIN}/en",
 "jobTitle": "Product designer and full-stack engineer",
 "description": "Product designer and full-stack engineer based in Visakhapatnam, India. Founder of Clstr, India’s verified campus social OS.",
 "email": "mailto:ganeshtappitii@gmail.com",
 "worksFor": { "@type": "Organization", "name": "Clstr", "url": "https://clstr.in" }
}`;

function sharedHead({ title, description, canonicalPath, extraCss = [], extraLdJson = '', ogType = 'website' }) {
  const canonical = `${SITE_ORIGIN}${canonicalPath}`;
  const cssLinks = [
    '/assets/css/bitwip.css?v=b605de9b',
    ...extraCss,
    '/assets/css/p-variantes.css?v=b605de98',
    '/assets/css/p-variantes-lot4.css?v=b605de98',
  ]
    .map((href) => `<link href="${href}" rel="stylesheet"/>`)
    .join('\n');

  return `<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1, viewport-fit=cover" name="viewport"/>
<title>${escapeHtml(title)}</title>
<meta content="${escapeHtml(description)}" name="description"/>
<link href="${canonical}" rel="canonical"/>
<meta content="index,follow,max-image-preview:large" name="robots"/>
<link href="${canonical}" hreflang="en" rel="alternate"/>
<link href="${canonical}" hreflang="x-default" rel="alternate"/>
<meta content="#121414" name="theme-color"/>
<meta content="dark light" name="color-scheme"/>
<meta content="${ogType}" property="og:type"/>
<meta content="en_US" property="og:locale"/>
<meta content="${escapeHtml(title)}" property="og:title"/>
<meta content="${escapeHtml(description)}" property="og:description"/>
<meta content="${canonical}" property="og:url"/>
<meta content="Ganesh Tappiti" property="og:site_name"/>
<meta content="${SITE_ORIGIN}/assets/img/partage/ganesh-share.jpg" property="og:image"/>
<meta content="1200" property="og:image:width"/>
<meta content="630" property="og:image:height"/>
<meta content="image/jpeg" property="og:image:type"/>
<meta content="${escapeHtml(title)}" property="og:image:alt"/>
<meta content="summary_large_image" name="twitter:card"/>
<meta content="${escapeHtml(title)}" name="twitter:title"/>
<meta content="${escapeHtml(description)}" name="twitter:description"/>
<meta content="${SITE_ORIGIN}/assets/img/partage/ganesh-share.jpg" name="twitter:image"/>
<link href="/assets/img/marque/favicon-ganesh.png" rel="icon" type="image/png"/>
<link as="font" crossorigin="" href="/assets/fonts/CabinetGrotesk-900.woff2" rel="preload" type="font/woff2"/>
<link as="script" href="/assets/js/bitwip.js?v=b605de9a" rel="preload"/>
<link as="font" crossorigin="" href="/assets/fonts/CabinetGrotesk-400.woff2" rel="preload" type="font/woff2"/>
<link as="font" crossorigin="" href="/assets/fonts/CabinetGrotesk-500.woff2" rel="preload" type="font/woff2"/>
<link as="font" crossorigin="" href="/assets/fonts/CabinetGrotesk-700.woff2" rel="preload" type="font/woff2"/>
<link as="font" crossorigin="" href="/assets/fonts/ClashDisplay-600.woff2" rel="preload" type="font/woff2"/>
<style>@font-face{font-family:"Cabinet Grotesk";src:url("/assets/fonts/CabinetGrotesk-300.woff2") format("woff2");font-weight:300;font-style:normal;font-display:swap}@font-face{font-family:"Cabinet Grotesk";src:url("/assets/fonts/CabinetGrotesk-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}@font-face{font-family:"Cabinet Grotesk";src:url("/assets/fonts/CabinetGrotesk-500.woff2") format("woff2");font-weight:500;font-style:normal;font-display:swap}@font-face{font-family:"Cabinet Grotesk";src:url("/assets/fonts/CabinetGrotesk-700.woff2") format("woff2");font-weight:700;font-style:normal;font-display:swap}@font-face{font-family:"Cabinet Grotesk";src:url("/assets/fonts/CabinetGrotesk-800.woff2") format("woff2");font-weight:800;font-style:normal;font-display:swap}@font-face{font-family:"Cabinet Grotesk";src:url("/assets/fonts/CabinetGrotesk-900.woff2") format("woff2");font-weight:900;font-style:normal;font-display:block}@font-face{font-family:"Clash Display";src:url("/assets/fonts/ClashDisplay-600.woff2") format("woff2");font-weight:600;font-style:normal;font-display:swap}@font-face{font-family:"Baila";src:url("/assets/fonts/Baila-Regular.woff2") format("woff2"),url("/assets/fonts/Baila-Regular.otf") format("opentype");font-weight:400;font-style:normal;font-display:swap}</style>
${cssLinks}
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${PERSON_LD}</script>
${extraLdJson ? `<script type="application/ld+json">${extraLdJson}</script>` : ''}
<link href="/assets/img/marque/icon-192.png" rel="apple-touch-icon"/>
<link href="/site.webmanifest" rel="manifest"/>`;
}

function sharedChrome(activeSection = '') {
  const cur = (k) => (activeSection === k ? ' aria-current="page"' : '');
  const header = `<a class="skip" href="#contenu">Skip to content</a>
<header class="nav nav--allegee" data-nav="">
<div class="nav__bar">
<a aria-label="Ganesh Tappiti, back to home" class="nav__logo" href="/en">
<img alt="" height="281" src="/assets/img/marque/site-logo-ganesh.svg" width="1201"/>
</a>
<div class="nav__right">
<nav aria-label="Main navigation" class="nav__links">
<div class="nav__item" data-sub="">
<a${cur('services')} href="/en/services">Services</a>
<button aria-controls="sous-expertises" aria-expanded="false" aria-label="Services submenu" class="nav__sub-btn" type="button"><svg aria-hidden="true" fill="none" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5"></path></svg></button>
<div class="sub" id="sous-expertises">
<div class="sub__aside">
<p class="sub__lead">Four disciplines, one <span class="nw">builder<span aria-hidden="true" class="etoile"></span></span></p>
<a class="lnk sub__all" href="/en/services">All my services${ARROW_SVG}</a>
</div>
<div class="sub__main">
<ul class="sub__list">
<li><a href="/en/services#strategy"><span class="sub__txt"><span class="sub__t"><span aria-hidden="true" class="forme forme--sceau forme--lavande"></span>Strategy &amp; consulting</span><span class="sub__s">Turn a fuzzy idea into a plan</span></span>${ARROW_SVG}</a></li>
<li><a href="/en/services#brand"><span class="sub__txt"><span class="sub__t"><span aria-hidden="true" class="forme forme--fleur forme--papaye"></span>Brand &amp; creative</span><span class="sub__s">Design systems people trust</span></span>${ARROW_SVG}</a></li>
<li><a href="/en/services#web"><span class="sub__txt"><span class="sub__t"><span aria-hidden="true" class="forme forme--etoile-huit forme--citron"></span>Web &amp; digital</span><span class="sub__s">Ship a real product, not a mockup</span></span>${ARROW_SVG}</a></li>
<li><a href="/en/services#campaigns"><span class="sub__txt"><span class="sub__t"><span aria-hidden="true" class="forme forme--trefle forme--vert"></span>Campaigns &amp; media</span><span class="sub__s">Reach the right campus</span></span>${ARROW_SVG}</a></li>
</ul>
</div>
</div>
</div>
<div class="nav__item" data-sub="">
<a${cur('work')} href="/en/work">Work</a>
<button aria-controls="sous-realisations" aria-expanded="false" aria-label="Work submenu" class="nav__sub-btn" type="button"><svg aria-hidden="true" fill="none" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5"></path></svg></button>
<div class="sub" id="sous-realisations">
<div class="sub__aside">
<p class="sub__lead">Products, systems and <span class="nw">communities<span aria-hidden="true" class="etoile"></span></span></p>
<a class="lnk sub__all" href="/en/work">View all work${ARROW_SVG}</a>
</div>
<div class="sub__main rea-par-sect">
<p class="sub__k label" id="sous-realisations-s">By discipline</p>
<ul aria-labelledby="sous-realisations-s" class="sub__list sub__list--court">
<li><a href="/en/work#product"><span class="sub__txt"><span class="sub__t">Product</span></span>${ARROW_SVG}</a></li>
<li><a href="/en/work#ai"><span class="sub__txt"><span class="sub__t">AI &amp; experiments</span></span>${ARROW_SVG}</a></li>
<li><a href="/en/work#design"><span class="sub__txt"><span class="sub__t">Design &amp; brand</span></span>${ARROW_SVG}</a></li>
<li><a href="/en/work#community"><span class="sub__txt"><span class="sub__t">Campus &amp; community</span></span>${ARROW_SVG}</a></li>
</ul>
</div>
</div>
</div>
<a${cur('journal')} href="/en/journal">Journal</a>
<div class="nav__item" data-sub="">
<a${cur('about')} href="/en/about">About</a>
<button aria-controls="sous-agence" aria-expanded="false" aria-label="About submenu" class="nav__sub-btn" type="button"><svg aria-hidden="true" fill="none" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5"></path></svg></button>
<div class="sub" id="sous-agence">
<div class="sub__aside">
<p class="sub__lead">The person behind the <span class="nw">build<span aria-hidden="true" class="etoile"></span></span></p>
<a class="lnk sub__all" href="/en/about">About Ganesh${ARROW_SVG}</a>
</div>
<div class="sub__main">
<ul class="sub__list sub__list--duo">
<li class="sub__plein"><a href="/en/about"><span class="sub__txt"><span class="sub__t">My story</span><span class="sub__s">From Vizag to building Clstr</span></span>${ARROW_SVG}</a></li>
<li class="sub__plein"><a href="/en/about#experience"><span class="sub__txt"><span class="sub__t">Experience</span><span class="sub__s">Founder, designer, engineer</span></span>${ARROW_SVG}</a></li>
<li class="sub__plein"><a href="/en/about#skills"><span class="sub__txt"><span class="sub__t">Skills</span><span class="sub__s">Design, code and strategy</span></span>${ARROW_SVG}</a></li>
<li class="sub__plein"><a href="/en/work"><span class="sub__txt"><span class="sub__t">Work</span><span class="sub__s">Things I have shipped</span></span>${ARROW_SVG}</a></li>
</ul>
</div>
</div>
</div>
<a${cur('contact')} href="/en/contact">Contact</a>
</nav>
<a class="btn btn--papaye btn--sm nav__cta" data-cta="contact" href="/en/contact">Let’s talk<span aria-hidden="true" class="btn__arrow">${ARROW_SVG}</span></a>
<button aria-controls="menu" aria-expanded="false" class="nav__burger" data-burger="" type="button">
<span data-burger-label="">Menu</span><span aria-hidden="true" class="nav__burger-ico"></span>
</button>
</div>
</div>
<span aria-hidden="true" class="nav__noir"></span>
</header>
<div aria-label="Menu" class="menu" data-menu="" id="menu" tabindex="-1">
<ul class="menu__links">
<li><div class="menu__row"><a href="/en/services">Services</a><button aria-controls="menu-expertises" aria-expanded="false" aria-label="Services submenu" class="menu__plus" data-menu-sub="" type="button"></button></div>
<ul class="menu__sub" hidden="" id="menu-expertises">
<li><a href="/en/services#strategy"><span aria-hidden="true" class="forme forme--sceau forme--lavande"></span>Strategy &amp; consulting</a></li>
<li><a href="/en/services#brand"><span aria-hidden="true" class="forme forme--fleur forme--papaye"></span>Brand &amp; creative</a></li>
<li><a href="/en/services#web"><span aria-hidden="true" class="forme forme--etoile-huit forme--citron"></span>Web &amp; digital</a></li>
<li><a href="/en/services#campaigns"><span aria-hidden="true" class="forme forme--trefle forme--vert"></span>Campaigns &amp; media</a></li>
</ul></li>
<li><div class="menu__row"><a href="/en/work">Work</a><button aria-controls="menu-realisations" aria-expanded="false" aria-label="Work submenu" class="menu__plus" data-menu-sub="" type="button"></button></div>
<div class="menu__sub" hidden="" id="menu-realisations">
<p class="menu__k label rea-par-sect" id="menu-realisations-s">By discipline</p>
<ul aria-labelledby="menu-realisations-s" class="rea-par-sect">
<li><a href="/en/work#product">Product</a></li>
<li><a href="/en/work#ai">AI &amp; experiments</a></li>
<li><a href="/en/work#design">Design &amp; brand</a></li>
<li><a href="/en/work#community">Campus &amp; community</a></li>
</ul></div></li>
<li><a href="/en/journal">Journal</a></li>
<li><div class="menu__row"><a href="/en/about">About</a><button aria-controls="menu-agence" aria-expanded="false" aria-label="About submenu" class="menu__plus" data-menu-sub="" type="button"></button></div>
<div class="menu__sub" hidden="" id="menu-agence">
<ul class="menu__duo">
<li class="menu__plein"><a href="/en/about">My story</a></li>
<li class="menu__plein"><a href="/en/about#experience">Experience</a></li>
<li class="menu__plein"><a href="/en/about#skills">Skills</a></li>
<li class="menu__plein"><a href="/en/work">Work</a></li>
</ul></div></li>
<li><a href="/en/contact">Contact</a></li>
</ul>
<div class="menu__foot">
<div class="menu__appel">
<p class="menu__contact"><span class="menu__tel-k label">Email</span><a href="mailto:ganeshtappitii@gmail.com">ganeshtappitii@gmail.com</a></p>
<a class="btn btn--papaye btn--sm menu__cta" data-cta="contact" href="/en/contact">Let’s talk<span aria-hidden="true" class="btn__arrow">${ARROW_SVG}</span></a>
</div>
<div aria-label="Local time where I work" class="clocks" role="group">
<a aria-label="Visakhapatnam" class="clock" href="/en/contact"><span class="clock__code">VTZ</span><span class="clock__time c-time" data-tz="Asia/Kolkata">--:--</span></a>
<a aria-label="Singapore" class="clock" href="/en/contact"><span class="clock__code">SIN</span><span class="clock__time c-time" data-tz="Asia/Singapore">--:--</span></a>
<a aria-label="London" class="clock" href="/en/contact"><span class="clock__code">LON</span><span class="clock__time c-time" data-tz="Europe/London">--:--</span></a>
<a aria-label="San Francisco" class="clock" href="/en/contact"><span class="clock__code">SFO</span><span class="clock__time c-time" data-tz="America/Los_Angeles">--:--</span></a>
<a aria-label="New York" class="clock" href="/en/contact"><span class="clock__code">NYC</span><span class="clock__time c-time" data-tz="America/New_York">--:--</span></a>
</div>
</div>
</div>`;

  const footer = `<div class="pied-revele" data-pied-revele=""><div class="pied-revele__in">
<section aria-labelledby="t-cta" class="cta">
<div class="wrap cta__in">
<h2 class="cta__t" data-reveal="" id="t-cta">Let’s build something people <span class="baila">trust</span><span aria-hidden="true" class="etoile"></span></h2>
<div class="cta__side" data-reveal="" style="--d:.1s">
<p class="lead">A product, a campus problem, or a wild idea? I reply within a day.</p>
<a class="btn btn--papaye" data-cta="contact" href="/en/contact">Start a conversation<span aria-hidden="true" class="btn__arrow">${ARROW_SVG}</span></a>
<p class="cta__direct"><a href="mailto:ganeshtappitii@gmail.com">ganeshtappitii@gmail.com</a></p>
</div>
</div>
</section>
<footer class="pied">
<div class="wrap">
<div aria-hidden="true" class="pied__sep"><span class="pied__fil"></span><svg class="pied__forme is-1" fill="#FC622A" focusable="false" viewBox="0 0 32 32"><path d="M15.9985 7.58776L11.0554 0L11.2967 9.19443L3.05309 6.11119L8.389 13.3997L0 15.9984L8.389 18.6003L3.05309 25.8888L11.2967 22.8056L11.0554 32L15.9985 24.4122L20.9415 32L20.7003 22.8056L28.9438 25.8888L23.6079 18.6003L32 15.9984L23.6079 13.3997L28.9438 6.11119L20.7003 9.19443L20.9415 0L15.9985 7.58776Z"></path></svg><svg class="pied__forme is-2" fill="#BCA8D1" focusable="false" viewBox="0 0 32 32"><path d="M16 0L16.9839 3.43233C18.5886 9.03271 22.9673 13.4114 28.5677 15.0161L32 16L28.5677 16.9839C22.9673 18.5886 18.5886 22.9673 16.9839 28.5677L16 32L15.0161 28.5677C13.4114 22.9673 9.0327 18.5886 3.43233 16.9839L0 16L3.43233 15.0161C9.0327 13.4114 13.4114 9.03271 15.0161 3.43233L16 0Z"></path></svg><svg class="pied__forme is-3" fill="#CCEA2C" focusable="false" viewBox="0 0 32 32"><path d="M16.8678 11.9092C26.06 -3.96974 2.93999 -3.96974 12.1322 11.9092C2.93999 -3.96974 -8.62329 16 9.7645 16C-8.62329 16 2.93999 35.9697 12.1322 20.0908C2.93999 35.9697 26.06 35.9697 16.8678 20.0908C26.06 35.9697 37.6233 16 19.2355 16C37.6233 16 26.06 -3.96974 16.8678 11.9092Z" transform="translate(1.5 0)"></path></svg><span class="pied__metier is-1 forme--sceau forme--lavande"></span><span class="pied__metier is-2 forme--fleur forme--papaye"></span><span class="pied__metier is-3 forme--etoile-huit forme--citron"></span><span class="pied__metier is-4 forme--trefle forme--vert"></span><span class="pied__fil"></span></div>
<div class="groupe__intro">
<p class="groupe__k"><span class="label">Product designer &amp; full-stack engineer</span><img alt="Ganesh Tappiti" class="groupe__mere" decoding="async" height="72" loading="lazy" src="/assets/img/marque/site-logo-ganesh-tappiti.svg" width="602"/></p>
</div>
<nav aria-label="Footer" class="pied__cols">
<div class="pied__col">
<p class="label">Services</p>
<a href="/en/services#strategy"><span aria-hidden="true" class="forme forme--sceau forme--lavande"></span>Strategy &amp; consulting</a>
<a href="/en/services#brand"><span aria-hidden="true" class="forme forme--fleur forme--papaye"></span>Brand &amp; creative</a>
<a href="/en/services#web"><span aria-hidden="true" class="forme forme--etoile-huit forme--citron"></span>Web &amp; digital</a>
<a href="/en/services#campaigns"><span aria-hidden="true" class="forme forme--trefle forme--vert"></span>Campaigns &amp; media</a>
</div>
<div class="pied__col">
<p class="label">Explore</p>
<a href="/en/about">About me</a>
<a href="/en/work">Work</a>
<a href="/en/journal">Journal</a>
<a href="/en/about#experience">Experience</a>
<a href="/en/about#skills">Skills</a>
<a href="/en/contact">Contact</a>
</div>
<div class="pied__col">
<p class="label">Based in</p>
<a href="/en/contact">Visakhapatnam<span class="c-time" data-tz="Asia/Kolkata">--:--</span></a>
<a href="/en/contact">Bengaluru<span class="c-time" data-tz="Asia/Kolkata">--:--</span></a>
<a href="/en/contact">Hyderabad<span class="c-time" data-tz="Asia/Kolkata">--:--</span></a>
<a href="/en/contact">Remote, worldwide</a>
</div>
<div class="pied__col">
<p class="label">Get in touch</p>
<a href="mailto:ganeshtappitii@gmail.com">ganeshtappitii@gmail.com</a>
<a href="https://www.linkedin.com/in/ganeshtappiti" rel="noopener" target="_blank">LinkedIn<span class="sr-only"> (opens in a new tab)</span></a>
<a href="https://github.com/GaneshTappiti" rel="noopener" target="_blank">GitHub<span class="sr-only"> (opens in a new tab)</span></a>
<a href="https://x.com/ganeshtappiti" rel="noopener" target="_blank">X<span class="sr-only"> (opens in a new tab)</span></a>
<a href="https://www.instagram.com/ganeshtappiti/" rel="noopener" target="_blank">Instagram<span class="sr-only"> (opens in a new tab)</span></a>
</div>
</nav>
<div class="pied__logo">
<svg aria-label="Ganesh Tappiti" role="img" viewBox="0 0 2350 281" xmlns="http://www.w3.org/2000/svg"><text x="0" y="252" fill="#F8F8F8" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="300" letter-spacing="-6" textLength="2200" lengthAdjust="spacingAndGlyphs">GANESH TAPPITI</text><path d="M2246.44 130.827L2227.12 116.831L2221.07 140.544L2196.39 138.147L2204.81 160.3L2184.82 174.312L2204.56 187.156L2197.15 210.335L2221.50 208.781L2228.48 230.491L2248.47 216.467L2267.04 230.499L2274.00 208.734L2297.91 208.584L2289.12 186.322L2309.25 173.113L2288.44 161.111L2297.03 136.743L2272.92 138.765L2265.22 116.83L2246.44 130.827Z" fill="#FC622A"></path></svg>
</div>
<div class="pied__bas">
<p data-curseur="Visakhapatnam">© 2026 Ganesh Tappiti.</p>
<p class="pied__legal"><span>Designed and built in Visakhapatnam</span></p>
</div>
</div>
</footer>
</div></div>
<script defer="" src="/assets/js/bitwip.js?v=b605de9a"></script>
<script defer="" src="/assets/js/p-variantes.js?v=b605de98"></script>`;

  return { header, footer };
}

function loadCollection(dirName) {
  const dir = path.join(ROOT, 'content', dirName);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const { data, body } = parseFrontmatter(raw);
      return {
        ...data,
        slug: data.slug || file.replace(/\.md$/, ''),
        bodyHtml: renderMarkdown(body),
      };
    });
}

function writeOut(relPath, html) {
  const full = path.join(PUBLIC, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
}

function buildJournalIndex(posts) {
  const { header, footer } = sharedChrome('journal');
  const categories = ['Product', 'Build', 'Design'];
  const chips = [
    `<button aria-pressed="true" class="chip" data-jcat="" type="button">All</button>`,
    ...categories.map(
      (c) => `<button aria-pressed="false" class="chip" data-jcat="${c.toLowerCase()}" type="button">${c}</button>`
    ),
  ].join('');

  const cards = posts
    .map((p, idx) => {
      const imgs = imageVariants(p.image);
      const featured = idx === 0 ? ' data-taille="g"' : '';
      return `<article class="actu" data-cat="${escapeHtml((p.category || '').toLowerCase())}" data-reveal=""${featured}>
<div class="actu__media"><img alt="${escapeHtml(p.imageAlt || p.title)}" decoding="async" height="900" loading="lazy" sizes="(max-width: 900px) 92vw, 62vw" src="${imgs.full}" srcset="${imgs.src800} 800w, ${imgs.src1200} 1200w" width="1600"/><span aria-hidden="true" class="actu__go">${ARROW_SVG}</span></div>
<p class="qr__client"><span class="label">${escapeHtml(p.category)}</span><span class="tag">${escapeHtml(formatDate(p.date))}</span><span class="tag">${escapeHtml(p.readTime || '4 min read')}</span></p>
<h2 class="actu__t"><a data-verbe="Read note" href="/en/journal/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></h2>
<p class="actu__ex">${escapeHtml(p.excerpt)}</p>
</article>`;
    })
    .join('\n');

  const head = sharedHead({
    title: 'Journal — Ganesh Tappiti',
    description: 'Notes from building Clstr, Spark, and campus software — what shipped, what broke, and what worked.',
    canonicalPath: '/en/journal',
    extraCss: [
      '/assets/css/p-realisations.css?v=b605de98',
      '/assets/css/p-journal.css?v=b605de98',
      '/assets/css/p-variantes-rea.css?v=b605de98',
      '/assets/css/p-content.css?v=2',
    ],
  });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
${head}
</head>
<body data-landing="" data-outil="" data-page="journal" data-type-page="journal" data-variante="allegee">
${header}
<main class="vx--allegee vr vl" id="contenu">
<section aria-labelledby="vh-t" class="vl-haut">
<div class="wrap vl-haut__cadre">
<div class="vl-haut__txt">
<h1 class="vl-haut__t" id="vh-t" style="--approche:0.076em"><span class="nw">Journal<span aria-hidden="true" class="etoile"></span></span></h1>
<p class="vl-haut__p">Builder’s log from shipping Clstr, Spark, and campus systems — short, honest teardowns on product, engineering, and design.</p>
<p class="jr-head-link"><a class="lnk" href="/en/work">Looking for case studies? View Work${ARROW_SVG}</a></p>
</div>
</div>
</section>
<section aria-labelledby="t-journal-list" class="sec noir-suite jr vr-projets" id="projets">
<div class="wrap">
<h2 class="sr-only" id="t-journal-list">All articles</h2>
<div class="rea-filtres jr__filtres">
<p class="head__k label jr__k"><span class="head__n">01</span>Topics</p>
<div aria-label="Filter by topic" class="chips" role="group">${chips}</div>
</div>
<div class="jr__grid" data-journal-grid="">
${cards}
</div>
</div>
</section>
</main>
${footer}
<script>
(function(){
  var chips=[].slice.call(document.querySelectorAll('[data-jcat]'));
  var cards=[].slice.call(document.querySelectorAll('[data-journal-grid] > article'));
  chips.forEach(function(btn){
    btn.addEventListener('click',function(){
      var cat=btn.getAttribute('data-jcat');
      chips.forEach(function(b){b.setAttribute('aria-pressed',String(b===btn))});
      var shown=0;
      cards.forEach(function(c){
        var ok=!cat||c.getAttribute('data-cat')===cat;
        c.hidden=!ok;
        if(ok){
          if(shown===0)c.setAttribute('data-taille','g');
          else c.removeAttribute('data-taille');
          shown++;
        }
      });
    });
  });
})();
</script>
</body>
</html>`;

  writeOut('en/journal/index.html', html);
}

function buildBlogPost(post, idx, posts) {
  const { header, footer } = sharedChrome('journal');
  const imgs = imageVariants(post.image);
  const prev = posts[idx + 1] || null;
  const next = posts[idx - 1] || null;
  const isExternalLive = post.liveUrl && /^https?:\/\//i.test(post.liveUrl);

  const articleLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    image: `${SITE_ORIGIN}${imgs.src1200}`,
    author: { '@id': `${SITE_ORIGIN}/en#person` },
    publisher: { '@id': `${SITE_ORIGIN}/en#person` },
    mainEntityOfPage: `${SITE_ORIGIN}/en/journal/${post.slug}`,
  });

  const head = sharedHead({
    title: `${post.title} — Ganesh Tappiti`,
    description: post.excerpt,
    canonicalPath: `/en/journal/${post.slug}`,
    extraCss: ['/assets/css/p-content.css?v=2'],
    extraLdJson: articleLd,
    ogType: 'article',
  });

  const navCards = [
    prev
      ? `<a class="art-nav__card" href="/en/journal/${escapeHtml(prev.slug)}"><span class="art-nav__k label">← Older note</span><span class="art-nav__t">${escapeHtml(prev.title)}</span></a>`
      : `<div></div>`,
    next
      ? `<a class="art-nav__card" href="/en/journal/${escapeHtml(next.slug)}"><span class="art-nav__k label">Newer note →</span><span class="art-nav__t">${escapeHtml(next.title)}</span></a>`
      : `<a class="art-nav__card" href="/en/work"><span class="art-nav__k label">Next step →</span><span class="art-nav__t">Explore live products &amp; case studies</span></a>`,
  ].join('');

  const liveCta = post.liveUrl
    ? `<a class="btn btn--papaye btn--sm" href="${escapeHtml(post.liveUrl)}"${isExternalLive ? ' rel="noopener" target="_blank"' : ''}>${escapeHtml(post.liveLabel || 'See project')}<span aria-hidden="true" class="btn__arrow">${ARROW_SVG}</span></a>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
${head}
</head>
<body data-landing="" data-outil="" data-page="journal-article" data-type-page="journal" data-variante="allegee">
${header}
<main class="vx--allegee vl vp" id="contenu">
<section aria-labelledby="art-t" class="phero phero--compact">
<div class="wrap">
<nav aria-label="Breadcrumb" class="phero__crumb label">
<a href="/en">Home</a><span aria-hidden="true">/</span><a href="/en/journal">Journal</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(post.category)}</span>
</nav>
<h1 class="phero__title" id="art-t">${escapeHtml(post.title)}</h1>
<p class="phero__sub">${escapeHtml(post.excerpt)}</p>
<div class="phero__meta-bar">
<span class="tag">${escapeHtml(post.category)}</span>
<span class="tag"><time datetime="${escapeHtml(post.date)}">${escapeHtml(formatDate(post.date))}</time></span>
<span class="tag">${escapeHtml(post.readTime || '4 min read')}</span>
</div>
</div>
</section>
<section class="sec papier" data-jonction="feuille">
<div class="wrap art-grid">
<aside class="art-aside">
<a class="lnk" href="/en/journal">← Back to Journal</a>
<dl class="art-meta-list">
<div class="art-meta-item"><dt class="label">Author</dt><dd>Ganesh Tappiti</dd></div>
<div class="art-meta-item"><dt class="label">Published</dt><dd>${escapeHtml(formatDate(post.date))}</dd></div>
<div class="art-meta-item"><dt class="label">Topic</dt><dd>${escapeHtml(post.category)}</dd></div>
</dl>
${liveCta}
</aside>
<article class="art-main">
<div class="art-cover"><img alt="${escapeHtml(post.imageAlt || post.title)}" decoding="async" height="900" sizes="(max-width: 900px) 92vw, 60vw" src="${imgs.src1200}" srcset="${imgs.src800} 800w, ${imgs.src1200} 1200w, ${imgs.src1600} 1600w" width="1600"/></div>
<div class="prose art-prose">
${post.bodyHtml}
</div>
<nav aria-label="More notes" class="art-nav">
${navCards}
</nav>
</article>
</div>
</section>
</main>
${footer}
</body>
</html>`;

  writeOut(`en/journal/${post.slug}/index.html`, html);
}

function buildCaseStudy(cs, idx, cases) {
  const { header, footer } = sharedChrome('work');
  const imgs = imageVariants(cs.image);
  const next = cases[(idx + 1) % cases.length];
  const isExternalLive = cs.liveUrl && /^https?:\/\//i.test(cs.liveUrl);

  const workLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: cs.title,
    description: cs.summary,
    image: `${SITE_ORIGIN}${imgs.src1200}`,
    creator: { '@id': `${SITE_ORIGIN}/en#person` },
    url: `${SITE_ORIGIN}/en/work/${cs.slug}`,
  });

  const head = sharedHead({
    title: `${cs.title} Case Study — Ganesh Tappiti`,
    description: cs.summary,
    canonicalPath: `/en/work/${cs.slug}`,
    extraCss: ['/assets/css/p-content.css?v=2'],
    extraLdJson: workLd,
  });

  const metricsHtml = Array.isArray(cs.metrics) && cs.metrics.length
    ? `<div class="art-metrics">
<p class="art-metrics__k label">Verified proof</p>
<ul class="puces">${cs.metrics.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
</div>`
    : '';

  const liveBtn = cs.liveUrl
    ? `<a class="btn btn--papaye" href="${escapeHtml(cs.liveUrl)}"${isExternalLive ? ' rel="noopener" target="_blank"' : ''}>${escapeHtml(cs.liveLabel || 'Open live site')}<span aria-hidden="true" class="btn__arrow">${ARROW_SVG}</span></a>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
${head}
</head>
<body data-landing="" data-outil="" data-page="case-study" data-type-page="projet" data-variante="allegee">
${header}
<main class="vx--allegee vl vp" id="contenu">
<section aria-labelledby="cs-t" class="phero phero--compact">
<div class="wrap">
<nav aria-label="Breadcrumb" class="phero__crumb label">
<a href="/en">Home</a><span aria-hidden="true">/</span><a href="/en/work">Work</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHtml(cs.title)}</span>
</nav>
<h1 class="phero__title" id="cs-t">${escapeHtml(cs.title)}</h1>
<p class="phero__sub">${escapeHtml(cs.summary)}</p>
<div class="phero__meta-bar">
<span class="tag">${escapeHtml(cs.kicker)}</span>
<span class="tag">${escapeHtml(cs.place)}</span>
<span class="tag">${escapeHtml(cs.timeline)}</span>
</div>
<div class="phero__actions">
${liveBtn}
<a class="lnk" href="/en/contact?project=${encodeURIComponent(cs.title)}">Build something similar${ARROW_SVG}</a>
</div>
</div>
</section>
<section class="sec papier" data-jonction="feuille">
<div class="wrap art-grid">
<aside class="art-aside">
<a class="lnk" href="/en/work">← All work</a>
<dl class="art-meta-list">
<div class="art-meta-item"><dt class="label">Role</dt><dd>${escapeHtml(cs.role)}</dd></div>
<div class="art-meta-item"><dt class="label">Discipline</dt><dd>${escapeHtml(cs.discipline)}</dd></div>
<div class="art-meta-item"><dt class="label">Stack</dt><dd>${escapeHtml(cs.stack)}</dd></div>
<div class="art-meta-item"><dt class="label">Timeline</dt><dd>${escapeHtml(cs.timeline)}</dd></div>
</dl>
${metricsHtml}
</aside>
<article class="art-main">
<div class="art-cover"><img alt="${escapeHtml(cs.imageAlt || cs.title)}" decoding="async" height="900" sizes="(max-width: 900px) 92vw, 60vw" src="${imgs.src1200}" srcset="${imgs.src800} 800w, ${imgs.src1200} 1200w, ${imgs.src1600} 1600w" width="1600"/></div>
<div class="prose art-prose">
${cs.bodyHtml}
</div>
<nav aria-label="More case studies" class="art-nav">
<a class="art-nav__card" href="/en/work"><span class="art-nav__k label">← Back</span><span class="art-nav__t">All projects &amp; case studies</span></a>
<a class="art-nav__card" href="/en/work/${escapeHtml(next.slug)}"><span class="art-nav__k label">Next case study →</span><span class="art-nav__t">${escapeHtml(next.title)} — ${escapeHtml(next.kicker)}</span></a>
</nav>
</article>
</div>
</section>
</main>
${footer}
</body>
</html>`;

  writeOut(`en/work/${cs.slug}/index.html`, html);
}

function syncHomeBuildersLog(posts) {
  const homePath = path.join(PUBLIC, 'en', 'index.html');
  let html = fs.readFileSync(homePath, 'utf8');
  const top3 = posts.slice(0, 3);
  const cardsHtml = top3
    .map((p, i) => {
      const imgs = imageVariants(p.image);
      const delay = i === 0 ? '' : ` style="--d:.${i * 8 < 10 ? '0' : ''}${i * 8}s"`;
      return `<article class="post" data-reveal=""${delay}>
<div class="post__media"><img alt="${escapeHtml(p.title)}" src="${imgs.src800}" data-tard="" decoding="async" height="800" loading="lazy" width="800"/></div>
<p class="post__meta label"><span>${escapeHtml(p.category)}</span><time datetime="${escapeHtml(p.date)}">${escapeHtml(formatDate(p.date))}</time></p>
<h3 class="post__t"><a data-verbe="Read note" href="/en/journal/${escapeHtml(p.slug)}">${escapeHtml(p.title)}</a></h3>
</article>`;
    })
    .join('\n');

  html = html.replace(
    /<div class="posts posts--trois">[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/section>/,
    `<div class="posts posts--trois">\n${cardsHtml}\n</div>\n</div>\n</div>\n</section>`
  );

  html = html.replace(
    `<div class="head__side" data-reveal="" style="--d:.1s">\n<p class="head__i">Short, honest notes on what I ship, what breaks, and what I learn fixing it.</p>\n<a class="lnk" href="/en/work">See the work`,
    `<div class="head__side" data-reveal="" style="--d:.1s">\n<p class="head__i">Short, honest notes on what I ship, what breaks, and what I learn fixing it.</p>\n<a class="lnk" href="/en/journal">All notes`
  );

  fs.writeFileSync(homePath, html, 'utf8');
}

function syncSitemapAndRoutes(posts, cases) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { path: '/en', title: 'Ganesh Tappiti — product designer & full-stack engineer' },
    { path: '/en/about', title: 'About — Ganesh Tappiti' },
    { path: '/en/work', title: 'Work — Ganesh Tappiti' },
    ...cases.map((c) => ({ path: `/en/work/${c.slug}`, title: `${c.title} Case Study — Ganesh Tappiti` })),
    { path: '/en/journal', title: 'Journal — Ganesh Tappiti' },
    ...posts.map((p) => ({ path: `/en/journal/${p.slug}`, title: `${p.title} — Ganesh Tappiti` })),
    { path: '/en/services', title: 'Services — Ganesh Tappiti' },
    { path: '/en/contact', title: 'Contact — Ganesh Tappiti' },
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${SITE_ORIGIN}${u.path}</loc>
    <lastmod>${today}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(PUBLIC, 'sitemap.xml'), sitemap, 'utf8');

  const routesJson = {
    routes: [
      { path: '/', title: 'Ganesh Tappiti — product designer & full-stack engineer' },
      ...urls,
    ],
  };
  fs.writeFileSync(path.join(PUBLIC, 'manus-routes.json'), JSON.stringify(routesJson, null, 2) + '\n', 'utf8');
}

const posts = loadCollection('blog').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
const cases = loadCollection('cases');

buildJournalIndex(posts);
posts.forEach((p, idx) => buildBlogPost(p, idx, posts));
cases.forEach((c, idx) => buildCaseStudy(c, idx, cases));
syncHomeBuildersLog(posts);
syncSitemapAndRoutes(posts, cases);

console.log(`Built ${posts.length} journal posts and ${cases.length} case studies.`);
