// 探测 svg.js 渲染出的实际 DOM 结构
const puppeteer = require('puppeteer-core');
const BASE = 'http://localhost:3000';
(async () => {
  const b = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new', args: ['--no-sandbox'],
  });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(BASE + '/#/login', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));
  const out = await p.evaluate(() => {
    const navIcon = document.querySelector('.nav-link .svg-ic');
    return {
      iconExists: !!navIcon,
      iconHTML: navIcon ? navIcon.outerHTML.slice(0, 240) : null,
      iconChildTags: navIcon ? [...navIcon.children].map(c => c.tagName) : [],
      iconBBox: navIcon ? JSON.stringify(navIcon.getBBox ? navIcon.getBBox() : null) : null,
      iconRendered: navIcon ? navIcon.getBoundingClientRect().width : null,
    };
  });
  console.log('--- 导航图标 ---');
  console.log(JSON.stringify(out, null, 2));

  // 登录后看徽章
  await p.goto(BASE + '/#/register', { waitUntil: 'networkidle2' });
  await p.waitForSelector('#register-form');
  await p.type('input[name="username"]', 'svgprobe_' + Date.now());
  await p.type('input[name="password"]', 'test123456');
  await p.click('#register-form button[type="submit"]');
  await p.waitForFunction(() => location.hash === '#/home', { timeout: 8000 });
  await p.goto(BASE + '/#/achievements', { waitUntil: 'networkidle2' });
  await p.waitForSelector('.badge-item');
  const badge = await p.evaluate(() => {
    const g = document.querySelector('.badge-item svg g');
    const svg = document.querySelector('.badge-item svg');
    const pathInG = g ? g.querySelector('path') : null;
    const bbox = pathInG ? pathInG.getBBox() : (g && g.getBBox ? g.getBBox() : null);
    return {
      svgHTML: svg ? svg.outerHTML.replace(/\s+/g, ' ').slice(0, 400) : null,
      gChildTags: g ? [...g.children].map(c => c.tagName) : [],
      gTextContent: g ? g.textContent.slice(0, 60) : null,
      pathCount: svg ? svg.querySelectorAll('path').length : 0,
      pathBBox: bbox ? { w: bbox.width, h: bbox.height } : null,
      strokeOfG: g ? getComputedStyle(g).stroke : null,
    };
  });
  console.log('--- 徽章 ---');
  console.log(JSON.stringify(badge, null, 2));
  await b.close();
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
