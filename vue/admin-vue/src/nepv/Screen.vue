<template>
    <div class="nepv-screen">
        <header class="nepv-head">
            <span class="nepv-deco left"></span>
            <h1>东软空气质量环保公众监督平台</h1>
            <div class="nepv-time">{{ now }}</div>
            <span class="nepv-deco right"></span>
        </header>

        <div class="nepv-body">
            <!-- 左列：覆盖率仪表盘 + 等级分布 + 12月趋势 -->
            <section class="nepv-col">
                <CoverageGauges :province="provinceCoverage" :city="cityCoverage" />
                <AqiPie :data="distribute" />
                <AqiTrend :data="trend" />
            </section>

            <!-- 中间：中国地图 + 实时统计数字卡 -->
            <section class="nepv-col">
                <ChinaMap :data="provinceItems" />
                <StatCards :total="aqiCount" :good="goodCount" />
            </section>

            <!-- 右列：三项污染物超标累计柱状图 -->
            <section class="nepv-col">
                <ProvinceBars title="悬浮颗粒物（PM2.5）浓度超标累计" field="spmCount" color="#3ba7ff" :data="provinceItems" />
                <ProvinceBars title="二氧化硫（SO2）浓度超标累计" field="so2Count" color="#f5c542" :data="provinceItems" />
                <ProvinceBars title="一氧化碳（CO）浓度超标累计" field="coCount" color="#ff6b6b" :data="provinceItems" />
            </section>
        </div>
    </div>
</template>

<script setup>
    import {ref, onMounted, onBeforeUnmount} from 'vue'
    import http from './http.js'
    import CoverageGauges from './components/CoverageGauges.vue'
    import ChinaMap from './components/ChinaMap.vue'
    import AqiPie from './components/AqiPie.vue'
    import AqiTrend from './components/AqiTrend.vue'
    import StatCards from './components/StatCards.vue'
    import ProvinceBars from './components/ProvinceBars.vue'

    let provinceCoverage = ref('0%')
    let cityCoverage = ref('0%')
    let distribute = ref([])
    let trend = ref([])
    let provinceItems = ref([])
    let aqiCount = ref(0)
    let goodCount = ref(0)
    let now = ref('')
    let clockTimer = null
    let refreshTimer = null

    var pad = function(n){ return n < 10 ? '0' + n : '' + n }
    var tick = function(){
        let d = new Date()
        now.value = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
            pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
    }

    //拉取大屏所需的 7 个统计接口（均免登录）
    var loadAll = function(){
        http.get('/statistics/getProvinceCoverage').then(res => {
            if(res.data != null) provinceCoverage.value = res.data
        })
        http.get('/statistics/getCityCoverage').then(res => {
            if(res.data != null) cityCoverage.value = res.data
        })
        http.get('/statistics/listAqiDistributeTotalStatis').then(res => {
            distribute.value = res.data || []
        })
        http.get('/statistics/listAqiTrendTotalStatis').then(res => {
            trend.value = res.data || []
        })
        http.get('/statistics/listProvinceItemTotalStatis').then(res => {
            provinceItems.value = res.data || []
        })
        http.get('/statistics/getAqiCount').then(res => {
            aqiCount.value = Number(res.data) || 0
        })
        http.get('/statistics/getAqiGoodCount').then(res => {
            goodCount.value = Number(res.data) || 0
        })
    }

    onMounted(() => {
        tick()
        clockTimer = setInterval(tick, 1000)
        loadAll()
        refreshTimer = setInterval(loadAll, 60000)   //每分钟自动刷新一次
    })

    onBeforeUnmount(() => {
        if(clockTimer) clearInterval(clockTimer)
        if(refreshTimer) clearInterval(refreshTimer)
    })
</script>

<style>
    /* ================================================================
       决策者大屏（内嵌在管理端页面里）
       全部选择器都以 .nepv-screen 作前缀，避免污染管理端的全局样式
       ================================================================ */
    .nepv-screen{
        position:relative; width:100%; height:100%; display:flex; flex-direction:column;
        padding:0 18px 16px; overflow:hidden; color:#dcefff;
        font-family:"Microsoft YaHei", sans-serif;
        background:
            radial-gradient(1200px 620px at 50% -10%, rgba(28,92,168,.45), transparent 60%),
            radial-gradient(800px 400px at 10% 110%, rgba(14,120,140,.25), transparent 60%),
            linear-gradient(180deg, #061a36 0%, #04122a 55%, #020b1c 100%);
    }

    /* 顶部标题栏 */
    .nepv-head{
        position:relative; height:74px; flex:0 0 auto;
        display:flex; align-items:center; justify-content:center;
    }
    .nepv-head h1{
        margin:0; font-size:29px; font-weight:700; letter-spacing:5px;
        background:linear-gradient(180deg, #ffffff 32%, #7fc8ff 100%);
        -webkit-background-clip:text; background-clip:text; color:transparent;
        text-shadow:0 0 26px rgba(64,158,255,.35);
    }
    .nepv-time{ position:absolute; right:4px; top:30px; font-size:13px; color:#7fb0dd; letter-spacing:1px; }
    .nepv-deco{ position:absolute; top:48px; height:2px; width:28%; }
    .nepv-deco.left{ left:16px; background:linear-gradient(90deg, transparent, #2f8fe0); }
    .nepv-deco.right{ right:16px; background:linear-gradient(270deg, transparent, #2f8fe0); }

    /* 三列布局：左 1 : 中 1.55 : 右 1 */
    .nepv-body{ flex:1; display:grid; grid-template-columns:1fr 1.55fr 1fr; gap:14px; min-height:0; }
    .nepv-col{ display:flex; flex-direction:column; gap:14px; min-height:0; }
    .nepv-col > .card{ flex:1; }

    /* 通用卡片（供子组件复用，原大屏的样式原样搬过来） */
    .nepv-screen .card{
        position:relative; display:flex; flex-direction:column; justify-content:center; min-height:0;
        border-radius:10px; padding:12px 14px;
        background:linear-gradient(180deg, rgba(16,52,96,.55), rgba(8,28,56,.55));
        border:1px solid rgba(64,158,255,.28);
        box-shadow:inset 0 0 22px rgba(31,110,196,.18);
    }
    .nepv-screen .card::before, .nepv-screen .card::after{
        content:""; position:absolute; width:10px; height:10px;
        border-color:#3ba7ff; border-style:solid;
    }
    .nepv-screen .card::before{ left:-1px; top:-1px; border-width:2px 0 0 2px; border-radius:10px 0 0 0; }
    .nepv-screen .card::after{ right:-1px; bottom:-1px; border-width:0 2px 2px 0; border-radius:0 0 10px 0; }
    .nepv-screen .card-title{
        position:relative; flex:0 0 auto; padding-left:10px; margin-bottom:6px;
        font-size:14px; font-weight:600; color:#a8d6ff; letter-spacing:1px;
    }
    .nepv-screen .card-title::before{
        content:""; position:absolute; left:0; top:2px; width:3px; height:14px;
        border-radius:2px; background:linear-gradient(#3ba7ff,#0d6efd);
    }

    @media (max-width:1400px){
        .nepv-head h1{ font-size:23px; letter-spacing:2px; }
    }
</style>
