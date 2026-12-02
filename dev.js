const { spawn, execFileSync } = require('node:child_process');
const net = require('node:net');
const fs = require('node:fs');
const path = require('node:path');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const nodeDir = path.dirname(process.execPath);
const envWithNode = {
  ...process.env,
  PATH: `${nodeDir}${path.delimiter}${process.env.PATH || ''}`,
};

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(600);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function ensureLocalPostgres() {
  if (await isPortOpen(5432)) {
    return;
  }

  const pgBase = path.join(
    process.env.LOCALAPPDATA || '',
    'Programs',
    'PostgreSQL'
  );
  const pgCtl = path.join(pgBase, 'pgsql', 'bin', 'pg_ctl.exe');
  const pgData = path.join(pgBase, 'data');
  const pgLog = path.join(pgBase, 'postgres.log');

  if (fs.existsSync(pgCtl) && fs.existsSync(pgData)) {
    console.log('[postgres] Starting local PostgreSQL 17 on port 5432...');
    execFileSync(pgCtl, ['-D', pgData, '-l', pgLog, '-o', '-p 5432', 'start'], {
      stdio: 'inherit',
    });
  }
}

function launch(name, dir, args) {
  const child = spawn(npmCmd, args, {
    cwd: path.join(__dirname, dir),
    env: envWithNode,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
}

async function main() {
  try {
    await ensureLocalPostgres();
  } catch (err) {
    console.warn('[postgres] Could not auto-start PostgreSQL:', err.message);
  }

  const serverProc = launch('backend', 'server', ['run', 'dev']);
  const clientProc = launch('frontend', 'client', ['run', 'dev']);

  function shutdown() {
    serverProc.kill();
    clientProc.kill();
    process.exit(0);
  }

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main();
