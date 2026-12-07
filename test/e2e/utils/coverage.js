import fs from 'node:fs';
import path from 'node:path';

export async function saveCoverage(page) {
  if (page.isClosed()) return;
  const coverage = await page.evaluate(() => {
    return globalThis.window.__coverage__;
  });
  console.log('coverage exists?', !!coverage);
  if (!coverage) return;

  const dir = '.nyc_output';

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
  }

  const filePath = path.join(dir, `playwright-coverage-${Date.now()}.json`);

  fs.writeFileSync(filePath, JSON.stringify(coverage), 'utf-8');
}
