// 改造后：完成页印章截图 + 功能回归 + 对比度自动校验
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const OUT = 'C:\\Users\\d\\AppData\\Roaming\\TRAE SOLO CN\\ModularData\\ai-agent\\work-mode-projects\\6aab5ae2bff96f299362e8bf\\.workbuddy\\ui-audit-after';
const BASE = 'http://localhost:3000';
const consoleErrors = [];
const fails = [];
const log = (n, ok, extra = '') => { if (!ok) fails.push(n + (extra ? ' | ' + extra : '')); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${extra ? '  | ' + extra : ''}`); };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new', args: ['--no-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', e => consoleErrors.push('PAGEERROR: ' + e.message));

  const uname = 'v2_' + Date.now();
  await page.goto(BASE + '/#/register', { waitUntil: 'networkidle2' });
  await page.waitForSelector('#register-form');
  await page.type('input[name="username"]', uname);
  await page.type('input[name="password"]', 'test123456');
  await page.click('#register-form button[type="submit"]');
  await page.waitForFunction(() => location.hash === '#/home', { timeout: 8000 });
  await new Promise(r => setTimeout(r, 900));
  log('注册', true);

  // 印章是否出现在 hero
  const heroSeal = await page.$('.hero-side .svg-seal');
  log('首页 hero 朱砂印章渲染', !!heroSeal);

  const units = await page.evaluate(async () => {
    const r = await fetch('/api/courses/1/units', { credentials: 'same-origin' });
    return (await r.json()).units[0].lessons;
  });

  // ---- 跑完 vocab1，停在完成页截图 ----
  await page.goto(BASE + `/#/lesson/${units[0].id}?course=1`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('#flashcard', { timeout: 8000 });
  for (let i = 0; i < 12; i++) {
    const b = await page.$('#card-next');
    if (!b) break;
    await b.click(); await new Promise(r => setTimeout(r, 130));
  }
  // 全选第一个选项
  for (let i = 0; i < 15; i++) {
    const opt = await page.$('.opt-btn:not([disabled])');
    if (!opt) break;
    await opt.click(); await new Promise(r => setTimeout(r, 700));
  }
  await page.waitForSelector('.finish-box', { timeout: 8000 });
  // headless Chrome 默认按 reduce motion 渲染，先显式声明正常动效偏好
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  const sealText = await page.$eval('.finish-seal .svg-seal text', e => e.textContent).catch(() => '');
  const sealColor = await page.$eval('.finish-seal .svg-seal rect', e => getComputedStyle(e).stroke).catch(() => '');
  log('完成页印章渲染', !!sealText, `文字="${sealText}" 描边色=${sealColor}`);
  // 印章落款动画存在
  const anim = await page.$eval('.finish-seal .svg-seal', e => getComputedStyle(e).animationName).catch(() => '');
  log('印章落款动效', anim === 'sealDrop', anim);
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: `${OUT}/09-lesson-finish.png`, fullPage: true });
  console.log('shot 09-lesson-finish');

  // 提交回到课程页
  await page.click('#finish-submit');
  await page.waitForFunction(() => location.hash.startsWith('#/course/'), { timeout: 8000 });
  await page.waitForSelector('.lesson-item', { timeout: 8000 });
  const done = await page.$$eval('.lesson-item.done', e => e.length);
  log('提交成绩并返回课程页', done === 1, `done=${done}`);

  // ---- 语法课：解释块样式 ----
  await page.goto(BASE + `/#/lesson/${units[2].id}?course=1`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('.question-box', { timeout: 8000 });
  const opt = await page.$('.opt-btn:not([disabled])');
  await opt.click();
  await new Promise(r => setTimeout(r, 600));
  const explain = await page.$('.explain');
  log('语法解析块渲染', !!explain);
  await page.screenshot({ path: `${OUT}/10-grammar-explain.png`, fullPage: true });
  console.log('shot 10-grammar-explain');

  // ---- 对比度自动校验（正文/次级/辅助/朱砂/白字） ----
  const contrast = await page.evaluate(() => {
    const lum = (rgb) => {
      const [r, g, b] = rgb.map(v => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const parse = (s) => s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
    const ratio = (fg, bg) => {
      const a = lum(parse(fg)), b = lum(parse(bg));
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const cs = getComputedStyle(document.documentElement);
    // CSS 变量是 hex，先经浏览器转成 rgb() 再算
    const toRgb = (v) => {
      const d = document.createElement('div');
      d.style.color = String(v).trim();
      document.body.appendChild(d);
      const c = getComputedStyle(d).color;
      d.remove();
      return c;
    };
    const get = (v) => toRgb(cs.getPropertyValue(v));
    return {
      bodyBg,
      ink: ratio(get('--ink'), bodyBg).toFixed(2),
      ink2: ratio(get('--ink-2'), bodyBg).toFixed(2),
      ink3: ratio(get('--ink-3'), bodyBg).toFixed(2),
      cinnabar: ratio(get('--cinnabar'), bodyBg).toFixed(2),
      onCinnabar: ratio(get('--on-cinnabar'), toRgb(cs.getPropertyValue('--cinnabar'))).toFixed(2),
    };
  });
  log('对比度 正文 ≥4.5', parseFloat(contrast.ink) >= 4.5, `${contrast.ink}:1 (${contrast.bodyBg})`);
  log('对比度 次级 ≥4.5', parseFloat(contrast.ink2) >= 4.5, `${contrast.ink2}:1`);
  log('对比度 辅助小字 ≥4.5', parseFloat(contrast.ink3) >= 4.5, `${contrast.ink3}:1`);
  log('对比度 朱砂文字 ≥4.5', parseFloat(contrast.cinnabar) >= 4.5, `${contrast.cinnabar}:1`);
  log('对比度 朱砂上白字 ≥4.5', parseFloat(contrast.onCinnabar) >= 4.5, `${contrast.onCinnabar}:1`);

  // ---- reduced-motion 降级 ----
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 600));
  const rmAnim = await page.$eval('.main > *', e => getComputedStyle(e).animationName).catch(() => 'n/a');
  log('reduced-motion 关闭入场动效', rmAnim === 'none', rmAnim);
  await page.emulateMediaFeatures([]);

  // ---- 响应式：375 / 768 / 1440 无横向溢出 ----
  for (const [w, h, label] of [[375, 812, '375px'], [768, 1024, '768px'], [1440, 900, '1440px']]) {
    await page.setViewport({ width: w, height: h });
    await page.goto(BASE + '/#/home', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 700));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    log(`${label} 无横向溢出`, overflow <= 1, `溢出 ${overflow}px`);
    if (w === 375) await page.screenshot({ path: `${OUT}/11-mobile-375.png`, fullPage: true });
  }
  await page.setViewport({ width: 1440, height: 900 });

  console.log('\n===== 汇总 =====');
  console.log(fails.length ? 'FAILS:\n' + fails.map(f => '  ✗ ' + f).join('\n') : '✅ 全部通过');
  const realErrors = consoleErrors.filter(e => !e.includes('401'));
  if (realErrors.length) { console.log('Console 错误:'); realErrors.slice(0, 10).forEach(e => console.log('  ' + e.slice(0, 200))); }
  await browser.close();
  process.exit(fails.length || realErrors.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(2); });
