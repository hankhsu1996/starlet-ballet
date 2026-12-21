import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile, readdir, mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn, execFileSync} from 'node:child_process';
import {tree} from '../site/js/tree.js';
import {timeline, advance, dissolve, grown} from '../site/js/timeline.js';

for (const file of await readdir('site/js')) {
  execFileSync(process.execPath, ['--check', 'site/js/' + file]);
}
assert.equal(dissolve(grown + 30), 0);
assert.equal(dissolve(grown + 30.5), 0);
assert.ok(Math.abs(dissolve(grown + 31.9) - .5) < 1e-6);
assert.equal(dissolve(grown + 33), 1);
assert.equal(dissolve(grown + 34.99), 1);
assert.equal(advance(grown + 34.99, .02, false), 0);
assert.equal(advance(grown + 31, .02, true), grown);
assert.equal(advance(4, .02, true), 4.02);
assert.deepEqual(timeline(0), Array(8).fill(0));
assert.equal(timeline(7)[0], 0);
assert.ok(timeline(8)[0] > 0 && timeline(8)[5] > 0);
assert.deepEqual(timeline(grown), Array(8).fill(1));
assert(tree.length > 10000 && tree.every(p => p.k >= 0 && Object.values(p).every(Number.isFinite)));

const browser = process.env.CHROME_BIN || (process.platform === 'win32'
  ? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : 'google-chrome');
const harness = await readFile('tests/frame.html');
let report;
const server = createServer(async (req, res) => {
  if (req.url === '/result' && req.method === 'POST') {
    let message = '';
    for await (const chunk of req) message += chunk;
    res.writeHead(204).end();
    report(message);
    return;
  }
  const path = req.url.split('?')[0];
  if (path === '/') return res.writeHead(200, {'Content-Type':'text/html'}).end(harness);
  const file = path === '/starlet-ballet/' ? 'index.html' : path.split('/starlet-ballet/')[1];
  if (file && /^(style\.css|index\.html|js\/[a-z]+\.js)$/.test(file)) {
    const mime = {css:'text/css', html:'text/html', js:'text/javascript'};
    try {
      const data = await readFile('site/' + file);
      return res.writeHead(200, {'Content-Type':mime[file.split('.').pop()]}).end(data);
    } catch {}
  }
  res.writeHead(404).end();
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
try {
  for (const size of ['1280x720', '390x844', '390x844-fallback']) {
    const dir = await mkdtemp(join(tmpdir(), 'valley-test-'));
    try {
      const child = spawn(browser, ['--headless', '--no-first-run', '--no-default-browser-check',
        '--user-data-dir=' + dir, '--enable-unsafe-swiftshader', '--disable-background-networking',
        ...(size.endsWith('fallback') ? ['--disable-webgl'] : []),
        '--disable-dev-shm-usage', '--disable-renderer-backgrounding',
        'http://127.0.0.1:' + server.address().port + '/?' + size],
        {windowsHide:true, timeout:45000});
      let diagnostics = '';
      child.stderr.on('data', chunk => diagnostics = (diagnostics + chunk).slice(-1800));
      const closed = new Promise(resolve => child.once('close', resolve));
      try {
        const result = await new Promise((resolve,reject) => {
          report = resolve;
          child.on('error', reject);
          closed.then(code => reject(Error('Browser exit ' + code + ' ' + diagnostics)));
        });
        console.log(size, result);
        assert.equal(result, 'passed');
      } finally {
        child.kill();
        await closed;
      }
    } finally {
      await rm(dir, {recursive:true,force:true,maxRetries:5});
    }
  }
} finally { server.close(); }
