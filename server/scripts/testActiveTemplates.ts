import dotenv from 'dotenv';
import path from 'path';
import { testActiveErpTemplates } from '../src/services/whatsappService';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  const mobile = process.argv[2] || '6382564062';
  if (!/^\d{10}$/.test(mobile)) {
    throw new Error('Provide a valid 10-digit mobile number: npm run test-active -- 6382564062');
  }
  const res = await testActiveErpTemplates(mobile);
  console.log(
    `Sent ${res.sentCount}/${res.activeCount} active templates to +91 ${res.to} (failed: ${res.failedCount})`
  );
  console.table(res.results);
}

main().catch((err: any) => {
  console.error('Failed to test active templates:', err.response?.data?.error || err.message);
  process.exit(1);
});
