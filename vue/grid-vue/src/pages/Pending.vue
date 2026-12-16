<!-- @author wst1911 网格员核实模块 -->
<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-title">待核实的举报</div>
            <div class="panel-sub">共 {{ ary.length }} 条待处理</div>
        </div>

        <div v-if="loading" class="loading">加载中</div>
        <div v-else-if="ary.length === 0" class="empty">暂无待核实的举报</div>
        <div v-else class="fb-list">
            <div class="fb-card" v-for="aa in ary" :key="aa.afId">
                <div class="fb-card-top">
                    <span class="fb-no">编号 {{ aa.afId }}</span>
                    <span class="level">
                        <i class="level-dot" :style="{background: levelColor(aa.estimatedGrade)}"></i>
                        {{ levelName(aa.estimatedGrade) }}
                    </span>
                </div>
                <div class="fb-info">{{ aa.information }}</div>
                <div class="fb-meta">
                    <span>城市：{{ cityName(aa.cityId) }}</span>
                    <span>地址：{{ aa.address }}</span>
                    <span>举报时间：{{ aa.afDate }} {{ aa.afTime }}</span>
                </div>
                <div class="fb-actions">
                    <button class="btn-sm" @click="goVerify(aa.afId)">去核实</button>
                </div>
            </div>
        </div>
    </div>
</template>
<script setup>
    import {ref, onMounted} from 'vue'
    import {useRouter} from 'vue-router'
    import axios from '../axios/index.js'
    const router = useRouter();
    let ary = ref([])
    let citys = ref([])
    let aqiList = ref([])
    let loading = ref(true)

    //城市id转名字
    var cityName = function(id){
        let c = citys.value.find(x => x.cityId == id)
        return c ? c.cityName : id
    }
    //等级id转等级名（aqi字典）
    var levelName = function(id){
        let a = aqiList.value.find(x => x.aqiId == id)
        return a ? a.aqiExplain : id
    }
    //等级颜色取字典表的 color 字段
    var levelColor = function(id){
        let a = aqiList.value.find(x => x.aqiId == id)
        return a && a.color ? a.color : '#c9d3e0'
    }

    var loadData = function(){
        loading.value = true
        //当前网格员身份由后端从token解析，前端不再传gmId
        axios.get('/grid/feedback/pending').then(res => {
            ary.value = res.data
            loading.value = false
        }).catch(() => { loading.value = false })
    }

    var goVerify = function(afId){
        router.push({path: '/verify', query: {fid: afId}})
    }

    onMounted(() => {
        loadData()
        axios.get('/common/cities').then(res => { citys.value = res.data })
        axios.get('/common/aqi/list').then(res => { aqiList.value = res.data })
    })
</script>
