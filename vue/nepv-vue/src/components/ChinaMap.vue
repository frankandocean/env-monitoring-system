<template>
    <div class="card map-card">
        <div class="card-title">全国空气质量超标分布</div>
        <div ref="mapEl" class="map-chart"></div>
    </div>
</template>
<script setup>
    import {ref, onMounted, onBeforeUnmount, watch} from 'vue'
    import * as echarts from 'echarts'
    import chinaJson from '../assets/china.json'

    const props = defineProps({
        //[{provinceId, provinceName, provinceAbbr, total, so2Count, coCount, spmCount}]
        data: {type: Array, default: () => []}
    })

    let mapEl = ref(null)
    let chart = null

    //GeoJSON 里的省名（如"内蒙古自治区"）与库里的简称（"内蒙古"）需要归一化后匹配
    var norm = function(name){
        return String(name || '')
            .replace(/(省|市|自治区|特别行政区|回族|维吾尔|壮族|自治)/g, '')
            .trim()
    }

    var render = function(){
        if(!chart) return
        let rows = props.data || []
        let maxTotal = rows.reduce((m, r) => Math.max(m, Number(r.total) || 0), 0) || 1

        let byName = {}
        rows.forEach(r => { byName[norm(r.provinceName)] = r })

        let mapData = (chinaJson.features || []).map(f => {
            let full = f.properties.name
            let r = byName[norm(full)]
            return {name: full, value: r ? Number(r.total) : 0}
        })

        chart.setOption({
            tooltip: {
                trigger: 'item',
                backgroundColor: 'rgba(6,26,54,0.92)',
                borderColor: 'rgba(64,158,255,0.5)',
                textStyle: {color: '#dcefff', fontSize: 12},
                formatter: function(p){
                    let r = byName[norm(p.name)]
                    if(!r) return p.name + '<br/>暂无监测数据'
                    return p.name + '<br/>监测条数：' + r.total +
                        '<br/>SO₂ 超标：' + r.so2Count +
                        '<br/>CO 超标：' + r.coCount +
                        '<br/>SPM 超标：' + r.spmCount
                }
            },
            visualMap: {
                min: 0,
                max: maxTotal,
                left: 12,
                bottom: 12,
                text: ['高', '低'],
                calculable: true,
                inRange: {color: ['#0b3a6f', '#127a6e', '#8ec63f', '#f5c542', '#ff7e00', '#ff3b3b']},
                textStyle: {color: '#a8c6e8', fontSize: 11}
            },
            series: [{
                type: 'map',
                map: 'china',
                roam: false,
                zoom: 1.18,
                label: {show: false},
                itemStyle: {
                    areaColor: '#0d2b52',
                    borderColor: 'rgba(120,190,255,0.55)',
                    borderWidth: 0.6
                },
                emphasis: {
                    label: {show: true, color: '#fff', fontSize: 11},
                    itemStyle: {areaColor: '#ffd166', borderColor: '#fff'}
                },
                data: mapData
            }]
        })
    }

    onMounted(() => {
        echarts.registerMap('china', chinaJson)
        chart = echarts.init(mapEl.value)
        render()
        window.addEventListener('resize', () => chart && chart.resize())
    })

    onBeforeUnmount(() => {
        if(chart) chart.dispose()
    })

    watch(() => props.data, render, {deep: true})
</script>
<style scoped>
    .map-card{ flex:1; display:flex; flex-direction:column; min-height:0; }
    .map-chart{ flex:1; width:100%; min-height:0; }
</style>
