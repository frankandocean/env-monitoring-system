// 作业截图：注册→造数据→逐页截图（存到作业包 04.项目截图 目录）
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const OUT = 'C:\\Users\\d\\AppData\\Roaming\\TRAE SOLO CN\\ModularData\\ai-agent\\work-mode-projects\\6aab5ae2bff96f299362e8bf\\.workbuddy\\homework-pkg\\04.项目截图(或贴图到doc)\\screens';
fs.mkdirSync(OUT, { recursive: true });

const errors = [];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

  const shot = (name) => page.screenshot({ path: path.join(OUT, name) });

  // 1. 登录页（未登录）
  await page.goto(BASE + '/#/login', { waitUntil: 'networkidle2' });
  await page.waitForSelector('#login-form', { timeout: 8000 });
  await new Promise(r => setTimeout(r, 800));
  await shot('01-登录页.png'); console.log('01 登录页');

  // 2. 注册
  const uname = 'team6_' + Math.floor(1000 + Math.random() * 8999);
  await page.goto(BASE + '/#/register', { waitUntil: 'networkidle2' });
  await page.waitForSelector('#register-form');
  await page.type('input[name="username"]', uname);
  await page.type('input[name="password"]', 'test123456');
  await page.click('#register-form button[type="submit"]');
  await page.waitForFunction(() => location.hash === '#/home', { timeout: 10000 });

  // 等级测评
  await page.waitForSelector('#level-test-form', { timeout: 8000 }).catch(() => {});
  if (await page.$('#level-test-form')) {
    await page.click('#level-test-form button[type="submit"]');
    await new Promise(r => setTimeout(r, 1000));
  }

  // 3. 造数据：完成课时 / 单词掌握 / 社区
  await page.evaluate(async () => {
    const J = async (u, m, b) => (await fetch(u, { method: m || 'GET', credentials: 'same-origin',
      headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined })).json().catch(() => ({}));
    const cat = await J('/api/courses?lang=en');
    const cid = cat.levels[0].courses[0].id;
    const units = (await J('/api/courses/' + cid + '/units')).units;
    const lessons = units.flatMap(u => u.lessons);
    for (const l of lessons.slice(0, 6)) {
      await J('/api/lessons/' + l.id + '/complete', 'POST', { score: 80 + Math.floor(Math.random() * 18), correct: 8, total: 10 });
    }
    const content = (await J('/api/lessons/' + lessons[0].id)).content || [];
    for (const w of content.slice(0, 8)) {
      for (let i = 0; i < 5; i++) await J('/api/words/' + w.id + '/review', 'POST', { correct: true });
    }
    const posts = [
      ['英语听力总跟不上怎么办？', '最近做听力课发现长句反应不过来，有什么循序渐进的练习方法吗？我目前在用平台的听力课磨耳朵。'],
      ['坚持打卡两周的体验分享', '从第一课学到第三单元，词汇课的闪卡配合选择题记得特别牢。仪表盘看着连续打卡天数涨上去很有成就感！'],
    ];
    for (const [t, c] of posts) await J('/api/posts', 'POST', { title: t, content: c, lang_code: 'en' });
  });
  console.log('数据就绪');

  const goto = async (hash, wait = 1500) => {
    await page.evaluate(t => { location.hash = t; }, hash.replace(/^#/, ''));
    await page.reload({ waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, wait));
  };

  // 4. 首页
  await goto('#/home');
  await shot('02-首页-学习概览与推荐.png'); console.log('02 首页');

  // 5. 课程目录
  await goto('#/catalog/en');
  await shot('03-课程目录.png'); console.log('03 课程目录');

  // 6. 课程详情
  await goto('#/course/1');
  await shot('04-课程详情-单元与课时.png'); console.log('04 课程详情');

  // 7. 闪卡（vocab 课，找一个已解锁的）
  const ids = await page.evaluate(async () => {
    const r = await fetch('/api/courses/1/units', { credentials: 'same-origin' });
    const j = await r.json();
    return j.units.flatMap(u => u.lessons).map(l => ({ id: l.id, type: l.type }));
  });
  const vocab = ids.find(l => l.type === 'vocab');
  await page.evaluate(t => { location.hash = t; }, 'lesson/' + vocab.id + '?course=1');
  await page.reload({ waitUntil: 'networkidle2' });
  await page.waitForSelector('#flashcard', { timeout: 8000 });
  await page.click('#flashcard');           // 翻面看释义
  await new Promise(r => setTimeout(r, 900));
  await shot('05-词汇课-闪卡.png'); console.log('05 闪卡');

  // 8. 语法题（直开语法课）
  const grammar = ids.find(l => l.type === 'grammar');
  await page.goto(BASE + `/#/lesson/${grammar.id}?course=1`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('.question-box', { timeout: 8000 });
  await page.click('.opt-btn');             // 选一个看解析
  await new Promise(r => setTimeout(r, 900));
  await shot('06-语法课-答题与解析.png'); console.log('06 语法题');

  // 9. 仪表盘
  await goto('#/dashboard');
  await shot('07-学习仪表盘.png'); console.log('07 仪表盘');

  // 10. 成就
  await goto('#/achievements');
  await shot('08-成就徽章墙与打卡日历.png'); console.log('08 成就');

  // 11. 社区
  await goto('#/community');
  await shot('09-学习社区.png'); console.log('09 社区');

  console.log('\npageerror:', errors.length ? errors.join(' | ') : '(none)');
  await browser.close();
})().catch(e => { console.error('FATAL', e); process.exit(2); });
