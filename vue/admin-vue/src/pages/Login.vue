<template>
    <div class="login-page">
        <span class="bg-circle g1"></span>
        <span class="bg-circle g2"></span>
        <span class="bg-circle g3"></span>
        <div class="login-card">
            <div class="brand-panel">
                <div class="logo">ADMIN</div>
                <h2>环境监测综合管理平台</h2>
                <p class="sub">环境监测系统 · 管理员调度中心</p>
                <div class="divider"></div>
                <ul class="brand-list">
                    <li>统筹调度举报任务分配</li>
                    <li>管理网格员与基础数据</li>
                    <li>总览全域监测数据与等级</li>
                </ul>
                <div class="slogan">数据统筹 · 环境尽在掌握</div>
                <span class="deco c1"></span>
                <span class="deco c2"></span>
            </div>
            <div class="form-panel">
                <div class="form-head">
                    <h3>管理员登录</h3>
                    <p>请使用管理员登录编码进入调度中心</p>
                </div>
                <div class="form-item">
                    <label>登录编码</label>
                    <input v-model="adminCode" placeholder="请输入登录编码（admin）" />
                </div>
                <div class="form-item">
                    <label>密码</label>
                    <input type="password" v-model="password" placeholder="请输入密码" @keyup.enter="login" />
                </div>
                <button class="login-btn" @click="login">登 录</button>
                <div class="tips">管理员账号由系统预置</div>
            </div>
        </div>
    </div>
</template>
<script setup>
    import {ref} from 'vue'
    import {useRouter} from 'vue-router'
    import axios from '../axios/index.js'
    const router = useRouter();
    let adminCode = ref("")
    let password = ref("")
    var login = function(){
        axios.post('/admin/login', { adminCode: adminCode.value, password: password.value })
            .then(res => {
                if (res.code == 2000) {
                    sessionStorage.setItem('token', res.data.token);
                    sessionStorage.setItem('adminName', res.data.adminName);
                    router.push('/');
                }
            })
    }
</script>
<style scoped>
    /* ===== 页面底 ===== */
    .login-page{
        position:relative; min-height:100vh; box-sizing:border-box; overflow:hidden;
        display:flex; align-items:center; justify-content:center; padding:32px;
        background:
            radial-gradient(1100px 560px at 8% -5%, rgba(37,99,235,.5) 0%, rgba(37,99,235,0) 60%),
            radial-gradient(900px 520px at 105% 105%, rgba(99,102,241,.4) 0%, rgba(99,102,241,0) 55%),
            linear-gradient(135deg,#071c47 0%,#12306e 48%,#1e3a8a 100%);
    }
    .bg-circle{ position:absolute; border-radius:50%; pointer-events:none;
        background:radial-gradient(circle at 32% 30%, rgba(255,255,255,.30), rgba(255,255,255,.02) 70%); }
    .bg-circle.g1{ width:460px; height:460px; left:-150px; top:-170px; }
    .bg-circle.g2{ width:320px; height:320px; right:-110px; bottom:-130px; }
    .bg-circle.g3{ width:150px; height:150px; right:16%; top:9%; opacity:.55; }

    /* ===== 卡片 ===== */
    .login-card{
        position:relative; z-index:2; display:flex; width:920px; max-width:100%; min-height:530px;
        background:#fff; border-radius:20px; overflow:hidden;
        box-shadow:0 30px 80px rgba(2,18,60,.5);
    }

    /* ===== 左侧品牌区 ===== */
    .brand-panel{
        position:relative; flex:0 0 355px; overflow:hidden; box-sizing:border-box;
        padding:44px 36px; color:#fff;
        display:flex; flex-direction:column; justify-content:center;
        background:linear-gradient(165deg,#0b2e6b 0%,#123f8f 46%,#1e3a8a 100%);
    }
    .brand-panel .logo{
        width:60px; height:60px; border-radius:17px; margin-bottom:18px;
        display:flex; align-items:center; justify-content:center;
        font-size:15px; font-weight:700; letter-spacing:1px;
        background:rgba(255,255,255,.17); border:1px solid rgba(255,255,255,.38);
        box-shadow:inset 0 1px 0 rgba(255,255,255,.45);
    }
    .brand-panel h2{ font-size:23px; line-height:1.4; letter-spacing:1.5px; font-weight:700; }
    .brand-panel .sub{ margin-top:9px; font-size:13px; letter-spacing:.8px; opacity:.82; }
    .brand-panel .divider{ width:46px; height:3px; border-radius:3px; margin:16px 0; background:rgba(255,255,255,.8); }
    .brand-panel .brand-list{ list-style:none; display:flex; flex-direction:column; gap:10px; }
    .brand-panel .brand-list li{ position:relative; padding-left:17px; font-size:13.5px; line-height:1.55; opacity:.92; }
    .brand-panel .brand-list li::before{
        content:""; position:absolute; left:0; top:8px; width:7px; height:7px; border-radius:50%;
        background:#fff; box-shadow:0 0 0 3px rgba(255,255,255,.22);
    }
    .brand-panel .slogan{ margin-top:22px; font-size:14px; letter-spacing:3px; opacity:.95; }
    .brand-panel .deco{ position:absolute; border-radius:50%; border:1px solid rgba(255,255,255,.22); }
    .brand-panel .deco.c1{ width:240px; height:240px; right:-90px; top:-80px; }
    .brand-panel .deco.c2{ width:160px; height:160px; left:-70px; bottom:-60px; border:none; background:rgba(255,255,255,.07); }

    /* ===== 右侧表单区 ===== */
    .form-panel{ flex:1; padding:56px 54px; box-sizing:border-box; display:flex; flex-direction:column; justify-content:center; }
    .form-head{ margin-bottom:28px; }
    .form-head h3{ font-size:24px; font-weight:700; letter-spacing:1px; color:#1e3a8a; }
    .form-head p{ margin-top:9px; font-size:13.5px; color:#8b95a7; }
    .form-item{ margin-bottom:19px; }
    .form-item label{ display:block; margin-bottom:8px; font-size:13px; letter-spacing:.5px; color:#5a6474; }
    .form-item input{
        width:100%; height:48px; box-sizing:border-box; padding:0 15px;
        font-size:15px; color:#233149; background:#f6f8fc;
        border:1px solid #dde4ee; border-radius:11px;
        transition:border-color .22s, box-shadow .22s, background .22s;
    }
    .form-item input::placeholder{ color:#aab3c2; }
    .form-item input:focus{
        outline:none; background:#fff; border-color:#2563eb;
        box-shadow:0 0 0 4px rgba(37,99,235,.13);
    }
    .login-btn{
        width:100%; height:48px; margin-top:8px; padding:0; border:none; border-radius:11px;
        font-size:16px; font-weight:600; letter-spacing:5px; color:#fff; cursor:pointer;
        background:linear-gradient(135deg,#2563eb,#1e3a8a);
        box-shadow:0 10px 22px rgba(30,58,138,.32);
        transition:transform .18s, box-shadow .18s, background .18s;
    }
    .login-btn:hover{ background:linear-gradient(135deg,#1d4ed8,#152a66); transform:translateY(-1px); box-shadow:0 14px 28px rgba(30,58,138,.42); }
    .login-btn:active{ transform:translateY(0); box-shadow:0 6px 14px rgba(30,58,138,.3); }
    .tips{ margin-top:22px; text-align:center; font-size:13px; color:#8b95a7; }

    @media (max-width:880px){
        .brand-panel{ display:none; }
        .login-card{ width:430px; min-height:auto; }
        .form-panel{ padding:44px 34px; }
    }
</style>
