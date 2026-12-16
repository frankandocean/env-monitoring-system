<template>
    <div class="portal">
        <div class="gov-header" v-if="!bare">
            <h1>环保网格员监管工作台</h1>
            <p>ENV-SYS 环境监测系统 · 网格员核实办理</p>
        </div>
        <div class="gov-nav" v-if="!bare">
  <router-link to="/">待核实举报</router-link>
            <span> | </span>
            <router-link to="/data">监测数据</router-link>
            <span> | </span>
            <router-link to="/login" v-if="!currentUser">登录</router-link>
            <span class="nav-user" v-if="currentUser">你好，{{ currentUser }}</span>
            <span style="cursor:pointer" v-if="currentUser" @click="logout">注销</span>
        </div>
        <div class="gov-main" v-if="!bare">
            <router-view></router-view>
        </div>
        <div class="login-wrap" v-if="bare">
            <router-view></router-view>
        </div>
        <div class="gov-footer" v-if="!bare">
            <p>主办：env-sys 项目组 · 技术架构：SpringBoot + MyBatisPlus + Vue3 · 建议使用 Chrome 浏览器访问</p>
        </div>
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
        return sessionStorage.getItem('gmName') || sessionStorage.getItem('realname')
            || sessionStorage.getItem('adminName') || '';
    })
    let logout=()=>{
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('telId');
        sessionStorage.removeItem('gmId');
        sessionStorage.removeItem('gmName');
        router.push('/login');
    }
</script>
<style>
    *{ margin:0; padding:0; box-sizing:border-box; }
    body{ font-family:"Microsoft YaHei",sans-serif; background:#f0f2f5; color:#333; }
    .portal{ min-height:100vh; display:flex; flex-direction:column; }
    /* 与登录页统一的蓝青配色 */
    .gov-header{
        background:linear-gradient(135deg,#0d47a1 0%,#1565c0 55%,#0e9c9a 100%);
        color:#fff; text-align:center; padding:30px 0 24px;
        box-shadow:0 2px 10px rgba(0,0,0,.25);
    }
    .gov-header h1{ font-size:34px; letter-spacing:6px; text-shadow:0 2px 4px rgba(0,0,0,.25); }
    .gov-header p{ margin-top:8px; font-size:14px; opacity:.85; letter-spacing:2px; }
    .gov-nav{
        background:#fff; text-align:center; padding:13px 0;
        border-bottom:3px solid #0e9c9a; box-shadow:0 2px 6px rgba(0,0,0,.08);
        position:sticky; top:0; z-index:10;
    }
    .gov-nav a, .gov-nav span{
        color:#444; text-decoration:none; font-size:16px; margin:0 18px; padding:4px 6px;
        transition:color .2s;
    }
    .gov-nav a:hover, .gov-nav span:hover{ color:#0e7490; border-bottom:2px solid #0e7490; }
    .gov-nav .router-link-active{ color:#0e7490; font-weight:bold; }
    .gov-nav .nav-user{ color:#0e7490; font-weight:600; cursor:default; }
    .gov-nav .nav-user:hover{ border-bottom:none; }
    .gov-main{ flex:1; width:1180px; max-width:96%; margin:24px auto; }
    .login-wrap{ flex:1; display:flex; flex-direction:column; }
    .gov-footer{ background:#2c3e50; color:#aaa; text-align:center; padding:14px 0; font-size:13px; }

    input,select,textarea{ font-size:15px; padding:8px 10px; border:1px solid #c5cdd8; border-radius:6px; transition:all .2s; background:#fff; }
    input:focus,select:focus,textarea:focus{ outline:none; border-color:#0e9c9a; box-shadow:0 0 0 3px rgba(14,156,154,.12); }

    button{
        background:linear-gradient(135deg,#1e88e5,#0d47a1);
        color:#fff; border:none; padding:8px 22px; cursor:pointer;
        border-radius:6px; font-size:15px; letter-spacing:1px;
        box-shadow:0 2px 6px rgba(0,0,0,.2);
        transition:all .2s ease;
    }
    button:hover{ background:linear-gradient(135deg,#1565c0,#0a3880); box-shadow:0 5px 14px rgba(0,0,0,.3); transform:translateY(-1px); }
    button:active{ transform:translateY(0); box-shadow:0 1px 3px rgba(0,0,0,.25); }
    button:disabled{ opacity:.55; cursor:not-allowed; transform:none; box-shadow:none; }

    /* ============ 通用组件规范（各页面复用） ============ */
    .panel{ background:#fff; border-radius:14px; padding:24px 26px; box-shadow:0 3px 16px rgba(16,42,90,.07); }
    .panel-head{ display:flex; align-items:center; justify-content:space-between; margin-bottom:18px; }
    .panel-title{ display:flex; align-items:center; font-size:18px; font-weight:700; color:#0d47a1; letter-spacing:.5px; }
    .panel-title::before{ content:""; width:4px; height:17px; border-radius:2px; margin-right:10px;
        background:linear-gradient(#1e88e5,#0e9c9a); }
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
        vertical-align:-3px; border:2px solid #cfe0f5; border-top-color:#1e88e5;
        border-radius:50%; animation:spin .7s linear infinite; }
    @keyframes spin{ to{ transform:rotate(360deg); } }

    .btn-sm{ padding:5px 13px; font-size:13px; letter-spacing:0; border-radius:7px; box-shadow:none; }
    .btn-ghost{ background:#fff; color:#546175; border:1px solid #d5dde8; box-shadow:none; }
    .btn-ghost:hover{ background:#f3f8fe; color:#1565c0; box-shadow:none; }
    .btn-danger{ background:linear-gradient(135deg,#ef5350,#c62828); }
    .btn-danger:hover{ background:linear-gradient(135deg,#e53935,#b71c1c); box-shadow:0 5px 14px rgba(198,40,40,.35); }

    .form-row{ margin-bottom:16px; }
    .form-row > label{ display:block; margin-bottom:7px; font-size:13.5px; color:#5a6474; }
    .form-row input, .form-row select, .form-row textarea{ width:100%; height:40px; }
    .form-row textarea{ height:auto; line-height:1.6; }

    .pager{ display:flex; align-items:center; justify-content:center; gap:14px; margin-top:20px; }
    .pager-info{ font-size:13.5px; color:#7b8798; }

    /* 待核实卡片列表 */
    .fb-list{ display:flex; flex-direction:column; gap:14px; }
    .fb-card{ border:1px solid #e6ecf6; border-radius:12px; padding:16px 18px;
        transition:box-shadow .2s, border-color .2s; background:#fff; }
    .fb-card:hover{ border-color:#c3d9f3; box-shadow:0 4px 16px rgba(21,101,192,.10); }
    .fb-card-top{ display:flex; align-items:center; justify-content:space-between; margin-bottom:9px; }
    .fb-no{ font-size:13px; color:#8b95a7; font-weight:600; }
    .fb-info{ font-size:14.5px; color:#3a4759; line-height:1.65; margin-bottom:11px; }
    .fb-meta{ font-size:13px; color:#8b95a7; display:flex; gap:18px; align-items:center; flex-wrap:wrap; }
    .fb-actions{ margin-top:12px; padding-top:12px; border-top:1px dashed #e8eef8; }

    td button, td select{ padding:4px 12px; font-size:13px; box-shadow:none; }
</style>
