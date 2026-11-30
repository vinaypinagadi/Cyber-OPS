import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

function getLanAddresses(): string[] {
  const interfaces = os.networkInterfaces();
  const ips: string[] = [];
  for (const list of Object.values(interfaces)) {
    if (!list) continue;
    for (const addr of list) {
      if (addr.family === 'IPv4' && !addr.internal) {
        ips.push(addr.address);
      }
    }
  }
  return ips;
}

const port = process.env.PORT || '3000';
const buildDir = path.join(process.cwd(), '.next');

if (!fs.existsSync(buildDir)) {
  console.error('[classroom] Missing production build (.next). Run `npm run build` first.');
  process.exit(1);
}

const lanIps = getLanAddresses();
console.log('\n==================================================');
console.log(' CyberOPS Classroom LAN Server (No Login · IndexedDB)');
console.log('==================================================');
console.log(` Local URL:     http://localhost:${port}`);
if (lanIps.length > 0) {
  for (const ip of lanIps) {
    console.log(` Student URL:   http://${ip}:${port}`);
  }
} else {
  console.log(' Student URL:   (No external IPv4 interface detected)');
}
console.log('==================================================\n');

const nextCli = path.join(process.cwd(), 'node_modules', 'next', 'dist', 'bin', 'next');

const child = spawn(process.execPath, [nextCli, 'start', '-H', '0.0.0.0', '-p', port], {
  stdio: 'inherit',
});

child.on('exit', (code) => {
  process.exit(code ?? 0);
});
