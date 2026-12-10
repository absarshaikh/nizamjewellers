import fs from 'fs';

const html = `<!doctype html>
<html lang="en-IN">
<head>
  <!-- Google Tag Manager -->
  <script>
    window.dataLayer = window.dataLayer || [];
    window.NIZAM_GTM_ID = 'GTM-NT9XH2C2';
    function gtag() {
      dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag('js', new Date());
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
  </script>
  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-NT9XH2C2"></script>
  <!-- End Google Tag Manager -->
  <meta charset="utf-8">
  <title>Nizam Jewellers | Diamond &amp; Gold Jewellery in Mira Road</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="BIS-registered jeweller in Mira Road, Thane — custom 14K gold and GIA-certified diamond jewellery. In-house workshop, WhatsApp quotes and secure delivery.">
  <meta name="robots" content="index, follow">
  <meta name="geo.region" content="IN-MH">
  <meta name="geo.placename" content="Mira Road">
  <meta name="theme-color" content="#f6f0e6">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Nizam Jewellers">
  <meta property="og:title" content="Nizam Jewellers | Diamond &amp; Gold Jewellery in Mira Road">
  <meta property="og:description" content="Custom gold and diamond jewellery from our Mira Road workshop. Browse designs, try diamond sizes online, and enquire on WhatsApp.">
  <meta property="og:url" content="https://nizamjewellers.vercel.app/">
  <meta property="og:image" content="https://nizamjewellers.vercel.app/assets/images/og-image.jpg">
  <meta property="og:locale" content="en_IN">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Nizam Jewellers | Mira Road, Thane">
  <meta name="twitter:description" content="Hallmark gold and GIA-certified diamonds — enquire on WhatsApp for pricing.">
  <meta name="twitter:image" content="https://nizamjewellers.vercel.app/assets/images/og-image.jpg">

  <link rel="canonical" href="https://nizamjewellers.vercel.app/">

  <link rel="preconnect" href="https://www.googletagmanager.com" crossorigin>
  <link rel="icon" type="image/x-icon" href="favicon.ico">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link
    rel="stylesheet"
    href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&amp;family=Playfair+Display:wght@500;600&amp;display=swap">
  <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>
  <!-- Icons: fa-circle-info, fa-cloud-arrow-up, fa-whatsapp, fa-arrow-up-right-from-square,
       fa-calendar-days, fa-gem, fa-instagram, fa-facebook-f, fa-phone, fa-location-dot
       — see docs/font-awesome-icons.md to replace with inline SVGs and drop this sheet. -->
  <link
    rel="stylesheet"
    href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
</head>
<body>
  <!-- Google Tag Manager (noscript) -->
  <noscript>
    <iframe
      src="https://www.googletagmanager.com/ns.html?id=GTM-NT9XH2C2"
      height="0"
      width="0"
      style="display: none; visibility: hidden"
      title="Google Tag Manager"
    ></iframe>
  </noscript>
  <!-- End Google Tag Manager (noscript) -->
  <app-root></app-root>
</body>
</html>
`;

const target = 'src/index.html';
fs.writeFileSync(`${target}.new`, html);
fs.renameSync(`${target}.new`, target);
console.log('Installed GTM-NT9XH2C2 in', target);