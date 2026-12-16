<template>
    <div class="card">
        <div class="card-title">全国网格覆盖率</div>
        <div class="gauges">
            <div class="gauge-item">
                <div ref="provinceEl" class="gauge-chart"></div>
                <div class="gauge-label">省会城市网格覆盖率</div>
            </div>
            <div class="gauge-item">
                <div ref="cityEl" class="gauge-chart"></div>
                <div class="gauge-label">大城市网格覆盖率</div>
            </div>
        </div>
    </div>
</template>
<script setup>
    import {ref, onMounted, onBeforeUnmount, watch} from 'vue'
    import * as echarts from 'echarts'

    const props = defineProps({
        province: {type: String, default: '0%'},
        city: {type: String, default: '0%'}
    })

    let provinceEl = ref(null)
    let cityEl = ref(null)
    let provinceChart = null
    let cityChart = null

    //把接口返回的 "47%" 转成数字 47
    var toNum = function(s){
        let n = parseFloat(String(s).replace('%', ''))
        return isNaN(n) ? 0 : n
    }

    var makeOption = function(value, color){
        return {
            series: [{
                type: 'gauge',
                startAngle: 210,
                endAngle: -30,
                min: 0,
                max: 100,
                radius: '94%',
                center: ['50%', '62%'],
                progress: {show: true, width: 9, itemStyle: {color: color}},
                axisLine: {lineStyle: {width: 9, color: [[1, 'rgba(255,255,255,0.12)']]}},
                pointer: {width: 4, length: '56%', itemStyle: {color: color}},
                axisTick: {show: false},
                splitLine: {show: false},
                axisLabel: {show: false},
                anchor: {show: true, size: 9, itemStyle: {color: color}},
                detail: {
                    valueAnimation: true,
                    offsetCenter: [0, '34%'],
                    fontSize: 21,
                    fontWeight: 'bold',
                    color: color,
                    formatter: '{value}'
                },
                data: [{value: value}]
            }]
        }
    }

    var render = function(){
        if(provinceChart) provinceChart.setOption(makeOption(toNum(props.province), '#37e2a0'))
        if(cityChart) cityChart.setOption(makeOption(toNum(props.city), '#ff5f6d'))
    }

    var resize = function(){
        if(provinceChart) provinceChart.resize()
        if(cityChart) cityChart.resize()
    }

    onMounted(() => {
        provinceChart = echarts.init(provinceEl.value)
        cityChart = echarts.init(cityEl.value)
        render()
        window.addEventListener('resize', resize)
    })

    onBeforeUnmount(() => {
        window.removeEventListener('resize', resize)
        if(provinceChart) provinceChart.dispose()
        if(cityChart) cityChart.dispose()
    })

    watch(() => [props.province, props.city], render)
</script>
<style scoped>
    .gauges{ display:flex; }
    .gauge-item{ flex:1; text-align:center; }
    .gauge-chart{ width:100%; height:112px; }
    .gauge-label{ font-size:12px; color:#8fb4d9; margin-top:2px; }
</style>
