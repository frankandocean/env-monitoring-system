// 查环形图 SVG 内的文本节点
const puppeteer = require('puppeteer-core');
(async () => {
  const b = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new', args: ['--no-sandbox'],
  });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto('http://localhost:3000/#/register', { waitUntil: 'networkidle2' });
  await p.waitForSelector('#register-form');
  await p.type('input[name="username"]', 'ring_' + Date.now());
  await p.type('input[name="password"]', 'test123456');
  await p.click('#register-form button[type="submit"]');
  await p.waitForFunction(() => location.hash === '#/home', { timeout: 8000 });
  await p.goto('http://localhost:3000/#/dashboard', { waitUntil: 'networkidle2' });
  await p.waitForSelector('.svg-ring');
  const info = await p.evaluate(() => {
    const ring = document.querySelector('.svg-ring');
    return {
      textNodes: [...ring.querySelectorAll('text')].map(t => `"${t.textContent}"@y=${t.getAttribute('y')}`),
      fullText: ring.textContent.trim(),
      statNums: [...document.querySelectorAll('.stat-num')].map(e => e.textContent.replace(/\s+/g, ' ').trim()),
    };
  });
  console.log(JSON.stringify(info, null, 2));
  await b.close();
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
