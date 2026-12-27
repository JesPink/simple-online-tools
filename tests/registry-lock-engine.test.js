import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const modulePath = fileURLToPath(new URL('../scripts/registry-lock.js', import.meta.url));
const workerSource =
  'import { updateJsonRegistryEntry } from ' + JSON.stringify(pathToFileURL(modulePath).href) + ';' +
  ' const [registryPath, slug] = process.argv.slice(1);' +
  ' updateJsonRegistryEntry(registryPath, { slug });';

function addEntryInChild(registryPath, slug) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [
      '--input-type=module', '-e', workerSource, registryPath, slug
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', chunk => { stderr += chunk.toString(); });
    child.on('error', reject);
    child.on('close', code => {
      if (code === 0) resolve();
      else reject(new Error('Registry writer ' + slug + ' failed (' + code + '): ' + stderr));
    });
  });
}

test('concurrent scaffolder processes preserve every registry entry', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-registry-lock-'));
  const registryPath = path.join(directory, 'tool-registry.json');
  const slugs = ['alpha-tool', 'bravo-tool', 'charlie-tool', 'delta-tool', 'echo-tool', 'foxtrot-tool'];
  fs.writeFileSync(registryPath, '[]\n', 'utf8');

  try {
    await Promise.all(slugs.map(slug => addEntryInChild(registryPath, slug)));
    const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
    assert.deepEqual(registry.map(entry => entry.slug).sort(), [...slugs].sort());
    assert.equal(fs.existsSync(registryPath + '.lock'), false);
    assert.deepEqual(fs.readdirSync(directory), ['tool-registry.json']);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('recovers a registry lock left by a process that no longer exists', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-registry-stale-lock-'));
  const registryPath = path.join(directory, 'tool-registry.json');
  fs.writeFileSync(registryPath, '[]\n', 'utf8');
  fs.writeFileSync(registryPath + '.lock', String(Number.MAX_SAFE_INTEGER), 'utf8');

  try {
    await addEntryInChild(registryPath, 'recovered-tool');
    const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
    assert.deepEqual(registry.map(entry => entry.slug), ['recovered-tool']);
    assert.equal(fs.existsSync(registryPath + '.lock'), false);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
