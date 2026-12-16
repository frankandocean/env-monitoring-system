// 为提交材料截取项目截图
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const OUT = 'C:\\Users\\d\\WorkBuddy\\Claw\\23计算机6班--沉浸式多语种学习平台-练怀伟、秦赵强、吴思铜\\04.项目截屏';
fs.mkdirSync(OUT, { recursive: true });

const errors = [];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--window-size=1440,960'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('401')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

  const shot = async (file, opts = {}) => {
    await new Promise(r => setTimeout(r, opts.wait || 1300));
    await page.screenshot({ path: path.join(OUT, file), fullPage: !!opts.full });
    console.log('  截取:', file);
  };

  // ---- 1. 登录页（未登录）----
  await page.goto(BASE + '/#/login', { waitUntil: 'networkidle2' });
  await page.waitForSelector('#login-form', { timeout: 10000 });
  await shot('01-登录页.png');

  // ---- 注册并造演示数据 ----
  const uname = 'demo_' + Math.floor(1000 + Math.random() * 8999);
  await page.goto(BASE + '/#/register', { waitUntil: 'networkidle2' });
  await page.waitForSelector('#register-form');
  await page.type('input[name="username"]', uname);
  await page.type('input[name="password"]', 'demo123456');
  await page.click('#register-form button[type="submit"]');
  await page.waitForFunction(() => location.hash === '#/home', { timeout: 10000 });
  await page.waitForSelector('#level-test-form', { timeout: 8000 }).catch(() => {});
  const lt = await page.$('#level-test-form');
  if (lt) { await page.click('#level-test-form button[type="submit"]'); await new Promise(r => setTimeout(r, 900)); }

  const seeded = await page.evaluate(async () => {
    const J = async (u, m, b) => (await fetch(u, {
      method: m || 'GET', credentials: 'same-origin',
      headers: b ? { 'Content-Type': 'application/json' } : {},
      body: b ? JSON.stringify(b) : undefined,
    })).json().catch(() => ({}));
    const cat = await J('/api/courses?lang=en');
    const cid = cat.levels[0].courses[0].id;
    const units = (await J('/api/courses/' + cid + '/units')).units;
    const lessons = units.flatMap(u => u.lessons);
    // 完成前 6 课，得分分布自然些
    const scores = [92, 85, 78, 96, 88, 90];
    for (let i = 0; i < 6; i++) {
      await J('/api/lessons/' + lessons[i].id + '/complete', 'POST',
        { score: scores[i], correct: Math.round(scores[i] / 10), total: 10 });
    }
    // 单词掌握
    const content = (await J('/api/lessons/' + lessons[0].id)).content || [];
    for (const w of content.slice(0, 8)) {
      for (let i = 0; i < 5; i++) await J('/api/words/' + w.id + '/review', 'POST', { correct: true });
    }
    // 社区帖子
    const posts = [
      ['分享一个背单词的小习惯', '每天通勤路上用听力课时磨耳朵，坚持两周后明显感觉词汇反应变快了，推荐给同样在学英语的同学。'],
      ['日语五十音总是记混怎么办？', '刚学完入门课，五十音图背了忘、忘了背。大家有什么高效的记忆方法吗？我目前在用闪卡功能，感觉还不够。\n\n补充：我把容易混的几组写下来贴在桌前，好像有点用。'],
    ];
    for (const [t, c] of posts) await J('/api/posts', 'POST', { title: t, content: c, lang_code: 'en' });
    return { cid, lessonCount: lessons.length, vocabId: lessons[0].id, grammarId: (lessons.find(l => l.type === 'grammar') || {}).id };
  });
  console.log('  演示数据就绪:', JSON.stringify(seeded));

  // ---- 2. 首页 ----
  await page.evaluate(() => { location.hash = '/home'; });
  await page.reload({ waitUntil: 'networkidle2' });
  await shot('02-首页.png', { full: true });

  // ---- 3. 课程目录 ----
  await page.evaluate(() => { location.hash = '/catalog/en'; });
  await page.reload({ waitUntil: 'networkidle2' });
  await shot('03-课程目录.png');

  // ---- 4. 课程详情 ----
  await page.evaluate((cid) => { location.hash = '/course/' + cid; }, seeded.cid);
  await page.reload({ waitUntil: 'networkidle2' });
  await shot('04-课程详情.png', { full: true });

  // ---- 5. 课时：词汇闪卡 ----
  await page.goto(BASE + '/#/lesson/' + seeded.vocabId + '?course=' + seeded.cid, { waitUntil: 'networkidle2' });
  await page.waitForSelector('.flashcard', { timeout: 10000 });
  await shot('05-课时-词汇闪卡.png');

  // ---- 6. 课时：语法题（点开一个选项展示解析）----
  if (seeded.grammarId) {
    await page.goto(BASE + '/#/lesson/' + seeded.grammarId + '?course=' + seeded.cid, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.question-box', { timeout: 10000 });
    const opt = await page.$('.opt-btn:not([disabled])');
    if (opt) { await opt.click(); await new Promise(r => setTimeout(r, 700)); }
    await shot('06-课时-语法练习.png');
  }

  // ---- 7. 仪表盘 ----
  await page.evaluate(() => { location.hash = '/dashboard'; });
  await page.reload({ waitUntil: 'networkidle2' });
  await shot('07-学习仪表盘.png', { full: true });

  // ---- 8. 成就 ----
  await page.evaluate(() => { location.hash = '/achievements'; });
  await page.reload({ waitUntil: 'networkidle2' });
  await shot('08-成就徽章墙.png', { full: true });

  // ---- 9. 社区 ----
  await page.evaluate(() => { location.hash = '/community'; });
  await page.reload({ waitUntil: 'networkidle2' });
  await shot('09-学习社区.png');

  console.log('\n=== console 错误 ===');
  console.log(errors.length ? errors.join('\n') : '(none)');
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e); process.exit(2); });
