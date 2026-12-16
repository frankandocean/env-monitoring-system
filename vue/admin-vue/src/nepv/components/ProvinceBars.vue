<template>
    <div class="card bar-card">
        <div class="card-title small">{{ title }}</div>
        <div ref="el" class="bar-chart"></div>
    </div>
</template>
<script setup>
    import {ref, onMounted, onBeforeUnmount, watch} from 'vue'
    import * as echarts from 'echarts'

    const props = defineProps({
        title: {type: String, default: ''},
        //要展示的字段名：spmCount / so2Count / coCount
        field: {type: String, required: true},
        color: {type: String, default: '#3ba7ff'},
        data: {type: Array, default: () => []}
    })

    let el = ref(null)
    let chart = null

    var render = function(){
        if(!chart) return
        //按数值升序，让柱状图从左到右递增，观感更好
        let rows = (props.data || []).slice().sort(
            (a, b) => (Number(a[props.field]) || 0) - (Number(b[props.field]) || 0)
        )
        chart.setOption({
            grid: {left: 6, right: 12, top: 16, bottom: 4, containLabel: true},
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(6,26,54,0.92)',
                borderColor: 'rgba(64,158,255,0.5)',
                textStyle: {color: '#dcefff', fontSize: 12},
                formatter: function(ps){
                    let p = ps[0]
                    let row = rows[p.dataIndex]
                    return (row.provinceName || '') + '<br/>超标条数：' + p.value
                }
            },
            xAxis: {
                type: 'category',
                data: rows.map(r => r.provinceAbbr || r.provinceName),
                axisLine: {lineStyle: {color: 'rgba(120,190,255,0.3)'}},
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
                type: 'bar',
                barWidth: '54%',
                data: rows.map(r => Number(r[props.field]) || 0),
                itemStyle: {
                    borderRadius: [3, 3, 0, 0],
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        {offset: 0, color: props.color},
                        {offset: 1, color: 'rgba(20,60,110,0.3)'}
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

    watch(() => [props.data, props.field], render, {deep: true})
</script>
<style scoped>
    .bar-card{ display:flex; flex-direction:column; min-height:0; }
    .bar-chart{ flex:1; width:100%; min-height:110px; }
    .card-title.small{ font-size:13px; }
</style>
