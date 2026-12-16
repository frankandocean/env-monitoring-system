<template>
    <div class="card">
        <div class="card-title">12 个月内空气质量超标趋势</div>
        <div ref="el" class="trend-chart"></div>
    </div>
</template>
<script setup>
    import {ref, onMounted, onBeforeUnmount, watch} from 'vue'
    import * as echarts from 'echarts'

    const props = defineProps({
        //[{month:'2022-01', total:2}]
        data: {type: Array, default: () => []}
    })

    let el = ref(null)
    let chart = null

    var render = function(){
        if(!chart) return
        let rows = props.data || []
        chart.setOption({
            grid: {left: 34, right: 18, top: 22, bottom: 24},
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(6,26,54,0.92)',
                borderColor: 'rgba(64,158,255,0.5)',
                textStyle: {color: '#dcefff', fontSize: 12},
                formatter: function(ps){
                    let p = ps[0]
                    return rows[p.dataIndex].month + '：' + p.value + ' 条'
                }
            },
            xAxis: {
                type: 'category',
                boundaryGap: false,
                data: rows.map(r => String(r.month).slice(5)),
                axisLine: {lineStyle: {color: 'rgba(120,190,255,0.35)'}},
                axisTick: {show: false},
                axisLabel: {color: '#8fb4d9', fontSize: 11}
            },
            yAxis: {
                type: 'value',
                axisLine: {show: false},
                axisTick: {show: false},
                axisLabel: {color: '#8fb4d9', fontSize: 11},
                splitLine: {lineStyle: {color: 'rgba(120,190,255,0.12)'}}
            },
            series: [{
                type: 'line',
                smooth: true,
                symbol: 'circle',
                symbolSize: 6,
                data: rows.map(r => Number(r.total) || 0),
                itemStyle: {color: '#37b6ff'},
                lineStyle: {width: 2.5, color: '#37b6ff'},
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        {offset: 0, color: 'rgba(55,182,255,0.45)'},
                        {offset: 1, color: 'rgba(55,182,255,0.02)'}
                    ])
                }
            }]
        })
    }

    onMounted(() => {
        chart = echarts.init(el.value)
        render()
        window.addEventListener('resize', () => chart && chart.resize())
    })

    onBeforeUnmount(() => {
        if(chart) chart.dispose()
    })

    watch(() => props.data, render, {deep: true})
</script>
<style scoped>
    .trend-chart{ width:100%; height:150px; }
</style>
