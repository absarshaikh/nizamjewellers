import fs from 'fs';

function patchFile(file, pairs) {
  let content = fs.readFileSync(file, 'utf8');
  let out = content;
  for (const [from, to] of pairs) {
    if (from !== to) out = out.split(from).join(to);
  }
  if (out !== content) {
    fs.writeFileSync(`${file}.new`, out);
    fs.renameSync(`${file}.new`, file);
    console.log('ok', file);
  }
}

patchFile('src/styles/trust-credentials-panel.scss', [
  ['  letter-spacing: 0.14em;', '  letter-spacing: var(--letter-spacing-caps);'],
  [
    '  font-size: 0.72rem;\n  font-weight: 600;\n  color: #e8eef4;',
    '  font-size: var(--text-xs);\n  font-weight: 600;\n  color: #f0e6d8;',
  ],
  [
    '  font-size: 0.62rem;\n  color: var(--color-text-muted);',
    '  font-size: var(--text-xs);\n  font-weight: 400;\n  color: rgba(240, 230, 216, 0.82);',
  ],
  ['  font-size: 0.58rem;', '  font-size: var(--text-xs);'],
]);

patchFile('src/app/components/footer/footer.component.scss', [
  ['  color: #cbd5e1;', '  color: #e8ddd0;'],
  ['  color: #94a3b8;', '  color: rgba(232, 221, 208, 0.78);'],
  ['  color: #c6a15b;', '  color: #d4b87a;'],
  ['  color: #e2e8f0;', '  color: #f0e6d8;'],
  ['  color: #64748b;', '  color: rgba(232, 221, 208, 0.55);'],
]);

patchFile('src/app/faq/faq.component.scss', [
  ['  color: #f8fafc;', '  color: var(--color-text);'],
]);

{
  const file = 'src/app/components/product-details/product-details.component.scss';
  let pd = fs.readFileSync(file, 'utf8');
  const before = pd;
  pd = pd.replace(
    /background: #d4af37;\n(\s+)color: var\(--color-bg\);/gi,
    'background: var(--color-gold-fill);\n$1color: var(--color-on-gold);',
  );
  pd = pd.replace(
    /background: #d4af37;\n(\s+)color: black;/gi,
    'background: var(--color-gold-fill);\n$1color: var(--color-on-gold);',
  );
  if (pd !== before) {
    fs.writeFileSync(`${file}.new`, pd);
    fs.renameSync(`${file}.new`, file);
    console.log('ok', file);
  }
}

{
  const file = 'src/app/pages/diamond-try/diamond-try.component.scss';
  let dt = fs.readFileSync(file, 'utf8');
  const before = dt;
  dt = dt.replace(/background:\s*#d4af37/gi, 'background: var(--color-gold-fill)');
  dt = dt.replace(/color:\s*var\(--color-bg\)/gi, 'color: var(--color-on-gold)');
  if (dt !== before) {
    fs.writeFileSync(`${file}.new`, dt);
    fs.renameSync(`${file}.new`, file);
    console.log('ok', file);
  }
}

{
  const file = 'src/app/faq/faq.component.scss';
  let faq = fs.readFileSync(file, 'utf8');
  const before = faq;
  faq = faq.replace(/background:\s*#d4af37/gi, 'background: var(--color-gold-fill)');
  faq = faq.replace(
    /\.cta-button[^}]*color:\s*[^;]+;/,
    (m) => m.replace(/color:\s*[^;]+;/, 'color: var(--color-on-gold);'),
  );
  if (faq !== before) {
    fs.writeFileSync(`${file}.new`, faq);
    fs.renameSync(`${file}.new`, file);
    console.log('ok faq buttons', file);
  }
}

patchFile('src/styles/trust-badges.scss', [
  ['  font-size: 0.65rem;\n  font-weight: 500;', '  font-size: var(--text-xs);\n  font-weight: 500;'],
  ['  font-size: 0.65rem;\n  color: var(--color-gold-text);', '  font-size: var(--text-xs);\n  color: var(--color-gold-text);'],
  ['  font-size: 0.62rem;', '  font-size: var(--text-xs);'],
]);

{
  const file = 'src/app/pages/contact/contact.component.scss';
  let c = fs.readFileSync(file, 'utf8');
  const before = c;
  c = c.replace(
    /\.field input[\s\S]*?font-size: var\(--text-sm\);/,
    (m) => m.replace('font-size: var(--text-sm);', 'font-size: var(--text-base);'),
  );
  if (c !== before) {
    fs.writeFileSync(`${file}.new`, c);
    fs.renameSync(`${file}.new`, file);
    console.log('ok', file);
  }
}

{
  const file = 'src/app/pages/diamond-try/diamond-try.component.scss';
  let dt = fs.readFileSync(file, 'utf8');
  const before = dt;
  dt = dt.replace(/font-size: 0\.65rem;/g, 'font-size: var(--text-xs);');
  dt = dt.replace(/font-size: 0\.62rem;/g, 'font-size: var(--text-xs);');
  dt = dt.replace(/color: rgba\(43, 31, 26, 0\.45\);/g, 'color: var(--color-text-subtle);');
  if (dt !== before) {
    fs.writeFileSync(`${file}.new`, dt);
    fs.renameSync(`${file}.new`, file);
    console.log('ok diamond-try type', file);
  }
}