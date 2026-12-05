/**
 * Layman Word handout — flows, no technical commands.
 * Run: npm run docs:requirements-docx
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
} from 'docx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const outPath = path.join(root, 'docs', 'Nizam-Jewellers-Website-Guide.docx');

function heading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({ text, heading: level, spacing: { before: 240, after: 120 } });
}

function para(text) {
  return new Paragraph({ text, spacing: { after: 120 } });
}

function paraMix(parts) {
  const list = Array.isArray(parts) ? parts : [parts];
  return new Paragraph({
    children: list.map((p) =>
      typeof p === 'string' ? new TextRun({ text: p }) : new TextRun(p),
    ),
    spacing: { after: 120 },
  });
}

function bullet(text) {
  return new Paragraph({ text, bullet: { level: 0 } });
}

function flowRow(steps) {
  const cells = [];
  for (let i = 0; i < steps.length; i++) {
    cells.push(
      new TableCell({
        shading: { fill: i === steps.length - 1 ? 'DCF8C6' : 'FAF8F5', type: ShadingType.CLEAR },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: steps[i], bold: true, size: 20 })],
          }),
        ],
      }),
    );
    if (i < steps.length - 1) {
      cells.push(
        new TableCell({
          width: { size: 400, type: WidthType.DXA },
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: '→', size: 28, color: 'C6A15B' })],
            }),
          ],
        }),
      );
    }
  }
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE },
      left: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      insideHorizontal: { style: BorderStyle.NONE },
      insideVertical: { style: BorderStyle.NONE },
    },
    rows: [new TableRow({ children: cells })],
  });
}

function simpleTable(headers, rows) {
  const headerRow = new TableRow({
    children: headers.map(
      (h) =>
        new TableCell({
          shading: { fill: 'F0EBE3', type: ShadingType.CLEAR },
          children: [new Paragraph({ children: [new TextRun({ text: h, bold: true })] })],
        }),
    ),
  });
  const bodyRows = rows.map(
    (row) =>
      new TableRow({
        children: row.map((c) => new TableCell({ children: [new Paragraph({ text: c })] })),
      }),
  );
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1 },
      bottom: { style: BorderStyle.SINGLE, size: 1 },
      left: { style: BorderStyle.SINGLE, size: 1 },
      right: { style: BorderStyle.SINGLE, size: 1 },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
      insideVertical: { style: BorderStyle.SINGLE, size: 1 },
    },
    rows: [headerRow, ...bodyRows],
  });
}

const doc = new Document({
  title: 'Nizam Jewellers — Website Guide',
  sections: [
    {
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 120 },
          children: [new TextRun({ text: 'Nizam Jewellers', bold: true, size: 36 })],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
          children: [
            new TextRun({ text: 'How the Website Works', size: 28 }),
          ],
        }),
        paraMix([
          { text: 'PHASE 1 — LIVE NOW (FROZEN)', bold: true, size: 22 },
        ]),
        para(
          'Phase 1 is the public showroom: customers browse collections and ask for prices on WhatsApp. No online payment. No staff login for visitors. Bracelet, bangle, earring, and pendant catalogues are built into the site.',
        ),
        heading('Phase 1 includes', HeadingLevel.HEADING_2),
        bullet('All public pages: home, products, detail photos, custom design, try diamond, FAQ, about, contact'),
        bullet('Workshop SKUs with reference codes (e.g. NNP129); WhatsApp + optional enquiry log on server'),
        bullet('Sample rings and necklaces until Phase 2'),
        heading('PHASE 2 — PLANNED', HeadingLevel.HEADING_1),
        para(
          'Private admin panel for your team: manage products and photos in a database without manual file updates. Public website stays the same for customers; APIs will supply the latest catalogue.',
        ),
        bullet('Admin login and product manager (add / edit / remove, upload images)'),
        bullet('Database for categories, products, and enquiry history'),
        bullet('APIs connecting the public site to the database'),
        bullet('Full management of rings and necklaces like other categories'),
        simpleTable(
          ['', 'Phase 1 (now)', 'Phase 2 (planned)'],
          [
            ['Customer site', 'Browse and WhatsApp', 'Same; data from database'],
            ['Update products', 'Developer publishes catalogue', 'Staff use admin panel'],
            ['Admin panel', 'Not for shop staff', 'Secure staff login'],
            ['Database', 'Enquiry log + uploads only', 'Products and enquiries in DB'],
          ],
        ),
        new Paragraph({ text: '' }),

        heading('Phase 1 — What the website is for'),
        bullet('Show collections with photos and descriptions from your workshop'),
        bullet('Let customers pick metal colour, purity, and diamond type before they message you'),
        bullet('Accept custom design requests with an optional reference photo'),
        bullet('Share hallmark information, FAQ, contact details, and your story'),

        heading('Phase 1 — Pages customers use'),
        simpleTable(
          ['Page', 'What they see'],
          [
            ['Home', 'Video, collection categories, introduction'],
            ['Products', 'Browse and filter by category'],
            ['Product detail', 'Top / side / front photos, specifications, WhatsApp price button'],
            ['Custom design', 'Describe a new piece; optional photo upload'],
            ['Try diamond', 'Educational size chart only'],
            ['FAQ / About / Contact', 'Answers, story, phone, WhatsApp, location'],
          ],
        ),

        heading('Phase 1 — Flow: browsing to WhatsApp'),
        flowRow([
          'Open website',
          'Browse products',
          'Open a design',
          'Choose options',
          'WhatsApp price',
          'Chat with shop',
        ]),
        para(
          'The shop receives a message with the product name, reference code (for example NNP129), chosen metal and purity, and a link to the product photos.',
        ),

        heading('Phase 1 — Flow: product price button'),
        bullet('Customer selects Yellow, White, or Rose gold, purity, and diamond type on the product page'),
        bullet('The website builds a summary including the design reference number and photo link'),
        bullet('A copy of the enquiry is saved on the shop server for your records'),
        bullet('WhatsApp opens with the message ready; the customer taps Send to reach +91 86554 31567'),
        para(
          'If saving to the server is temporarily unavailable, WhatsApp still opens with the same summary.',
        ),

        heading('Phase 1 — Flow: custom design'),
        flowRow(['Fill the form', 'Add photo (optional)', 'Photo saved on server', 'WhatsApp opens']),
        para(
          'The WhatsApp message includes the design brief and a link to the uploaded photo when provided.',
        ),

        heading('WhatsApp — official shop number'),
        simpleTable(
          ['Item', 'Detail'],
          [
            ['Phone', '+91 86554 31567'],
            ['WhatsApp link', 'https://wa.me/918655431567'],
            ['Used on', 'Footer, contact page, floating button, product and custom-design buttons'],
          ],
        ),

        heading('Phase 1 — Updating product photos (Phase 2: admin panel)'),
        flowRow([
          'New workshop photos',
          'Developer updates catalogue',
          'Website republished',
          'Customers see new items',
        ]),
        para(
          'Bracelets, bangles, earrings, and pendants use a fixed catalogue built into the website. Yellow gold is shown first; views are top, then side, then front when available.',
        ),

        heading('What is saved when someone enquires'),
        simpleTable(
          ['Enquiry type', 'Saved for the shop', 'Sent on WhatsApp'],
          [
            [
              'Product price',
              'Log entry with time, product code, options, image link',
              'Name, SKU, metal, purity, diamond type, photo link, page link',
            ],
            [
              'Custom design',
              'Log entry plus uploaded photo in server storage',
              'Name, phone, design brief, link to photo if uploaded',
            ],
          ],
        ),

        heading('What the website does not do'),
        bullet('No shopping cart or online payment'),
        bullet('No customer login accounts'),
        bullet('No live stock counter'),
        bullet('No prices shown on screen — quotes are always via WhatsApp'),

        heading('Sign-off checklist (shop owner)'),
        bullet('All main pages work on mobile and desktop'),
        bullet('Product photos load for all live categories'),
        bullet('WhatsApp opens to +91 86554 31567 with correct product reference'),
        bullet('Custom design flow opens WhatsApp; optional photo works'),
        bullet('Footer and contact page show the same WhatsApp number'),

        new Paragraph({
          spacing: { before: 360 },
          children: [
            new TextRun({
              text: 'Document version: December 2026 — Phase 1 frozen; Phase 2 admin, APIs, and database planned.',
              italics: true,
              size: 20,
              color: '666666',
            }),
          ],
        }),
      ],
    },
  ],
});

const buffer = await Packer.toBuffer(doc);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, buffer);
console.log(`Wrote ${path.relative(root, outPath)} (${(buffer.length / 1024).toFixed(1)} KB)`);