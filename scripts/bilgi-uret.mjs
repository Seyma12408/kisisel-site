// Bana sor bilgisini tek kaynaktan (src/data) üretip Worker'a yazar.
// Neden: yeni proje ya da sertifika eklenince site ile Worker'ın bildiği aynı kalsın.
import { createServer } from 'vite';
import { writeFileSync } from 'node:fs';

const sunucu = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
try {
  const { bilgiMetni } = await sunucu.ssrLoadModule('/src/data/bilgi.ts');
  const metin = bilgiMetni().replaceAll('`', "'").replaceAll('${', '$ {');
  writeFileSync('worker/src/bilgi.js', `// Bu dosya otomatik üretilir: npm run bilgi\n// Elle değiştirme; src/data/projects.json ve src/data/ozgecmis.ts dosyalarını düzenle.\nexport const BILGI = \`\n${metin}\n\`;\n`);
  console.log('worker/src/bilgi.js yazıldı:', metin.length, 'karakter');
} finally { await sunucu.close(); }
