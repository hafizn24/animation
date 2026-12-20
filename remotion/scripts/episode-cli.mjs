#!/usr/bin/env node
// One command surface for every episode:
//
//   npm run episode -- new 1 --title "Episode title"
//   npm run episode -- casual 1 [--dry-run|--force]
//   npm run episode -- tts 1
//   npm run episode -- retime 1
//   npm run episode -- check 1
//   npm run episode -- still 1 --frame=90
//   npm run episode -- sheet 1
//   npm run episode -- render 1
//
// Commands run from remotion/ because the TTS/retime/normalize scripts and the
// Remotion CLI are relative to that package root.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REMOTION = fileURLToPath(new URL('..', import.meta.url));
const REMOTION_CLI = path.join(REMOTION, 'node_modules/@remotion/cli/remotion-cli.js');

const fail = (message) => {
  console.error(`FAIL  ${message}`);
  process.exit(1);
};

const argv = process.argv.slice(2);
const [command, epArg, ...rest] = argv;
const commands = ['new', 'casual', 'tts', 'retime', 'check', 'still', 'sheet', 'render'];

if (!commands.includes(command)) {
  fail(`usage: npm run episode -- <${commands.join('|')}> <number> [--frame=N]`);
}
if (command === 'new') {
  run(process.execPath, [path.join('scripts', 'new-episode.mjs'), epArg, ...rest].filter(Boolean));
  process.exit(0);
}
const episode = Number(epArg);
if (!Number.isInteger(episode) || episode < 1) fail(`episode must be an integer, got ${epArg ?? 'nothing'}`);

let frame = 0;
const passthrough = [];
for (let i = 0; i < rest.length; i++) {
  const arg = rest[i];
  if (arg === '--frame') frame = Number(rest[++i]);
  else if (arg.startsWith('--frame=')) frame = Number(arg.slice('--frame='.length));
  else if (arg === '--dry-run' || arg === '--force') passthrough.push(arg);
  else fail(`unknown option ${arg}`);
}
if (!Number.isInteger(frame) || frame < 0) fail(`--frame must be a non-negative integer, got ${frame}`);

const epDir = `episodes/episode-${episode}`;
const composition = `Episode${episode}`;
const outName = `out/episode-${episode}`;

const pythonScript = (name, ...args) => run('python', [path.join('scripts', name), ...args]);
const remotion = (...args) => run(process.execPath, [REMOTION_CLI, ...args]);

function run(cmd, args) {
  console.log(`\n> ${cmd} ${args.join(' ')}`);
  const result = spawnSync(cmd, args, { cwd: REMOTION, stdio: 'inherit' });
  if (result.status !== 0) fail(`${cmd} ${args[0]} exited ${result.status ?? result.error?.message}`);
}

switch (command) {
  case 'casual':
    pythonScript('casualize_malay.py', path.join('..', epDir), ...passthrough);
    break;
  case 'tts':
    pythonScript('generate_tts.py', path.join('..', epDir));
    break;
  case 'retime':
    pythonScript('retime.py', path.join('..', epDir));
    break;
  case 'check':
    run(process.execPath, [path.join('scripts', 'check-episode.mjs'), epDir]);
    break;
  case 'still':
    remotion('still', 'src/index.js', composition, `${outName}-frame-${frame}.png`,
      `--frame=${frame}`, '--gl=angle');
    break;
  case 'sheet':
    run('python', [path.join('scripts', 'sheet.py'), `${outName}.mp4`, `${outName}-sheet.jpg`]);
    break;
  case 'render':
    run(process.execPath, [path.join('scripts', 'check-episode.mjs'), epDir]);
    remotion('render', 'src/index.js', composition, `${outName}.mp4`, '--codec=h264', '--gl=angle');
    pythonScript('normalize_audio.py', `${outName}.mp4`);
    break;
}
