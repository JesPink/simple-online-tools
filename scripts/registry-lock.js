import fs from 'node:fs';

function processIsAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (error.code === 'ESRCH') return false;
    if (error.code === 'EPERM') return true;
    return false;
  }
}

function removeStaleLock(lockPath) {
  try {
    const pid = Number(fs.readFileSync(lockPath, 'utf8').trim());
    if (!Number.isInteger(pid) || pid <= 0 || processIsAlive(pid)) return false;
    fs.unlinkSync(lockPath);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return true;
    return false;
  }
}

function acquireLock(lockPath, timeoutMs, retryDelayMs) {
  const startedAt = Date.now();
  const waitCell = new Int32Array(new SharedArrayBuffer(4));

  while (Date.now() - startedAt < timeoutMs) {
    let descriptor;
    try {
      descriptor = fs.openSync(lockPath, 'wx');
      try {
        fs.writeFileSync(descriptor, String(process.pid) + '\n', 'utf8');
        return descriptor;
      } catch (error) {
        fs.closeSync(descriptor);
        try { fs.unlinkSync(lockPath); } catch {}
        throw error;
      }
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      if (removeStaleLock(lockPath)) continue;
      Atomics.wait(waitCell, 0, 0, retryDelayMs);
    }
  }

  throw new Error('Timed out waiting for tool registry lock: ' + lockPath);
}

/**
 * Add one registry entry under an exclusive cross-process lock.
 * The registry is re-read only after acquiring the lock, then atomically replaced.
 */
export function updateJsonRegistryEntry(registryPath, entry, {
  timeoutMs = 30000,
  retryDelayMs = 25
} = {}) {
  const lockPath = registryPath + '.lock';
  const descriptor = acquireLock(lockPath, timeoutMs, retryDelayMs);
  let temporaryPath;

  try {
    const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
    if (!Array.isArray(registry)) {
      throw new Error('Tool registry must contain a JSON array: ' + registryPath);
    }
    if (registry.some(item => item.slug === entry.slug)) {
      throw new Error('Tool slug already exists in registry: ' + entry.slug);
    }

    registry.push(entry);
    temporaryPath = registryPath + '.' + process.pid + '.' + Date.now() + '.tmp';
    fs.writeFileSync(temporaryPath, JSON.stringify(registry, null, 2) + '\n', {
      encoding: 'utf8',
      flag: 'wx'
    });
    fs.renameSync(temporaryPath, registryPath);
    temporaryPath = null;
  } finally {
    if (temporaryPath) {
      try { fs.unlinkSync(temporaryPath); } catch {}
    }
    fs.closeSync(descriptor);
    try { fs.unlinkSync(lockPath); } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
}
