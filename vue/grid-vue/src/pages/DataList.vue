<!-- @author wst1911 网格员核实模块 -->
<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-title">监测数据查询</div>
            <button class="btn-sm btn-ghost" @click="loadData">刷新</button>
        </div>

        <div v-if="loading" class="loading">加载中</div>
        <div v-else-if="ary.length === 0" class="empty">暂无监测数据</div>
        <template v-else>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>编号</th><th>城市</th><th>地址</th>
                        <th>SO₂</th><th>等级</th>
                        <th>CO</th><th>等级</th>
                        <th>SPM</th><th>等级</th>
                        <th>综合等级</th><th>确认时间</th><th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="aa in ary" :key="aa.id">
                        <td>{{ aa.id }}</td>
                        <td>{{ cityName(aa.cityId) }}</td>
                        <td class="col-addr">{{ aa.address }}</td>
                        <td>{{ aa.so2Value }}</td>
                        <td>
                            <span class="level"><i class="level-dot" :style="{background: levelColor(aa.so2Level)}"></i>{{ levelName(aa.so2Level) }}</span>
                        </td>
                        <td>{{ aa.coValue }}</td>
                        <td>
                            <span class="level"><i class="level-dot" :style="{background: levelColor(aa.coLevel)}"></i>{{ levelName(aa.coLevel) }}</span>
                        </td>
                        <td>{{ aa.spmValue }}</td>
                        <td>
                            <span class="level"><i class="level-dot" :style="{background: levelColor(aa.spmLevel)}"></i>{{ levelName(aa.spmLevel) }}</span>
                        </td>
                        <td>
                            <span class="level"><i class="level-dot" :style="{background: levelColor(aa.aqiId)}"></i>{{ levelName(aa.aqiId) }}</span>
                        </td>
                        <td>{{ aa.confirmDate }}</td>
                        <td><button class="btn-sm btn-danger" @click="delData(aa.id)">删除</button></td>
                    </tr>
                </tbody>
            </table>
            <div class="pager">
                <button class="btn-sm btn-ghost" @click="changePage(pageNow-1)" :disabled="pageNow<=1">上一页</button>
                <span class="pager-info">第 {{ pageNow }} / {{ pageTotal }} 页 · 共 {{ rowCount }} 条</span>
                <button class="btn-sm btn-ghost" @click="changePage(pageNow+1)" :disabled="pageNow>=pageTotal">下一页</button>
            </div>
        </template>
    </div>
</template>
<script setup>
    import {ref, onMounted} from 'vue'
    import axios from '../axios/index.js'
    let ary = ref([])
    let citys = ref([])
    let aqiList = ref([])
    let pageNow = ref(1)
    let pageTotal = ref(1)
    let rowCount = ref(0)
    let loading = ref(true)

    var cityName = function(id){
        let c = citys.value.find(x => x.cityId == id)
        return c ? c.cityName : id
    }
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
        axios.get('/grid/statistics/page?page=' + pageNow.value + '&size=8').then(res => {
            ary.value = res.data.records
            pageTotal.value = res.data.pages
            rowCount.value = res.data.total
            loading.value = false
            if(pageNow.value > pageTotal.value && pageTotal.value >= 1){
                pageNow.value = pageTotal.value
                loadData()
            }
        }).catch(() => { loading.value = false })
    }

    var changePage = function(p){
        if(p < 1 || p > pageTotal.value) return;
        pageNow.value = p
        loadData()
    }

    var delData = function(id){
        if(confirm("确定要删除这条监测数据吗？") == false)
            return;
        //网格员身份由后端从token解析，前端不再传gmId
        axios.post('/grid/statistics/del', { id: id }).then(res => {
            if (res.code == 2000) {
                loadData()
            }
        })
    }

    onMounted(() => {
        loadData()
        axios.get('/common/cities').then(res => { citys.value = res.data })
        axios.get('/common/aqi/list').then(res => { aqiList.value = res.data })
    })
</script>
<style scoped>
    .col-addr{ max-width:220px; color:#5a6474; }
</style>
