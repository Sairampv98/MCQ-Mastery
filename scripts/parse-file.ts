import fs from 'fs/promises';
import path from 'path';
import { parseMCQText } from '../src/utils/parser';

async function main() {
  const arg = process.argv[2];
  if (!arg) {
    console.error('Usage: npx tsx scripts/parse-file.ts <path-to-text-file>');
    process.exit(2);
  }

  const filePath = path.resolve(process.cwd(), arg);
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = parseMCQText(raw);
    console.log(JSON.stringify(parsed, null, 2));
  } catch (err:any) {
    console.error('Error:', err.message || err);
    process.exit(1);
  }
}

main();
