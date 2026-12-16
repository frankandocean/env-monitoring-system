// UI 现状截图（审查用，跑完即删）
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const OUT = 'C:\\Users\\d\\AppData\\Roaming\\TRAE SOLO CN\\ModularData\\ai-agent\\work-mode-projects\\6aab5ae2bff96f299362e8bf\\.workbuddy\\ui-audit-final';
const BASE = 'http://localhost:3000';

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new', args: ['--no-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

  const uname = 'ui_' + Date.now();
  await page.goto(BASE + '/#/register', { waitUntil: 'networkidle2' });
  await page.waitForSelector('#register-form');
  await page.type('input[name="username"]', uname);
  await page.type('input[name="password"]', 'test123456');
  await page.click('#register-form button[type="submit"]');
  await page.waitForFunction(() => location.hash === '#/home', { timeout: 8000 });
  await new Promise(r => setTimeout(r, 1200));

  const shots = [
    ['01-home', '#/home'],
    ['02-catalog', '#/catalog/en'],
    ['03-course', '#/course/1'],
    ['04-dashboard', '#/dashboard'],
    ['05-achievements', '#/achievements'],
    ['06-community', '#/community'],
    ['07-login', '#/login'],
  ];
  for (const [name, hash] of shots) {
    await page.goto(BASE + '/' + hash, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
    console.log('shot', name);
  }

  // 课时页（词汇闪卡）
  const units = await page.evaluate(async () => {
    const r = await fetch('/api/courses/1/units', { credentials: 'same-origin' });
    const j = await r.json();
    return j.units[0].lessons;
  });
  await page.goto(BASE + `/#/lesson/${units[0].id}?course=1`, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({ path: `${OUT}/08-lesson-vocab.png`, fullPage: true });
  console.log('shot 08-lesson-vocab');

  // 计算当前实际使用的字体与关键样式，作为审查数据
  const computed = await page.evaluate(() => {
    const cs = getComputedStyle(document.body);
    const h1 = document.querySelector('h1');
    return {
      bodyFont: cs.fontFamily,
      bodyBg: cs.backgroundColor,
      bodyColor: cs.color,
      h1Font: h1 ? getComputedStyle(h1).fontFamily : null,
      h1Size: h1 ? getComputedStyle(h1).fontSize : null,
      h1Weight: h1 ? getComputedStyle(h1).fontWeight : null,
      h1Tracking: h1 ? getComputedStyle(h1).letterSpacing : null,
    };
  });
  console.log(JSON.stringify(computed, null, 2));
  await browser.close();
})().catch(e => { console.error('FATAL', e); process.exit(1); });
