import fs from 'fs';

const f = 'src/app/pages/custom-design/custom-design.component.ts';
let c = fs.readFileSync(f, 'utf8');

if (!c.includes('private readonly analytics')) {
  c = c.replace(
    'private readonly whatsappRequest = inject(WhatsappRequestService);',
    'private readonly whatsappRequest = inject(WhatsappRequestService);\n  private readonly analytics = inject(AnalyticsService);',
  );
}

const marker = '    this.sending = true;\n    this.whatsappRequest\n      .submit(formData)';
if (c.includes(marker) && !c.includes("lead_type: 'custom_design'")) {
  c = c.replace(
    marker,
    `    this.analytics.trackEvent('generate_lead', {
      lead_type: 'custom_design',
      piece_type: this.form.pieceType,
      metal: this.form.metal,
    });

    this.sending = true;
    this.whatsappRequest
      .submit(formData)`,
  );
  c = c.replace(
    'this.whatsappRequest.openWhatsApp(res.data.whatsappShareUrl);',
    `this.whatsappRequest.openWhatsApp(res.data.whatsappShareUrl, {
            source: 'custom_design',
          });`,
  );
  c = c.replace(
    "this.whatsappRequest.openWhatsApp(whatsAppUrl(fallbackLines.join('\\n')));",
    `this.whatsappRequest.openWhatsApp(whatsAppUrl(fallbackLines.join('\\n')), {
            source: 'custom_design_fallback',
          });`,
  );
}

fs.writeFileSync(`${f}.new`, c);
fs.renameSync(`${f}.new`, f);
console.log('patched custom-design analytics');