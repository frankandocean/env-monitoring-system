<template>
    <div class="login-wrap" v-if="bare">
        <router-view></router-view>
    </div>
    <div class="layout" v-else>
        <!-- 顶部栏 -->
        <header class="topbar">
            <div class="topbar-left">
                <span class="logo-mark">◎</span>
                <h1>东软环保公众监督平台管理系统</h1>
            </div>
            <div class="topbar-right">
                <span class="who">系统管理员：{{ currentUser || 'administrator' }}</span>
                <button class="logout" @click="logout" v-if="currentUser">OUT 退出</button>
            </div>
        </header>

        <div class="body">
            <!-- 左侧导航 -->
            <aside class="sidebar">
                <div class="menu-group">
                    <div class="group-title"><i class="ico">▤</i>公众监督数据管理</div>
                    <router-link class="menu-item" to="/">公众监督数据列表</router-link>
                    <router-link class="menu-item" to="/grid-data">确认AQI数据列表</router-link>
                    <router-link class="menu-item" to="/members">网格员管理</router-link>
                </div>
                <div class="menu-group">
                    <div class="group-title"><i class="ico">▥</i>统计数据管理</div>
                    <router-link class="menu-item" to="/stat-province">省分组检查统计</router-link>
                    <router-link class="menu-item" to="/stat-distribute">AQI指数分布统计</router-link>
                    <router-link class="menu-item" to="/stat-trend">AQI指数趋势统计</router-link>
                    <router-link class="menu-item" to="/stat-other">其它数据统计</router-link>
                </div>
                <div class="menu-group">
                    <div class="group-title"><i class="ico">▦</i>决策支撑</div>
                    <router-link class="menu-item" to="/dashboard">决策者大屏</router-link>
                </div>
            </aside>

            <!-- 内容区 -->
            <main class="content">
                <router-view></router-view>
            </main>
        </div>

        <footer class="footer">
            版权所有 东软睿道 www.neusoft.com · 技术架构：SpringBoot + MyBatisPlus + Vue3
        </footer>
    </div>
</template>
<script setup>
    import {computed} from 'vue'
    import {useRouter, useRoute} from 'vue-router'
    const router = useRouter();
    const route = useRoute();
    //登录页不显示门户框架，全屏展示
    let bare = computed(() => ['/login','/reg'].includes(route.path));
    //当前登录人姓名：依赖路由变化重新计算，登录后跳转即刷新
    let currentUser = computed(() => {
        route.path;
        return sessionStorage.getItem('adminName') || sessionStorage.getItem('gmName')
            || sessionStorage.getItem('realname') || '';
    })
    let logout = () => {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('adminName');
        router.push('/login');
    }
