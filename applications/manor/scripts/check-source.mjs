import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(rootDir, 'src');

function walk(dir, list = []) {
  if (!fs.existsSync(dir)) return list;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, list);
    else list.push(full);
  }
  return list;
}

const errors = [];

if (fs.existsSync(path.join(srcDir, 'server'))) {
  errors.push('FR-019 violation: Next.js must not contain a src/server/ directory.');
}

if (fs.existsSync(path.join(srcDir, 'types'))) {
  errors.push('JavaScript ESM rule violation: src/types/ directory must not exist.');
}

const allFiles = [
  ...walk(srcDir),
  ...walk(path.join(rootDir, 'tests')),
  ...walk(path.join(rootDir, 'scripts')),
];

for (const file of allFiles) {
  const rel = path.relative(rootDir, file).replace(/\\/g, '/');
  const ext = path.extname(file);

  if (ext === '.ts' || ext === '.tsx') {
    errors.push(`TypeScript file not allowed in JavaScript ESM project: ${rel}`);
    continue;
  }

  if (ext === '.js' || ext === '.mjs') {
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (err) {
      errors.push(`Syntax error in ${rel}: ${err.stderr?.toString() || err.message}`);
    }
  }

  if (ext === '.js' || ext === '.jsx') {
    const content = fs.readFileSync(file, 'utf8');
    if (
      rel.startsWith('src/') &&
      rel !== 'src/services/api.js' &&
      /from\s+['"]axios['"]|require\(['"]axios['"]\)/.test(content)
    ) {
      errors.push(`FR-019 violation: axios imported outside src/services/api.js in ${rel}`);
    }

    if (
      (rel.startsWith('src/components/') ||
        rel.startsWith('src/features/') ||
        rel.startsWith('src/app/')) &&
      ext === '.jsx' &&
      /#[0-9a-fA-F]{3,8}\b/.test(content)
    ) {
      errors.push(`FR-019 violation: raw hex color found in component ${rel}`);
    }
  }
}

if (errors.length > 0) {
  for (const msg of errors) {
    process.stderr.write(`${msg}\n`);
  }
  process.exit(1);
}

process.stdout.write(`Verified ${allFiles.length} frontend files (syntax + contract boundaries).\n`);
