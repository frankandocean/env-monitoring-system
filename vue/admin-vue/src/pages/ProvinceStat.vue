<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-title">省分组检查统计</div>
            <button class="btn-sm btn-ghost" @click="loadData">刷新</button>
        </div>
        <p class="panel-sub" style="margin-bottom:16px">
            按省级行政区汇总已确认的 AQI 数据，统计各区域内 SO₂ / CO / 悬浮颗粒物（SPM）的超标条数（等级 ≥ 轻度污染）。
        </p>

        <div v-if="loading" class="loading">加载中</div>
        <div v-else-if="ary.length === 0" class="empty">暂无统计数据</div>
        <template v-else>
            <div ref="chartEl" class="chart-box"></div>

            <table class="data-table" style="margin-top:22px">
                <thead>
                    <tr>
                        <th>省份</th><th>确认数据总数</th>
                        <th>SO₂ 超标</th><th>CO 超标</th><th>SPM 超标</th>
                        <th>超标项次</th><th>三项超标率</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="r in ary" :key="r.provinceId">
                        <td>{{ r.provinceName || r.provinceId }}</td>
                        <td>{{ r.total }}</td>
                        <td>{{ r.so2Count }}</td>
                        <td>{{ r.coCount }}</td>
                        <td>{{ r.spmCount }}</td>
                        <td><strong>{{ overSum(r) }}</strong></td>
                        <td>
                            <span class="badge" :class="overSum(r) > 0 ? 'badge-red' : 'badge-green'">
                                {{ rate(r) }}%
                            </span>
                        </td>
                    </tr>
                </tbody>
            </table>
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

    var overSum = function(r){
        return (r.so2Count || 0) + (r.coCount || 0) + (r.spmCount || 0)
    }
    //三项超标率 = 超标项次 / (数据条数 × 3个指标)，这样不会超过 100%
    var rate = function(r){
        let base = (r.total || 0) * 3
        return base > 0 ? Math.round(overSum(r) * 100 / base) : 0
    }

    var renderChart = function(){
        if(!chartEl.value) return
        if(!chart) chart = echarts.init(chartEl.value)
        let names = ary.value.map(x => x.provinceAbbr || x.provinceName || x.provinceId)
        chart.setOption({
            tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
            legend: { data: ['SO₂ 超标', 'CO 超标', 'SPM 超标'], top: 0, textStyle: { color: '#5a6474' } },
            grid: { left: 50, right: 24, top: 46, bottom: 44 },
            xAxis: {
                type: 'category',
                data: names,
                axisLabel: { color: '#5a6474', interval: 0 },
                axisLine: { lineStyle: { color: '#d5dde8' } }
            },
            yAxis: {
                type: 'value',
                name: '超标条数',
                nameTextStyle: { color: '#8b95a7' },
                axisLabel: { color: '#5a6474' },
                splitLine: { lineStyle: { color: '#eef2f8' } }
            },
            series: [
                { name: 'SO₂ 超标', type: 'bar', stack: 'over', barWidth: 26, itemStyle: { color: '#4f8ef7' }, data: ary.value.map(x => x.so2Count) },
                { name: 'CO 超标', type: 'bar', stack: 'over', itemStyle: { color: '#f5b942' }, data: ary.value.map(x => x.coCount) },
                { name: 'SPM 超标', type: 'bar', stack: 'over', itemStyle: { color: '#ef5350' }, data: ary.value.map(x => x.spmCount) }
            ]
        })
    }

    var loadData = function(){
        loading.value = true
        axios.get('/statistics/listProvinceItemTotalStatis').then(res => {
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
    .chart-box{ width:100%; height:340px; }
</style>
