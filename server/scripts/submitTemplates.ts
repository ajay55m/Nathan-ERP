import dotenv from 'dotenv';
import path from 'path';
import { submitAllErpTemplates } from '../src/services/whatsappService';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  const result = await submitAllErpTemplates();
  console.log('WABA ID:', result.wabaId);
  console.log('Summary:', result.summary);
  console.table(
    result.results.map((r) => ({
      name: r.name,
      module: r.module,
      lang: r.language,
      category: r.category,
      action: r.action,
      status: r.status,
      error: r.error || '',
    }))
  );
}

main().catch((err: any) => {
  console.error('Failed to submit templates:', err.response?.data?.error || err.message);
  process.exit(1);
});
