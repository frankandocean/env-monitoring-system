<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-title">其它数据统计</div>
            <button class="btn-sm btn-ghost" @click="loadData">刷新</button>
        </div>
        <p class="panel-sub" style="margin-bottom:20px">
            全国范围内的确认数据总量与网格覆盖情况汇总。
        </p>

        <div v-if="loading" class="loading">加载中</div>
        <template v-else>
            <div class="stat-cards">
                <div class="stat-card">
                    <div class="stat-num" style="color:#1e3a8a">{{ count }}</div>
                    <div class="stat-label">确认数据总数</div>
                </div>
                <div class="stat-card">
                    <div class="stat-num" style="color:#2e7d32">{{ goodCount }}</div>
                    <div class="stat-label">空气质量良好数</div>
                </div>
                <div class="stat-card">
                    <div class="stat-num" style="color:#c62828">{{ count - goodCount }}</div>
                    <div class="stat-label">空气质量污染数</div>
                </div>
                <div class="stat-card">
                    <div class="stat-num" style="color:#e65100">{{ goodRate }}%</div>
                    <div class="stat-label">空气质量优良率</div>
                </div>
            </div>

            <div class="cover-wrap">
                <div class="cover-item">
                    <div class="cover-head">
                        <span>省网格全国覆盖率</span>
                        <strong>{{ provinceCoverage }}</strong>
                    </div>
                    <div class="bar"><i :style="{width: provinceCoverage, background:'linear-gradient(90deg,#2563eb,#1e3a8a)'}"></i></div>
                    <div class="cover-tip">已建立网格的省级行政区 / 全国 34 个省级行政区</div>
                </div>
                <div class="cover-item">
                    <div class="cover-head">
                        <span>大城市网格覆盖率</span>
                        <strong>{{ cityCoverage }}</strong>
                    </div>
                    <div class="bar"><i :style="{width: cityCoverage, background:'linear-gradient(90deg,#34a853,#2e7d32)'}"></i></div>
                    <div class="cover-tip">已建立网格的大城市 / 全国 106 个城区人口百万以上城市</div>
                </div>
            </div>
        </template>
    </div>
</template>
<script setup>
    import {ref, computed, onMounted} from 'vue'
    import axios from '../axios/index.js'

    let count = ref(0)
    let goodCount = ref(0)
    let provinceCoverage = ref('0%')
    let cityCoverage = ref('0%')
    let loading = ref(true)

    let goodRate = computed(() => count.value > 0 ? Math.round(goodCount.value * 100 / count.value) : 0)

    var loadData = function(){
        loading.value = true
        Promise.all([
            axios.get('/statistics/getAqiCount'),
            axios.get('/statistics/getAqiGoodCount'),
            axios.get('/statistics/getProvinceCoverage'),
            axios.get('/statistics/getCityCoverage')
        ]).then(([a, b, c, d]) => {
            count.value = a.data || 0
            goodCount.value = b.data || 0
            provinceCoverage.value = c.data || '0%'
            cityCoverage.value = d.data || '0%'
            loading.value = false
        }).catch(() => { loading.value = false })
    }

    onMounted(loadData)
</script>
<style scoped>
    .stat-cards{ display:grid; grid-template-columns:repeat(4,1fr); gap:16px; margin-bottom:26px; }
    .stat-card{
        background:linear-gradient(#f6f9ff,#eef4ff); border:1px solid #e2ebfa;
        border-radius:12px; padding:20px 16px; text-align:center;
    }
    .stat-num{ font-size:32px; font-weight:700; line-height:1.2; letter-spacing:1px; }
    .stat-label{ margin-top:7px; font-size:13.5px; color:#7b8798; }

    .cover-wrap{ display:grid; grid-template-columns:repeat(2,1fr); gap:22px; }
    .cover-item{ background:#f8fbff; border:1px solid #e8effa; border-radius:12px; padding:18px 20px; }
    .cover-head{ display:flex; justify-content:space-between; align-items:baseline; margin-bottom:12px; }
    .cover-head span{ font-size:14.5px; color:#31415c; font-weight:600; }
    .cover-head strong{ font-size:24px; color:#1e3a8a; }
    .bar{ height:12px; background:#e6edf8; border-radius:8px; overflow:hidden; }
    .bar i{ display:block; height:100%; border-radius:8px; transition:width .6s ease; }
    .cover-tip{ margin-top:10px; font-size:12.5px; color:#94a0b2; }
</style>
