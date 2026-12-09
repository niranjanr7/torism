const { spawn } = require('node:child_process');
const http = require('node:http');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const vite = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
const processes = [];
let stopping = false;

function stop(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of processes) {
    if (child.exitCode === null) child.kill();
  }
  process.exitCode = exitCode;
}

function start(args, label) {
  const child = spawn(process.execPath, args, {
    cwd: root,
    env: process.env,
    stdio: 'inherit'
  });
  processes.push(child);
  child.on('error', (error) => {
    console.error(`${label} failed to start: ${error.message}`);
    stop(1);
  });
  child.on('exit', (code) => {
    if (!stopping) {
      console.error(`${label} stopped${code === 0 ? '' : ` with exit code ${code}`}.`);
      stop(code || 1);
    }
  });
}

function apiIsRunning() {
  return new Promise((resolve) => {
    const request = http.get('http://127.0.0.1:3000/api/health', (response) => {
      response.resume();
      resolve(response.statusCode === 200);
    });
    request.setTimeout(1000, () => request.destroy());
    request.on('error', () => resolve(false));
  });
}

process.once('SIGINT', () => stop());
process.once('SIGTERM', () => stop());

async function run() {
  console.log('Starting Torism development servers...');
  console.log('Frontend: http://localhost:5173/');
  console.log('API health: http://localhost:3000/api/health');
  if (await apiIsRunning()) {
    console.log('API already running; reusing it.');
  } else {
    start(['src/server.js'], 'API server');
  }
  start([vite, '--config', 'client/vite.config.mjs'], 'Frontend server');
}

run().catch((error) => {
  console.error(`Development servers failed to start: ${error.message}`);
  stop(1);
});
