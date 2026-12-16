<script setup>
// 三个入口与 vite.config.js / nginx.conf 中的代理路径一一对应
// （决策者大屏不作为独立入口，已内嵌在管理员端的「决策支撑」菜单里）
const sites = [
  {
    en: 'SUP',
    name: '公众监督员',
    sub: '公众监督举报门户',
    url: '/sup/',
    c1: '#1e88e5',
    c2: '#0e9c9a',
    points: ['随手举报身边的环境问题', '实时跟踪举报受理与核实进度', '共建绿水青山，人人都是监督员'],
  },
  {
    en: 'GRID',
    name: '网格员',
    sub: '网格员核实办理工作台',
    url: '/grid/',
    c1: '#0ea5b7',
    c2: '#10b981',
    points: ['接收管理员指派的举报任务', '现场核实并录入监测数据', '守护管辖区域的生态环境'],
  },
  {
    en: 'ADMIN',
    name: '管理员',
    sub: '管理员调度中心',
    url: '/admin/',
    c1: '#2563eb',
    c2: '#6366f1',
    points: ['统筹调度举报任务分配', '管理网格员与基础数据', '总览全域监测数据与等级'],
  },
]
</script>

<template>
  <div class="portal-page">
    <span class="bg-circle g1"></span>
    <span class="bg-circle g2"></span>
    <span class="bg-circle g3"></span>

    <div class="portal-box">
      <!-- 顶部品牌区 -->
      <header class="brand">
        <div class="logo">ENV</div>
        <h1>有爱环保公益服务平台</h1>
        <p class="sub">ENV-SYS 环境监测系统 · 统一入口</p>
        <div class="divider"></div>
        <p class="slogan">绿水青山 · 就是金山银山</p>
      </header>

      <!-- 三个角色入口 -->
      <main class="cards">
        <a
          v-for="s in sites"
          :key="s.url"
          class="card"
          :href="s.url"
          :style="{ '--c1': s.c1, '--c2': s.c2 }"
        >
          <span class="card-bar"></span>
          <div class="card-logo">{{ s.en }}</div>
          <h2>{{ s.name }}</h2>
          <p class="card-sub">{{ s.sub }}</p>
          <ul>
            <li v-for="(p, i) in s.points" :key="i">{{ p }}</li>
          </ul>
          <div class="enter">进入平台<span class="arrow">→</span></div>
        </a>
      </main>

      <footer class="foot">
        env-sys 项目组 · SpringBoot + MyBatisPlus + Vue3 · 建议使用 Chrome 浏览器访问
      </footer>
    </div>
  </div>
</template>

<style scoped>
/* ===== 页面背景（与三个子站登录页一致） ===== */
.portal-page {
  position: relative;
  min-height: 100vh;
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 44px 32px;
  font-family: 'Microsoft YaHei', system-ui, sans-serif;
  background:
    radial-gradient(1100px 560px at 8% -5%, rgba(30, 136, 229, 0.55) 0%, rgba(30, 136, 229, 0) 60%),
    radial-gradient(900px 520px at 105% 105%, rgba(14, 156, 154, 0.45) 0%, rgba(14, 156, 154, 0) 55%),
    linear-gradient(135deg, #0a2a63 0%, #0d47a1 48%, #1565c0 100%);
}
.bg-circle {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  background: radial-gradient(circle at 32% 30%, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.02) 70%);
}
.g1 { width: 460px; height: 460px; left: -150px; top: -170px; }
.g2 { width: 320px; height: 320px; right: -110px; bottom: -130px; }
.g3 { width: 150px; height: 150px; right: 16%; top: 9%; opacity: 0.55; }

.portal-box { position: relative; z-index: 2; width: 1080px; max-width: 100%; }

/* ===== 顶部品牌区 ===== */
.brand { text-align: center; color: #fff; margin-bottom: 34px; }
.logo {
  width: 64px;
  height: 64px;
  border-radius: 17px;
  margin: 0 auto 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 2px;
  background: rgba(255, 255, 255, 0.17);
  border: 1px solid rgba(255, 255, 255, 0.38);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
}
.brand h1 {
  margin: 0;
  font-size: 34px;
  letter-spacing: 6px;
  font-weight: 700;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
}
.brand .sub { margin: 10px 0 0; font-size: 14px; letter-spacing: 2px; opacity: 0.85; }
.divider { width: 56px; height: 3px; border-radius: 3px; margin: 16px auto 14px; background: rgba(255, 255, 255, 0.8); }
.slogan { margin: 0; font-size: 15px; letter-spacing: 4px; opacity: 0.95; }

/* ===== 角色卡片 ===== */
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 18px;
  padding: 34px 28px 28px;
  text-decoration: none;
  color: inherit;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.6);
  box-shadow: 0 24px 60px rgba(2, 18, 60, 0.45);
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}
.card-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: linear-gradient(90deg, var(--c1), var(--c2));
}
.card:hover {
  transform: translateY(-7px);
  box-shadow: 0 34px 70px rgba(2, 18, 60, 0.55);
}
.card-logo {
  align-self: flex-start;
  min-width: 56px;
  height: 56px;
  padding: 0 14px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.5px;
  color: #fff;
  margin-bottom: 18px;
  background: linear-gradient(135deg, var(--c1), var(--c2));
  box-shadow: 0 8px 18px color-mix(in srgb, var(--c1) 35%, transparent);
}
.card h2 { margin: 0; font-size: 21px; font-weight: 700; color: #17233d; letter-spacing: 1px; }
.card-sub { margin: 7px 0 18px; font-size: 13px; color: #8b95a7; letter-spacing: 0.5px; }
.card ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; flex: 1; }
.card li {
  position: relative;
  padding-left: 17px;
  font-size: 13.5px;
  line-height: 1.55;
  color: #4a5768;
}
.card li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--c1);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--c1) 18%, transparent);
}
.enter {
  margin-top: 22px;
  height: 44px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #fff;
  background: linear-gradient(135deg, var(--c1), var(--c2));
  box-shadow: 0 8px 18px color-mix(in srgb, var(--c1) 32%, transparent);
  transition: filter 0.2s, gap 0.2s;
}
.card:hover .enter { filter: brightness(1.06); gap: 12px; }
.arrow { font-size: 17px; line-height: 1; }

/* ===== 底部 ===== */
.foot {
  margin-top: 30px;
  text-align: center;
  font-size: 12.5px;
  letter-spacing: 1px;
  color: rgba(255, 255, 255, 0.62);
}

/* ===== 响应式 ===== */
@media (max-width: 900px) {
  .cards { grid-template-columns: 1fr; max-width: 430px; margin: 0 auto; }
  .brand h1 { font-size: 26px; letter-spacing: 3px; }
}
</style>
