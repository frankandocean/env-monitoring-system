<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-title">AQI 指数趋势统计</div>
            <button class="btn-sm btn-ghost" @click="loadData">刷新</button>
        </div>
        <p class="panel-sub" style="margin-bottom:16px">
            按月份汇总已确认数据条数，展示监控数据量的变化趋势。
        </p>

        <div v-if="loading" class="loading">加载中</div>
        <div v-else-if="ary.length === 0" class="empty">暂无统计数据</div>
        <template v-else>
            <div ref="chartEl" class="chart-box"></div>

            <table class="data-table" style="margin-top:22px">
                <thead>
                    <tr><th>月份</th><th>确认数据条数</th><th>环比</th></tr>
                </thead>
                <tbody>
                    <tr v-for="(r, i) in ary" :key="r.month">
                        <td>{{ r.month }}</td>
                        <td>{{ r.total }}</td>
                        <td>
                            <span v-if="i === 0" class="badge badge-gray">—</span>
                            <span v-else class="badge" :class="diff(i) >= 0 ? 'badge-red' : 'badge-green'">
                                {{ diff(i) >= 0 ? '↑' : '↓' }} {{ Math.abs(diff(i)) }}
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

    var diff = function(i){
        return (ary.value[i].total || 0) - (ary.value[i-1].total || 0)
    }

    var renderChart = function(){
        if(!chartEl.value) return
        if(!chart) chart = echarts.init(chartEl.value)
        let months = ary.value.map(x => x.month)
        let totals = ary.value.map(x => x.total)
        chart.setOption({
            tooltip: { trigger: 'axis' },
            grid: { left: 54, right: 30, top: 40, bottom: 46 },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: months,
                axisLabel: { color: '#5a6474' },
                axisLine: { lineStyle: { color: '#d5dde8' } }
            },
            yAxis: {
                type: 'value',
                name: '条数',
                nameTextStyle: { color: '#8b95a7' },
                axisLabel: { color: '#5a6474' },
                splitLine: { lineStyle: { color: '#eef2f8' } }
            },
            series: [{
                name: '确认数据条数',
                type: 'line',
                smooth: true,
                symbolSize: 8,
                data: totals,
                itemStyle: { color: '#1e3a8a' },
                lineStyle: { width: 3, color: '#2563eb' },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(37,99,235,.32)' },
                        { offset: 1, color: 'rgba(37,99,235,.02)' }
                    ])
                }
            }]
        })
    }

    var loadData = function(){
        loading.value = true
        axios.get('/statistics/listAqiTrendTotalStatis').then(res => {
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
