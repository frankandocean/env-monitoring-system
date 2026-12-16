<template>
    <div>
        <div class="hero">
            <div class="hero-text">
                <h2>绿水青山 · 就是金山银山</h2>
                <p>发现身边的环境问题？随手举报，网格员会在第一时间核实处理</p>
                <div class="hero-actions">
                    <button class="hero-btn" @click="go('/feedback')">我要举报</button>
                    <button class="hero-btn ghost" @click="go('/my')">我的举报</button>
                </div>
            </div>
            <span class="hero-circle hc1"></span>
            <span class="hero-circle hc2"></span>
        </div>

        <div class="panel" style="margin-top:20px">
            <div class="panel-head"><div class="panel-title">举报处理流程</div></div>
            <div class="steps">
                <div class="step" v-for="(s, i) in steps" :key="i">
                    <div class="step-no">{{ i + 1 }}</div>
                    <div class="step-body">
                        <h4>{{ s.t }}</h4>
                        <p>{{ s.d }}</p>
                    </div>
                </div>
            </div>
        </div>

        <div class="panel" style="margin-top:20px">
            <div class="panel-head"><div class="panel-title">举报须知</div></div>
            <ul class="notice-list">
                <li v-for="(n, i) in notices" :key="i">{{ n }}</li>
            </ul>
        </div>
    </div>
</template>
<script setup>
    import {ref} from 'vue'
    import {useRouter} from 'vue-router'
    const router = useRouter();
    var go = function(path){
        router.push(path)
    }
    let steps = ref([
        {t: '提交举报', d: '选择污染所在的省市，填写详细地址并描述污染情况'},
        {t: '管理员指派', d: '管理员根据位置把举报任务指派给对应区域的网格员'},
        {t: '网格员核实', d: '网格员到场核实，并录入 SO2 / CO / SPM 三项监测数值'},
        {t: '结果可查', d: '系统按空气质量字典自动评定等级，举报人可随时查看进度'},
    ])
    let notices = ref([
        '举报范围：大气污染、水污染、噪声污染、固废违规倾倒等破坏环境的问题。',
        '举报时请选择污染所在的省市，并尽量详细描述污染情况，以便网格员核实处理。',
        '请据实举报并使用文明用语，如有诬陷行为须承担相应法律责任。',
        '为提高效率，请不要重复提交相同的举报信息，提倡实名举报。',
        '提交后的举报将由网格员现场核实并填写监测数据，管理员统一调度管理。',
    ])
</script>
<style scoped>
    .hero{
        position:relative; overflow:hidden; border-radius:16px; padding:44px 46px;
        background:linear-gradient(135deg,#0d47a1 0%,#1565c0 52%,#0e9c9a 100%);
        color:#fff; box-shadow:0 10px 30px rgba(13,71,161,.25);
    }
    .hero-text{ position:relative; z-index:2; }
    .hero h2{ font-size:28px; letter-spacing:3px; font-weight:700; text-shadow:0 2px 6px rgba(0,0,0,.2); }
    .hero p{ margin-top:12px; font-size:14.5px; opacity:.9; letter-spacing:.5px; }
    .hero-actions{ margin-top:26px; display:flex; gap:14px; }
    .hero-btn{ background:#fff; color:#0d47a1; padding:10px 30px; font-size:15px;
        box-shadow:0 6px 18px rgba(0,0,0,.18); }
    .hero-btn:hover{ background:#f0f6ff; color:#0d47a1; box-shadow:0 10px 24px rgba(0,0,0,.25); }
    .hero-btn.ghost{ background:rgba(255,255,255,.14); color:#fff; border:1px solid rgba(255,255,255,.5); box-shadow:none; }
    .hero-btn.ghost:hover{ background:rgba(255,255,255,.24); color:#fff; box-shadow:none; }
    .hero-circle{ position:absolute; border-radius:50%; pointer-events:none;
        background:radial-gradient(circle at 32% 30%, rgba(255,255,255,.26), rgba(255,255,255,.02) 70%); }
    .hc1{ width:320px; height:320px; right:-90px; top:-120px; }
    .hc2{ width:190px; height:190px; right:120px; bottom:-100px; }

    .steps{ display:grid; grid-template-columns:repeat(4, 1fr); gap:16px; }
    .step{ background:#f8fbff; border:1px solid #e8effa; border-radius:12px; padding:18px 18px 20px; }
    .step-no{ width:30px; height:30px; border-radius:9px; margin-bottom:12px;
        display:flex; align-items:center; justify-content:center; font-weight:700; font-size:15px; color:#fff;
        background:linear-gradient(135deg,#1e88e5,#0d47a1); box-shadow:0 4px 10px rgba(21,101,192,.28); }
    .step-body h4{ font-size:15px; color:#22314a; margin-bottom:7px; }
    .step-body p{ font-size:13px; color:#7b8798; line-height:1.65; }

    .notice-list{ padding-left:0; list-style:none; }
    .notice-list li{ position:relative; padding-left:20px; font-size:14px; color:#4a5768; line-height:1.9; }
    .notice-list li::before{ content:""; position:absolute; left:2px; top:12px; width:6px; height:6px;
        border-radius:50%; background:#1e88e5; }

    @media (max-width:900px){ .steps{ grid-template-columns:1fr 1fr; } }
</style>
