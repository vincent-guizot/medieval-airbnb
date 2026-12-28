import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targetDirs = ['src', 'scripts', 'tests', 'config', 'models', 'migrations', 'seeders'];
const extensions = new Set(['.js', '.mjs', '.cjs']);

function collectFiles(dir, bucket = []) {
  if (!fs.existsSync(dir)) return bucket;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, bucket);
    } else if (extensions.has(path.extname(entry.name))) {
      bucket.push(fullPath);
    }
  }
  return bucket;
}

const files = targetDirs.flatMap((dir) => collectFiles(path.join(rootDir, dir)));
let failed = 0;

for (const file of files) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (error) {
    failed += 1;
    process.stderr.write(`Syntax check failed: ${path.relative(rootDir, file)}\n`);
    if (error.stderr) process.stderr.write(error.stderr.toString());
  }
}

if (failed > 0) {
  process.exit(1);
}

process.stdout.write(`Checked ${files.length} source files with node --check.\n`);
