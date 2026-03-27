#!/usr/bin/env node
import { spawn } from 'child_process';
import path from 'path';

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const cwd = process.cwd();
const isWin = process.platform === 'win32';

if (dry) {
  console.log(`Detected platform: ${process.platform}`);
  if (isWin) {
    console.log('Action: will run the Windows helper: start-dev.bat');
  } else {
    console.log('Action: will run the POSIX helper: npm run dev');
  }
  process.exit(0);
}

if (isWin) {
  const bat = path.join(cwd, 'start-dev.bat');
  const child = spawn('cmd.exe', ['/c', bat], { stdio: 'inherit', cwd });
  child.on('exit', (code) => process.exit(code));
} else {
  const child = spawn('npm', ['run', 'dev'], { stdio: 'inherit', cwd });
  child.on('exit', (code) => process.exit(code));
}
