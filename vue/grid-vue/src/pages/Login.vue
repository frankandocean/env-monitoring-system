<!-- @author wst1911 网格员核实模块 -->
<template>
    <div class="login-page">
        <span class="bg-circle g1"></span>
        <span class="bg-circle g2"></span>
        <span class="bg-circle g3"></span>
        <div class="login-card">
            <div class="brand-panel">
                <div class="logo">GRID</div>
                <h2>环保网格员监管工作台</h2>
                <p class="sub">环境监测系统 · 网格员核实办理</p>
                <div class="divider"></div>
                <ul class="brand-list">
                    <li>接收管理员指派的举报任务</li>
                    <li>现场核实并录入监测数据</li>
                    <li>守护管辖区域的生态环境</li>
                </ul>
                <div class="slogan">网格连民心 · 服务零距离</div>
                <span class="deco c1"></span>
                <span class="deco c2"></span>
            </div>
            <div class="form-panel">
                <div class="form-head">
                    <h3>网格员登录</h3>
                    <p>请使用管理员分配的登录编码</p>
                </div>
                <div class="form-item">
                    <label>登录编码</label>
                    <input v-model="gmCode" placeholder="请输入登录编码（如 caocao）" />
                </div>
                <div class="form-item">
                    <label>密码</label>
                    <input type="password" v-model="password" placeholder="请输入密码" @keyup.enter="login" />
                </div>
                <button class="login-btn" @click="login">登 录</button>
                <div class="tips">账号由管理员统一分配，如有疑问请联系管理员</div>
            </div>
        </div>
    </div>
</template>
<script setup>
    import {ref} from 'vue'
    import {useRouter} from 'vue-router'
    import axios from '../axios/index.js'
    const router = useRouter();
    let gmCode = ref("")
    let password = ref("")
    var login = function(){
        axios.post('/grid/login', { gmCode: gmCode.value, password: password.value })
            .then(res => {
                if (res.code == 2000) {
                    sessionStorage.setItem('token', res.data.token);
                    sessionStorage.setItem('gmId', res.data.gmId);
                    sessionStorage.setItem('gmName', res.data.gmName);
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
            radial-gradient(1100px 560px at 8% -5%, rgba(30,136,229,.5) 0%, rgba(30,136,229,0) 60%),
            radial-gradient(900px 520px at 105% 105%, rgba(16,185,129,.4) 0%, rgba(16,185,129,0) 55%),
            linear-gradient(135deg,#093059 0%,#0d47a1 48%,#0e7490 100%);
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
        background:linear-gradient(165deg,#0d47a1 0%,#1565c0 46%,#0f766e 100%);
    }
    .brand-panel .logo{
        width:60px; height:60px; border-radius:17px; margin-bottom:18px;
        display:flex; align-items:center; justify-content:center;
        font-size:16px; font-weight:700; letter-spacing:1.5px;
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
    .form-head h3{ font-size:24px; font-weight:700; letter-spacing:1px; color:#0d47a1; }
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
        outline:none; background:#fff; border-color:#1e88e5;
        box-shadow:0 0 0 4px rgba(30,136,229,.13);
    }
    .login-btn{
        width:100%; height:48px; margin-top:8px; padding:0; border:none; border-radius:11px;
        font-size:16px; font-weight:600; letter-spacing:5px; color:#fff; cursor:pointer;
        background:linear-gradient(135deg,#1e88e5,#0d47a1);
        box-shadow:0 10px 22px rgba(21,101,192,.32);
        transition:transform .18s, box-shadow .18s, background .18s;
    }
    .login-btn:hover{ background:linear-gradient(135deg,#1976d2,#0a3880); transform:translateY(-1px); box-shadow:0 14px 28px rgba(21,101,192,.42); }
    .login-btn:active{ transform:translateY(0); box-shadow:0 6px 14px rgba(21,101,192,.3); }
    .tips{ margin-top:22px; text-align:center; font-size:13px; color:#8b95a7; }

    @media (max-width:880px){
        .brand-panel{ display:none; }
        .login-card{ width:430px; min-height:auto; }
        .form-panel{ padding:44px 34px; }
    }
</style>
