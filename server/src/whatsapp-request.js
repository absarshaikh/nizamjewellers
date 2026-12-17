import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { upload, publicUploadPath } from './upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
const logFile = path.join(dataDir, 'whatsapp-inquiries.jsonl');

function ensureDataDir() {
  fs.mkdirSync(dataDir, { recursive: true });
}

/** Must match `whatsappNumber` in src/app/data/site-contact.ts */
const DEFAULT_WHATSAPP_NUMBER = '918655431567';

function shopWhatsappNumber() {
  return String(process.env.WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '');
}

function publicSiteOrigin(req) {
  const fromEnv = process.env.PUBLIC_SITE_URL?.replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
  const host = req.get('x-forwarded-host') || req.get('host');
  return host ? `${proto}://${host}` : 'http://localhost:4200';
}

function absoluteUrl(req, href) {
  if (!href) return '';
  if (/^https?:\/\//i.test(href)) return href;
  const origin = publicSiteOrigin(req);
  return `${origin}${href.startsWith('/') ? href : `/${href}`}`;
}

function appendInquiry(record) {
  ensureDataDir();
  fs.appendFileSync(logFile, `${JSON.stringify(record)}\n`, 'utf8');
}

function buildProductInquiryMessage(fields, imageUrl) {
  return [
    'Nizam Jewellers Inquiry',
    '',
    `Name: ${fields.productName || '—'}`,
    `SKU: ${fields.sku || fields.productId || '—'}`,
    `Category: ${fields.category || '—'}`,
    `Color: ${fields.color || '—'}`,
    `Purity: ${fields.purity || '—'}`,
    `Diamond: ${fields.diamondType || '—'}`,
    fields.sizeNote
      ? `Size: ${fields.sizeNote}`
      : fields.ringSize
        ? `Ring size: ${fields.ringSize}`
        : '',
    fields.description ? `Details: ${fields.description}` : '',
    imageUrl ? `Image: ${imageUrl}` : '',
    fields.productUrl ? `Product link: ${fields.productUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function buildCustomDesignMessage(fields, imageUrl) {
  return [
    'Custom design request — Nizam Jewellers',
    '',
    `Name: ${fields.name || '—'}`,
    fields.phone ? `Phone: +91 ${fields.phone}` : '',
    fields.email ? `Email: ${fields.email}` : '',
    '',
    `Piece: ${fields.pieceType || '—'}`,
    `Metal: ${fields.metal || '—'}`,
    `Purity: ${fields.purity || '—'}`,
    `Stone: ${fields.diamondType || '—'}`,
    fields.budget ? `Budget: ${fields.budget}` : '',
    fields.occasion ? `Occasion: ${fields.occasion}` : '',
    fields.timeline ? `Timeline: ${fields.timeline}` : '',
    fields.sizeNotes ? `Size / fit: ${fields.sizeNotes}` : '',
    '',
    'Design brief:',
    fields.description || '—',
    imageUrl ? `Reference image: ${imageUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function registerWhatsappRoutes(app) {
  app.post('/api/whatsapp/request', upload.single('image'), (req, res) => {
    try {
      const type = String(req.body?.type || '').trim();
      const id = randomUUID();

      let imageUrl = String(req.body?.imageUrl || '').trim();
      if (req.file) {
        imageUrl = absoluteUrl(req, publicUploadPath(req.file.filename));
      } else if (imageUrl) {
        imageUrl = absoluteUrl(req, imageUrl);
      }

      const message =
        type === 'custom_design'
          ? buildCustomDesignMessage(req.body, imageUrl)
          : buildProductInquiryMessage(req.body, imageUrl);

      const whatsappShareUrl = `https://wa.me/${shopWhatsappNumber()}?text=${encodeURIComponent(message)}`;

      const record = {
        id,
        createdAt: new Date().toISOString(),
        type: type || 'unknown',
        fields: { ...req.body },
        imageUrl,
        message,
        whatsappShareUrl,
      };
      appendInquiry(record);

      return res.json({
        data: {
          id,
          imageUrl,
          message,
          whatsappShareUrl,
        },
      });
    } catch (err) {
      return res.status(400).json({ error: err.message || 'Could not prepare WhatsApp message' });
    }
  });
}