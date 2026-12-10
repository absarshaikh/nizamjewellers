import fs from 'fs';

const f = 'src/index.html';
let c = fs.readFileSync(f, 'utf8');

if (!c.includes('NIZAM_GA4_ID')) {
  c = c.replace(
    '<head>',
    `<head>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    window.gtag = gtag;
    /** Set your Google Analytics 4 ID, e.g. G-XXXXXXXXXX */
    window.NIZAM_GA4_ID = '';
  </script>`,
  );
}

if (!c.includes('googletagmanager.com')) {
  c = c.replace(
    '<link rel="icon"',
    '<link rel="preconnect" href="https://www.googletagmanager.com" crossorigin>\n  <link rel="icon"',
  );
}

fs.writeFileSync(`${f}.new`, c);
fs.renameSync(`${f}.new`, f);
console.log('patched index.html analytics bootstrap');