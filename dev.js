const { spawn } = require('node:child_process');
const path = require('node:path');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function launch(name, dir, args) {
  const child = spawn(npmCmd, args, {
    cwd: path.join(__dirname, dir),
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

const serverProc = launch('backend', 'server', ['run', 'dev']);
const clientProc = launch('frontend', 'client', ['run', 'dev']);

function shutdown() {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