</script>
<style>
    *{ margin:0; padding:0; box-sizing:border-box; }
    body{ font-family:"Microsoft YaHei",sans-serif; background:#f0f2f5; color:#333; }

    /* ============ 整体布局：顶栏 + 左导航 + 内容 + 页脚 ============ */
    .layout{ min-height:100vh; display:flex; flex-direction:column; }
    .topbar{
        height:60px; flex:0 0 auto; display:flex; align-items:center; justify-content:space-between;
        padding:0 26px; background:linear-gradient(135deg,#0b2e6b 0%,#12306e 55%,#1e3a8a 100%);
        color:#fff; box-shadow:0 2px 10px rgba(0,0,0,.25); position:sticky; top:0; z-index:20;
    }
    .topbar-left{ display:flex; align-items:center; gap:12px; }
    .logo-mark{ font-size:24px; opacity:.85; }
    .topbar-left h1{ font-size:20px; letter-spacing:3px; font-weight:600; }
    .topbar-right{ display:flex; align-items:center; gap:16px; }
    .who{ font-size:14px; opacity:.9; }
    .logout{
        background:rgba(255,255,255,.14); color:#fff; border:1px solid rgba(255,255,255,.4);
        padding:5px 16px; font-size:13.5px; letter-spacing:1px; border-radius:6px; box-shadow:none;
    }
    .logout:hover{ background:#ef5350; border-color:#ef5350; transform:none; }

    .body{ flex:1; display:flex; align-items:stretch; min-height:0; }

    /* 左侧导航 */
    .sidebar{
        width:216px; flex:0 0 auto; background:linear-gradient(180deg,#153e7e,#0b2e6b);
        padding:16px 0 30px; box-shadow:2px 0 8px rgba(11,46,107,.12);
    }
    .menu-group{ margin-bottom:14px; }
    .group-title{
        display:flex; align-items:center; gap:9px; padding:11px 20px;
        font-size:14px; color:#c8d8f2; letter-spacing:1px; font-weight:600;
        border-bottom:1px solid rgba(255,255,255,.08);
    }
    .group-title .ico{ font-style:normal; opacity:.85; }
    .menu-item{
        display:block; padding:11px 20px 11px 46px; font-size:14px;
        color:#dce7fa; text-decoration:none; transition:all .18s; position:relative;
    }
    .menu-item:hover{ background:rgba(255,255,255,.1); color:#fff; }
    .menu-item.router-link-active{
        background:linear-gradient(90deg,rgba(79,142,247,.42),rgba(79,142,247,.06));
        color:#fff; font-weight:600;
    }
    .menu-item.router-link-active::before{
        content:""; position:absolute; left:0; top:0; bottom:0; width:3px; background:#6aa9ff;
    }

    /* 内容区 */
    .content{ flex:1; min-width:0; padding:22px 26px 30px; overflow:auto; }

    .footer{
        flex:0 0 auto; background:#2c3e50; color:#aaa; text-align:center;
        padding:13px 0; font-size:13px; letter-spacing:.5px;
    }

    .login-wrap{ flex:1; display:flex; flex-direction:column; min-height:100vh; }

    input,select,textarea{ font-size:15px; padding:8px 10px; border:1px solid #c5cdd8; border-radius:6px; transition:all .2s; background:#fff; }
    input:focus,select:focus,textarea:focus{ outline:none; border-color:#2563eb; box-shadow:0 0 0 3px rgba(37,99,235,.12); }

    button{
        background:linear-gradient(135deg,#2563eb,#1e3a8a);
        color:#fff; border:none; padding:8px 22px; cursor:pointer;
        border-radius:6px; font-size:15px; letter-spacing:1px;
        box-shadow:0 2px 6px rgba(0,0,0,.2);
        transition:all .2s ease;
    }
    button:hover{ background:linear-gradient(135deg,#1d4ed8,#152a66); box-shadow:0 5px 14px rgba(0,0,0,.3); transform:translateY(-1px); }
    button:active{ transform:translateY(0); box-shadow:0 1px 3px rgba(0,0,0,.25); }
    button:disabled{ opacity:.55; cursor:not-allowed; transform:none; box-shadow:none; }

    /* ============ 通用组件规范（各页面复用） ============ */
    .panel{ background:#fff; border-radius:14px; padding:24px 26px; box-shadow:0 3px 16px rgba(16,42,90,.07); }
    .panel-head{ display:flex; align-items:center; justify-content:space-between; margin-bottom:18px; }
    .panel-title{ display:flex; align-items:center; font-size:18px; font-weight:700; color:#1e3a8a; letter-spacing:.5px; }
    .panel-title::before{ content:""; width:4px; height:17px; border-radius:2px; margin-right:10px;
        background:linear-gradient(#2563eb,#1e3a8a); }
    .panel-sub{ font-size:13px; color:#8b95a7; }

    .data-table{ width:100%; border-collapse:separate; border-spacing:0; font-size:14px; }
    .data-table th{ background:linear-gradient(#f6f9ff,#eaf1fb); color:#31415c; font-weight:600;
        text-align:left; padding:12px; border-bottom:1px solid #dbe5f4; white-space:nowrap; font-size:13.5px; }
    .data-table th:first-child{ border-radius:9px 0 0 0; }
    .data-table th:last-child{ border-radius:0 9px 0 0; }
    .data-table td{ padding:12px; border-bottom:1px solid #eef2f8; color:#3a4759; vertical-align:middle; }
    .data-table tbody tr:hover td{ background:#f7fbff; }
    .data-table tbody tr:last-child td{ border-bottom:none; }

    .badge{ display:inline-block; padding:3px 11px; border-radius:20px;
        font-size:12.5px; font-weight:600; line-height:1.55; white-space:nowrap; }
    .badge-gray{ background:#eef1f6; color:#6b7789; }
    .badge-red{ background:#feecec; color:#c62828; }
    .badge-orange{ background:#fff4e6; color:#e65100; }
    .badge-green{ background:#e8f5e9; color:#2e7d32; }
    .badge-blue{ background:#e8f1fd; color:#1565c0; }

    .level{ display:inline-flex; align-items:center; gap:7px; font-weight:600; white-space:nowrap; }
    .level-dot{ width:11px; height:11px; border-radius:50%; flex:0 0 auto;
        box-shadow:0 0 0 3px rgba(0,0,0,.05); }

    .empty{ text-align:center; padding:52px 0; color:#a4aebd; font-size:14px; }
    .empty::before{ content:""; display:block; width:58px; height:44px; margin:0 auto 14px;
        border:2px dashed #d3deef; border-radius:10px; background:#f8fbff; }

    .loading{ text-align:center; padding:48px 0; color:#8b95a7; font-size:14px; }
    .loading::after{ content:""; display:inline-block; width:16px; height:16px; margin-left:9px;
        vertical-align:-3px; border:2px solid #cfe0f5; border-top-color:#2563eb;
        border-radius:50%; animation:spin .7s linear infinite; }
    @keyframes spin{ to{ transform:rotate(360deg); } }

    .btn-sm{ padding:5px 13px; font-size:13px; letter-spacing:0; border-radius:7px; box-shadow:none; }
    .btn-ghost{ background:#fff; color:#546175; border:1px solid #d5dde8; box-shadow:none; }
    .btn-ghost:hover{ background:#f3f8fe; color:#1e3a8a; box-shadow:none; }
    .btn-danger{ background:linear-gradient(135deg,#ef5350,#c62828); }
    .btn-danger:hover{ background:linear-gradient(135deg,#e53935,#b71c1c); box-shadow:0 5px 14px rgba(198,40,40,.35); }

    .form-row{ margin-bottom:16px; }
    .form-row > label{ display:block; margin-bottom:7px; font-size:13.5px; color:#5a6474; }
    .form-row input, .form-row select, .form-row textarea{ width:100%; height:40px; }
    .form-row textarea{ height:auto; line-height:1.6; }

    .pager{ display:flex; align-items:center; justify-content:center; gap:14px; margin-top:20px; }
    .pager-info{ font-size:13.5px; color:#7b8798; }

    /* 筛选标签页 */
    .tabs{ display:flex; gap:10px; }
    .tab-btn{ background:#fff; color:#5a6474; border:1px solid #d9e2ee; box-shadow:none;
        padding:7px 18px; font-size:14px; letter-spacing:0; border-radius:9px; }
    .tab-btn:hover{ transform:none; background:#f5f9ff; color:#1e3a8a; box-shadow:none; }
    .tab-active{ background:linear-gradient(135deg,#2563eb,#1e3a8a) !important; color:#fff !important;
        border-color:transparent !important; box-shadow:0 4px 12px rgba(30,58,138,.28); }

    /* 工具栏 */
    .toolbar{ display:flex; align-items:flex-end; gap:14px; flex-wrap:wrap;
        background:#f8fbff; border:1px solid #e8effa; border-radius:12px; padding:16px 18px; margin-bottom:20px; }
    .toolbar .form-row{ margin-bottom:0; }
    .toolbar label{ display:block; margin-bottom:6px; font-size:13px; color:#5a6474; }

    td button, td select{ padding:4px 12px; font-size:13px; box-shadow:none; }
</style>
