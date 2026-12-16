<!-- @author Qzq6666 公众监督模块 -->
<template>
    <div class="login-page">
        <span class="bg-circle g1"></span>
        <span class="bg-circle g2"></span>
        <span class="bg-circle g3"></span>
        <div class="login-card">
            <div class="brand-panel">
                <div class="logo">ENV</div>
                <h2>有爱环保公益服务平台</h2>
                <p class="sub">环境监测系统 · 公众监督举报门户</p>
                <div class="divider"></div>
                <ul class="brand-list">
                    <li>注册后即可举报环境污染问题</li>
                    <li>手机号即账号，请牢记密码</li>
                    <li>共建绿水青山，人人都是监督员</li>
                </ul>
                <div class="slogan">绿水青山 · 就是金山银山</div>
                <span class="deco c1"></span>
                <span class="deco c2"></span>
            </div>
            <div class="form-panel">
                <div class="form-head">
                    <h3>监督员注册</h3>
                    <p>填写以下信息，加入公众监督队伍</p>
                </div>
                <div class="form-item">
                    <label>手机号</label>
                    <input v-model="tel" placeholder="请输入手机号（作为登录账号）" />
                </div>
                <div class="form-row">
                    <div class="form-item">
                        <label>真实姓名</label>
                        <input v-model="realname" placeholder="请输入真实姓名" />
                    </div>
                    <div class="form-item">
                        <label>性别</label>
                        <select v-model="sex">
                            <option :value="1">男</option>
                            <option :value="0">女</option>
                        </select>
                    </div>
                </div>
                <div class="form-item">
                    <label>出生日期</label>
                    <input v-model="birthday" type="date" min="1930-01-01" max="2015-12-31" />
                </div>
                <div class="form-row">
                    <div class="form-item">
                        <label>密码</label>
                        <input type="password" v-model="password" placeholder="请输入密码" />
                    </div>
                    <div class="form-item">
                        <label>确认密码</label>
                        <input type="password" v-model="password2" placeholder="请再次输入密码" />
                    </div>
                </div>
                <button class="login-btn" @click="register">注 册</button>
                <div class="tips">已有账号？<router-link to="/login">返回登录</router-link></div>
            </div>
        </div>
    </div>
</template>
<script setup>
    import {ref} from 'vue'
    import {useRouter} from 'vue-router'
    import axios from '../axios/index.js'
    const router = useRouter();
    let tel = ref("")
    let realname = ref("")
    let birthday = ref("")
    let sex = ref(1)
    let password = ref("")
    let password2 = ref("")
    var register = function(){
        if(tel.value == "" || realname.value == "" || birthday.value == ""){
            alert("手机号、姓名、出生日期不能为空");
            return;
        }
        if(password.value == "" || password.value != password2.value){
            alert("两次密码不一致");
            return;
        }
        axios.post('/sup/register', {
            telId: tel.value, password: password.value, realName: realname.value,
            birthday: birthday.value, sex: sex.value
        }).then(res => {
            if (res.code == 2000) {
                router.push('/login');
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
            radial-gradient(1100px 560px at 8% -5%, rgba(30,136,229,.55) 0%, rgba(30,136,229,0) 60%),
            radial-gradient(900px 520px at 105% 105%, rgba(14,165,164,.45) 0%, rgba(14,165,164,0) 55%),
            linear-gradient(135deg,#0a2a63 0%,#0d47a1 48%,#1565c0 100%);
    }
    .bg-circle{ position:absolute; border-radius:50%; pointer-events:none;
        background:radial-gradient(circle at 32% 30%, rgba(255,255,255,.30), rgba(255,255,255,.02) 70%); }
    .bg-circle.g1{ width:460px; height:460px; left:-150px; top:-170px; }
    .bg-circle.g2{ width:320px; height:320px; right:-110px; bottom:-130px; }
    .bg-circle.g3{ width:150px; height:150px; right:16%; top:9%; opacity:.55; }

    /* ===== 卡片 ===== */
    .login-card{
        position:relative; z-index:2; display:flex; width:980px; max-width:100%; min-height:600px;
        background:#fff; border-radius:20px; overflow:hidden;
        box-shadow:0 30px 80px rgba(2,18,60,.5);
    }

    /* ===== 左侧品牌区 ===== */
    .brand-panel{
        position:relative; flex:0 0 340px; overflow:hidden; box-sizing:border-box;
        padding:44px 34px; color:#fff;
        display:flex; flex-direction:column; justify-content:center;
        background:linear-gradient(165deg,#0d47a1 0%,#1565c0 48%,#0e9c9a 100%);
    }
    .brand-panel .logo{
        width:60px; height:60px; border-radius:17px; margin-bottom:18px;
        display:flex; align-items:center; justify-content:center;
        font-size:18px; font-weight:700; letter-spacing:1.5px;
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

    /* ===== 右侧表单区（注册字段较多，排布紧凑）===== */
    .form-panel{ flex:1; padding:46px 52px; box-sizing:border-box; display:flex; flex-direction:column; justify-content:center; }
    .form-head{ margin-bottom:22px; }
    .form-head h3{ font-size:24px; font-weight:700; letter-spacing:1px; color:#0d47a1; }
    .form-head p{ margin-top:9px; font-size:13.5px; color:#8b95a7; }
    .form-row{ display:flex; gap:16px; }
    .form-row .form-item{ flex:1; }
    .form-item{ margin-bottom:15px; }
    .form-item label{ display:block; margin-bottom:7px; font-size:13px; letter-spacing:.5px; color:#5a6474; }
    .form-item input, .form-item select{
        width:100%; height:45px; box-sizing:border-box; padding:0 14px;
        font-size:14.5px; color:#233149; background:#f6f8fc;
        border:1px solid #dde4ee; border-radius:11px;
        transition:border-color .22s, box-shadow .22s, background .22s;
    }
    .form-item select{ cursor:pointer; }
    .form-item input::placeholder{ color:#aab3c2; }
    .form-item input:focus, .form-item select:focus{
        outline:none; background:#fff; border-color:#1e88e5;
        box-shadow:0 0 0 4px rgba(30,136,229,.13);
    }
    .login-btn{
        width:100%; height:47px; margin-top:8px; padding:0; border:none; border-radius:11px;
        font-size:16px; font-weight:600; letter-spacing:5px; color:#fff; cursor:pointer;
        background:linear-gradient(135deg,#1e88e5,#0d47a1);
        box-shadow:0 10px 22px rgba(21,101,192,.32);
        transition:transform .18s, box-shadow .18s, background .18s;
    }
    .login-btn:hover{ background:linear-gradient(135deg,#1976d2,#0a3880); transform:translateY(-1px); box-shadow:0 14px 28px rgba(21,101,192,.42); }
    .login-btn:active{ transform:translateY(0); box-shadow:0 6px 14px rgba(21,101,192,.3); }
    .tips{ margin-top:18px; text-align:center; font-size:13.5px; color:#8b95a7; }
    .tips a{ color:#1565c0; font-weight:600; text-decoration:none; }
    .tips a:hover{ text-decoration:underline; }

    @media (max-width:920px){
        .brand-panel{ display:none; }
        .login-card{ width:470px; min-height:auto; }
        .form-panel{ padding:40px 30px; }
        .form-row{ flex-direction:column; gap:0; }
    }
</style>
