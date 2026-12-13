import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC_ROOT = path.resolve(__dirname, '..');
const FORBIDDEN_IDENTIFIERS = [
  'fetch',
  'XMLHttpRequest',
  'WebSocket',
  'sendBeacon',
  'EventSource',
];

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'tests') continue;
      files.push(...collectSourceFiles(fullPath));
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

describe('Zero-runtime-network security invariant', () => {
  it('contains no runtime network APIs outside tests', () => {
    const sourceFiles = collectSourceFiles(SRC_ROOT);
    expect(sourceFiles.length).toBeGreaterThan(0);

    const violations: string[] = [];
    for (const filePath of sourceFiles) {
      const content = fs.readFileSync(filePath, 'utf8');
      for (const api of FORBIDDEN_IDENTIFIERS) {
        const regex = new RegExp(`\\b${api}\\b`, 'g');
        if (regex.test(content)) {
          violations.push(`${path.relative(SRC_ROOT, filePath)} uses "${api}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
