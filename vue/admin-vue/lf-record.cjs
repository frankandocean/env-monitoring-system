// 程序化录屏：puppeteer 驱动演示流程 + CDP screencast 抓帧
// 输出：frames/*.jpg + timestamps.json（供 Python 合成 mp4）
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const FRAMES = 'C:\\Users\\d\\AppData\\Roaming\\TRAE SOLO CN\\ModularData\\ai-agent\\work-mode-projects\\6aab5ae2bff96f299362e8bf\\.workbuddy\\rec-frames';
const TS = path.join(FRAMES, 'timestamps.json');
fs.mkdirSync(FRAMES, { recursive: true });
for (const f of fs.readdirSync(FRAMES)) fs.unlinkSync(path.join(FRAMES, f));

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--window-size=1300,860', '--force-device-scale-factor=1', '--hide-scrollbars'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });

  // ---- 抓帧 ----
  const frames = [];
  let idx = 0;
  const t0 = Date.now();
  const cdp = await page.createCDPSession();
  cdp.on('Page.screencastFrame', async (ev) => {
    try {
      const f = 'f' + String(idx++).padStart(5, '0') + '.jpg';
      fs.writeFileSync(path.join(FRAMES, f), Buffer.from(ev.data, 'base64'));
      frames.push({ t: (Date.now() - t0) / 1000, file: f });
      await cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => {});
    } catch (e) { /* 忽略单帧失败 */ }
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 72, everyNthFrame: 1, maxWidth: 1280, maxHeight: 800 });

  const steps = [];
  const step = async (label, fn) => {
    steps.push({ label, t: (Date.now() - t0) / 1000 });
    try { await fn(); console.log('  ✓', label); }
    catch (e) { console.log('  ✗', label, '-', String(e.message).slice(0, 80)); }
  };
  const smoothScroll = async (dy, steps = 8) => {
    for (let i = 1; i <= steps; i++) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(dy * i / steps));
      await sleep(90);
    }
  };

  console.log('开始录制…');

  // 1 登录页
  await step('登录页', async () => {
    await page.goto(BASE + '/#/login', { waitUntil: 'networkidle2' });
    await page.waitForSelector('#login-form', { timeout: 8000 });
    await sleep(2600);
  });

  // 2 注册（慢速输入）
  await step('注册账号', async () => {
    await page.evaluate(() => { location.hash = '/register'; });
    await page.waitForSelector('#register-form', { timeout: 8000 });
    await sleep(1200);
    await page.type('input[name="username"]', 'demo' + Math.floor(1000 + Math.random() * 8999), { delay: 110 });
    await sleep(400);
    await page.type('input[name="password"]', 'demo123456', { delay: 70 });
    await sleep(900);
    await page.click('#register-form button[type="submit"]');
    await page.waitForFunction(() => location.hash === '#/home', { timeout: 10000 });
    await sleep(2200);
  });

  // 3 等级测评
  await step('等级测评', async () => {
    await page.waitForSelector('#level-test-form', { timeout: 6000 });
    await page.click('input[value="en"]');
    await sleep(700);
    await page.select('select[name="level"]', '中级');
    await sleep(900);
    await page.click('#level-test-form button[type="submit"]');
    await sleep(2600);
  });

  // 4 首页浏览
  await step('首页浏览', async () => {
    await smoothScroll(420); await sleep(1600);
    await smoothScroll(420); await sleep(1600);
    await smoothScroll(420); await sleep(1400);
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(1200);
  });

  // 5 课程目录 + 切语言
  await step('课程目录', async () => {
    await page.evaluate(() => { location.hash = '/catalog/en'; });
    await page.waitForSelector('.lang-tab', { timeout: 8000 });
    await sleep(2000);
    const tabs = await page.$$('.lang-tab');
    if (tabs[1]) { await tabs[1].click(); await sleep(2000); }
    if (tabs[0]) { await tabs[0].click(); await sleep(1600); }
  });

  // 6 课程详情
  await step('课程详情', async () => {
    await page.evaluate(() => { location.hash = '/course/1'; });
    await page.waitForSelector('.lesson-item', { timeout: 8000 });
    await sleep(2200);
    await smoothScroll(380); await sleep(1500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(800);
  });

  // 7 词汇课闪卡
  await step('词汇课闪卡', async () => {
    const vocab = await page.evaluate(async () => {
      const r = await fetch('/api/courses/1/units', { credentials: 'same-origin' });
      const j = await r.json();
      return (j.units.flatMap(u => u.lessons).find(l => l.type === 'vocab') || {}).id;
    });
    await page.evaluate((id) => { location.hash = '/lesson/' + id + '?course=1'; }, vocab);
    await page.waitForSelector('#flashcard', { timeout: 8000 });
    await sleep(1600);
    await page.click('#flashcard'); await sleep(1900);          // 翻面
    await page.click('#card-next'); await sleep(1500);           // 下一张
    await page.click('#flashcard'); await sleep(1800);           // 再翻面
  });

  // 8 语法课：答题直到完成（印章）
  await step('语法课答题与印章', async () => {
    const grammar = await page.evaluate(async () => {
      const r = await fetch('/api/courses/1/units', { credentials: 'same-origin' });
      const j = await r.json();
      return (j.units.flatMap(u => u.lessons).find(l => l.type === 'grammar') || {}).id;
    });
    await page.evaluate((id) => { location.hash = '/lesson/' + id + '?course=1'; }, grammar);
    await page.waitForSelector('#player-body', { timeout: 8000 });
    await sleep(1500);
    for (let i = 0; i < 10; i++) {
      if (await page.$('.finish-box')) break;
      const opt = await page.$('.opt-btn:not([disabled])');
      if (opt) { await opt.click(); await sleep(1500); }
      const next = await page.$('#step-next-btn');
      if (next) { await next.click(); await sleep(1100); }
      const again = await page.$('.opt-btn:not([disabled])');
      if (!again && !(await page.$('.finish-box'))) await sleep(600);
    }
    if (await page.$('.finish-box')) await sleep(3200);          // 印章落款动画
    const fin = await page.$('#finish-submit');
    if (fin) { await fin.click(); await sleep(2200); }           // 返回课程
  });

  // 9 仪表盘
  await step('学习仪表盘', async () => {
    await page.evaluate(() => { location.hash = '/dashboard'; });
    await page.waitForSelector('.dash-grid', { timeout: 8000 });
    await sleep(2200);
    await smoothScroll(420); await sleep(1500);
    await smoothScroll(420); await sleep(1500);
  });

  // 10 成就
  await step('成就徽章', async () => {
    await page.evaluate(() => { location.hash = '/achievements'; });
    await page.waitForSelector('.badge-grid', { timeout: 8000 });
    await sleep(2400);
    await smoothScroll(320); await sleep(1400);
  });

  // 11 社区：列表 → 帖子 → 评论
  await step('学习社区', async () => {
    await page.evaluate(() => { location.hash = '/community'; });
    await page.waitForSelector('.post-item', { timeout: 8000 });
    await sleep(2200);
    const first = await page.$('.post-item');
    if (first) { await first.click(); await sleep(2200); }
    const input = await page.$('.comment-form input');
    if (input) {
      await input.type('演示评论：打卡第 2 天，词汇课的闪卡真的好用！', { delay: 40 });
      await sleep(900);
      const send = await page.$('.comment-form button');
      if (send) await send.click();
      await sleep(1800);
    }
  });

  // 12 收尾
  await step('收尾', async () => {
    await page.evaluate(() => { location.hash = '/home'; });
    await sleep(2600);
  });

  await cdp.send('Page.stopScreencast').catch(() => {});
  fs.writeFileSync(TS, JSON.stringify(frames));
  fs.writeFileSync(path.join(FRAMES, 'steps.json'), JSON.stringify(steps));
  console.log('\n录制完成：', frames.length, '帧，', (frames.length ? frames[frames.length - 1].t : 0).toFixed(1), '秒，', steps.length, '个步骤');
  await browser.close();
})().catch(e => { console.error('FATAL', e); process.exit(2); });
