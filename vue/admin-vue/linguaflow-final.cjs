// 最终完整功能回归（改版后）
const puppeteer = require('puppeteer-core');
const BASE = 'http://localhost:3000';
const consoleErrors = [];
const fails = [];
const log = (n, ok, extra = '') => { if (!ok) fails.push(n + (extra ? ' | ' + extra : '')); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${extra ? '  | ' + extra : ''}`); };

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new', args: ['--no-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('401')) consoleErrors.push(m.text()); });
  page.on('pageerror', e => consoleErrors.push('PAGEERROR: ' + e.message));

  const uname = 'fin_' + Date.now();
  await page.goto(BASE + '/#/register', { waitUntil: 'networkidle2' });
  await page.waitForSelector('#register-form');
  await page.type('input[name="username"]', uname);
  await page.type('input[name="password"]', 'test123456');
  await page.click('#register-form button[type="submit"]');
  await page.waitForFunction(() => location.hash === '#/home', { timeout: 8000 });
  log('注册', true);

  // 图标渲染检查
  const iconCheck = await page.evaluate(() => {
    const icons = [...document.querySelectorAll('.svg-ic')];
    const withPath = icons.filter(i => i.querySelector('path'));
    return { total: icons.length, withPath: withPath.length };
  });
  log('图标全部渲染（含 path 子元素）', iconCheck.total > 0 && iconCheck.total === iconCheck.withPath,
    `${iconCheck.withPath}/${iconCheck.total}`);

  const units = await page.evaluate(async () => {
    const r = await fetch('/api/courses/1/units', { credentials: 'same-origin' });
    return (await r.json()).units.map(u => u.lessons);
  });

  const playQuiz = async (lessonId) => {
    await page.goto(BASE + `/#/lesson/${lessonId}?course=1`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 400));
    for (let i = 0; i < 12; i++) {
      const c = await page.$('#card-next');
      if (!c) break;
      await c.click(); await new Promise(r => setTimeout(r, 120));
    }
    for (let i = 0; i < 15; i++) {
      const o = await page.$('.opt-btn:not([disabled])');
      if (!o) break;
      await o.click(); await new Promise(r => setTimeout(r, 650));
      // 语法/听力题答完需手动点「下一题」；词汇测验则自动跳转
      const nx = await page.$('#step-next-btn');
      if (nx) { await nx.click(); await new Promise(r => setTimeout(r, 400)); }
    }
    return !!(await page.$('.finish-box'));
  };

  // vocab1
  let fin = await playQuiz(units[0][0].id);
  log('词汇课全流程', fin);
  if (fin) { await page.click('#finish-submit'); await new Promise(r => setTimeout(r, 1200)); }

  // 口语课（headless 无语音识别 → 降级为标记完成）
  await page.goto(BASE + `/#/lesson/${units[0][3].id}?course=1`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('.speaking-box', { timeout: 8000 });
  for (let i = 0; i < 10; i++) {
    if (await page.$('.finish-box')) break;
    const rec = await page.$('#speak-rec');
    if (rec) { await rec.click(); await new Promise(r => setTimeout(r, 350)); }
    const m = await page.$('#speak-manual');
    if (m) { await m.click(); await new Promise(r => setTimeout(r, 300)); }
    const nx = await page.$('#step-next-btn');
    if (nx) { await nx.click(); await new Promise(r => setTimeout(r, 300)); }
  }
  const speakFin = !!(await page.$('.finish-box'));
  log('口语课全流程', speakFin);
  if (speakFin) { await page.click('#finish-submit'); await new Promise(r => setTimeout(r, 1000)); }

  // 听力课
  await page.goto(BASE + `/#/lesson/${units[1][3].id}?course=1`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('.question-box', { timeout: 8000 });
  await page.click('#listen-play');
  let txt = '';
  for (let t = 0; t < 20; t++) {
    await new Promise(r => setTimeout(r, 500));
    txt = await page.$eval('#listen-text-wrap', e => e.textContent.trim());
    if (txt) break;
  }
  log('听力课播放兜底文本', txt.length > 0, `"${txt.slice(0, 24)}"`);
  for (let i = 0; i < 10; i++) {
    const o = await page.$('.opt-btn:not([disabled])');
    if (!o) break;
    await o.click(); await new Promise(r => setTimeout(r, 550));
    const nx = await page.$('#step-next-btn');
    if (nx) { await nx.click(); await new Promise(r => setTimeout(r, 400)); }
  }
  log('听力课全流程', !!(await page.$('.finish-box')));

  // 仪表盘 / 成就渲染
  await page.goto(BASE + '/#/dashboard', { waitUntil: 'networkidle2' });
  await page.waitForSelector('.dash-grid');
  log('仪表盘渲染（环形+雷达+7日格）',
    !!(await page.$('.svg-ring')) && !!(await page.$('.svg-radar')) &&
    (await page.$$eval('.week-cell', e => e.length)) === 7);

  await page.goto(BASE + '/#/achievements', { waitUntil: 'networkidle2' });
  await page.waitForSelector('.badge-grid');
  const badgeInfo = await page.evaluate(() => {
    const badges = [...document.querySelectorAll('.badge-item')];
    const withArt = badges.filter(b => b.querySelectorAll('svg path').length >= 2);
    return { total: badges.length, withArt: withArt.length, cal: document.querySelectorAll('.cal-cell').length };
  });
  log('成就墙（徽章图案+30日日历）', badgeInfo.total === 8 && badgeInfo.withArt === 8 && badgeInfo.cal === 30,
    JSON.stringify(badgeInfo));

  // 社区交互
  await page.goto(BASE + '/#/community', { waitUntil: 'networkidle2' });
  await page.waitForSelector('#post-form');
  await page.type('#post-form input[name="title"]', '改版回归帖');
  await page.type('#post-form textarea[name="content"]', '验证发帖/评论/点赞在改版后仍正常。');
  await page.click('#post-form button[type="submit"]');
  await page.waitForFunction(() => location.hash.startsWith('#/post/'), { timeout: 8000 });
  await page.waitForSelector('#comment-form', { timeout: 8000 });
  log('发帖并跳转详情', true);
  await page.type('#comment-form input[name="content"]', '改版后评论一条');
  await page.click('#comment-form button[type="submit"]');
  await new Promise(r => setTimeout(r, 900));
  log('评论即时插入', (await page.$$eval('.comment-item', e => e.length)) >= 1);
  const l0 = await page.$eval('#like-count', e => e.textContent);
  await page.click('#like-btn'); await new Promise(r => setTimeout(r, 700));
  const l1 = await page.$eval('#like-count', e => e.textContent);
  await page.click('#like-btn'); await new Promise(r => setTimeout(r, 700));
  const l2 = await page.$eval('#like-count', e => e.textContent);
  log('点赞切换', l1 !== l0 && l2 === l0, `${l0} -> ${l1} -> ${l2}`);

  // 登出 / 重新登录
  await page.click('#logout-btn');
  await page.waitForFunction(() => location.hash === '#/login', { timeout: 8000 });
  const loginForm = await page.$('#login-form');
  await page.type('input[name="username"]', uname);
  await page.type('input[name="password"]', 'test123456');
  await page.click('#login-form button[type="submit"]');
  await page.waitForFunction(() => location.hash === '#/home', { timeout: 8000 });
  log('登出后重新登录', true);

  console.log('\n===== 汇总 =====');
  console.log(fails.length ? 'FAILS:\n' + fails.map(f => '  ✗ ' + f).join('\n') : '✅ 全部通过');
  if (consoleErrors.length) { console.log('Console 错误:'); consoleErrors.slice(0, 10).forEach(e => console.log('  ' + e.slice(0, 200))); }
  await browser.close();
  process.exit(fails.length || consoleErrors.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e.message); process.exit(2); });
