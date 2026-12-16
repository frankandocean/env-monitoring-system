<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-title">AQI 指数分布统计</div>
            <button class="btn-sm btn-ghost" @click="loadData">刷新</button>
        </div>
        <p class="panel-sub" style="margin-bottom:16px">
            按空气质量等级汇总已确认数据条数，用于观察各污染等级的构成比例。
        </p>

        <div v-if="loading" class="loading">加载中</div>
        <div v-else-if="ary.length === 0" class="empty">暂无统计数据</div>
        <template v-else>
            <div class="dist-wrap">
                <div ref="chartEl" class="chart-box"></div>
                <table class="data-table" style="flex:1">
                    <thead>
                        <tr><th>等级</th><th>说明</th><th>条数</th><th>占比</th></tr>
                    </thead>
                    <tbody>
                        <tr v-for="r in ary" :key="r.aqiId">
                            <td>
                                <span class="level">
                                    <i class="level-dot" :style="{background: r.color || '#c9d3e0'}"></i>
                                    {{ r.chineseExplain || r.aqiExplain }}
                                </span>
                            </td>
                            <td style="color:#5a6474">{{ r.aqiExplain }}</td>
                            <td>{{ r.total }}</td>
                            <td>
                                <span class="badge badge-blue">{{ percent(r.total) }}%</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </template>
    </div>
</template>
<script setup>
    import {ref, onMounted, onBeforeUnmount, nextTick} from 'vue'
    import * as echarts from 'echarts'
    import axios from '../axios/index.js'

    let ary = ref([])
    let loading = ref(true)
    let chartEl = ref(null)
    let chart = null

    var totalSum = function(){
        return ary.value.reduce((s, x) => s + (x.total || 0), 0)
    }
    var percent = function(n){
        let t = totalSum()
        return t > 0 ? Math.round(n * 100 / t) : 0
    }

    var renderChart = function(){
        if(!chartEl.value) return
        if(!chart) chart = echarts.init(chartEl.value)
        chart.setOption({
            tooltip: { trigger: 'item', formatter: '{b}：{c} 条（{d}%）' },
            legend: { bottom: 0, textStyle: { color: '#5a6474' } },
            series: [{
                type: 'pie',
                radius: ['44%', '68%'],
                center: ['50%', '44%'],
                avoidLabelOverlap: true,
                itemStyle: { borderColor: '#fff', borderWidth: 2 },
                label: { color: '#3a4759', formatter: '{b}\n{c} 条' },
                data: ary.value.map(x => ({
                    name: x.chineseExplain || x.aqiExplain || ('等级' + x.aqiId),
                    value: x.total,
                    itemStyle: { color: x.color || '#c9d3e0' }
                }))
            }]
        })
    }

    var loadData = function(){
        loading.value = true
        axios.get('/statistics/listAqiDistributeTotalStatis').then(res => {
            ary.value = res.data || []
            loading.value = false
            nextTick(renderChart)
        }).catch(() => { loading.value = false })
    }

    var onResize = function(){ chart && chart.resize() }

    onMounted(() => {
        loadData()
        window.addEventListener('resize', onResize)
    })
    onBeforeUnmount(() => {
        window.removeEventListener('resize', onResize)
        chart && chart.dispose()
    })
</script>
<style scoped>
    .dist-wrap{ display:flex; gap:30px; align-items:center; flex-wrap:wrap; }
    .chart-box{ width:420px; height:330px; flex:0 0 auto; }
</style>
