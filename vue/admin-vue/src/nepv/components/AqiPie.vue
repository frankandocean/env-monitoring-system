<template>
    <div class="card">
        <div class="card-title">空气质量指数级别分布</div>
        <div ref="el" class="pie-chart"></div>
    </div>
</template>
<script setup>
    import {ref, onMounted, onBeforeUnmount, watch} from 'vue'
    import * as echarts from 'echarts'

    const props = defineProps({
        //[{aqiId, aqiExplain, chineseExplain, color, total}]
        data: {type: Array, default: () => []}
    })

    let el = ref(null)
    let chart = null

    var render = function(){
        if(!chart) return
        let rows = props.data || []
        chart.setOption({
            tooltip: {
                trigger: 'item',
                backgroundColor: 'rgba(6,26,54,0.92)',
                borderColor: 'rgba(64,158,255,0.5)',
                textStyle: {color: '#dcefff', fontSize: 12},
                formatter: '{b}：{c} 条（{d}%）'
            },
            legend: {
                orient: 'vertical',
                right: 4,
                top: 'center',
                itemWidth: 10,
                itemHeight: 10,
                itemGap: 8,
                textStyle: {color: '#a8c6e8', fontSize: 12}
            },
            series: [{
                type: 'pie',
                radius: ['44%', '72%'],
                center: ['36%', '52%'],
                avoidLabelOverlap: true,
                itemStyle: {borderColor: 'rgba(4,18,38,0.9)', borderWidth: 2},
                label: {show: false},
                labelLine: {show: false},
                data: rows.map(r => ({
                    name: r.aqiExplain,
                    value: Number(r.total) || 0,
                    itemStyle: {color: r.color || '#2f6fb0'}
                }))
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
    .pie-chart{ width:100%; height:180px; }
</style>
