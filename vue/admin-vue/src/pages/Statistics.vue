<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-title">确认AQI数据列表</div>
            <button class="btn-sm btn-ghost" @click="loadData">刷新</button>
        </div>

        <div class="toolbar">
            <div class="form-row" style="flex:1; max-width:420px">
                <label>关键字模糊查询</label>
                <input v-model="keyword" placeholder="按确认地址 / 反馈人电话 / 污染描述搜索" @keyup.enter="doSearch" />
            </div>
            <button @click="doSearch">查询</button>
            <button class="btn-ghost" @click="resetSearch">重置</button>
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
                        <th>综合等级</th><th>确认时间</th><th>网格员</th><th>操作</th>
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
                        <td>{{ gmName(aa.gmId) }}</td>
                        <td>
                            <button class="btn-sm btn-ghost" @click="openDetail(aa.id)">详情</button>
                            <button class="btn-sm btn-danger" @click="delData(aa.id)">删除</button>
                        </td>
                    </tr>
                </tbody>
            </table>
            <div class="pager">
                <button class="btn-sm btn-ghost" @click="changePage(pageNow-1)" :disabled="pageNow<=1">上一页</button>
                <span class="pager-info">第 {{ pageNow }} / {{ pageTotal }} 页 · 共 {{ rowCount }} 条</span>
                <button class="btn-sm btn-ghost" @click="changePage(pageNow+1)" :disabled="pageNow>=pageTotal">下一页</button>
            </div>
        </template>

        <!-- 详情弹窗：调 getStatisticsById -->
        <div class="mask" v-if="detailShow" @click.self="detailShow = false">
            <div class="dialog">
                <div class="dialog-head">
                    <span>确认AQI数据详情 #{{ detail.id }}</span>
                    <i class="close" @click="detailShow = false">×</i>
                </div>
                <div class="dialog-body">
                    <div class="kv-grid">
                        <div class="kv"><label>反馈人电话</label><span>{{ detail.fdId }}</span></div>
                        <div class="kv"><label>城市</label><span>{{ cityName(detail.cityId) }}</span></div>
                        <div class="kv"><label>SO₂ 数值 / 等级</label>
                            <span class="level"><i class="level-dot" :style="{background: levelColor(detail.so2Level)}"></i>{{ detail.so2Value }} · {{ levelName(detail.so2Level) }}</span>
                        </div>
                        <div class="kv"><label>CO 数值 / 等级</label>
                            <span class="level"><i class="level-dot" :style="{background: levelColor(detail.coLevel)}"></i>{{ detail.coValue }} · {{ levelName(detail.coLevel) }}</span>
                        </div>
                        <div class="kv"><label>SPM 数值 / 等级</label>
                            <span class="level"><i class="level-dot" :style="{background: levelColor(detail.spmLevel)}"></i>{{ detail.spmValue }} · {{ levelName(detail.spmLevel) }}</span>
                        </div>
                        <div class="kv"><label>综合 AQI 等级</label>
                            <span class="level"><i class="level-dot" :style="{background: levelColor(detail.aqiId)}"></i>{{ levelName(detail.aqiId) }}</span>
                        </div>
                        <div class="kv"><label>确认时间</label><span>{{ detail.confirmDate }}</span></div>
                        <div class="kv"><label>确认网格员</label><span>{{ gmName(detail.gmId) }}</span></div>
                    </div>
                    <div class="kv full"><label>确认地址</label><span>{{ detail.address }}</span></div>
                </div>
                <div class="dialog-foot">
                    <button class="btn-ghost" @click="detailShow = false">关闭</button>
                </div>
            </div>
        </div>
    </div>
</template>
<script setup>
    import {ref, onMounted} from 'vue'
    import axios from '../axios/index.js'
    let ary = ref([])
    let citys = ref([])
    let aqiList = ref([])
    let members = ref([])
    let pageNow = ref(1)
    let pageTotal = ref(1)
    let rowCount = ref(0)
    let loading = ref(true)
    let keyword = ref('')
    let detailShow = ref(false)
    let detail = ref({})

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
    var gmName = function(id){
        let m = members.value.find(x => x.gmId == id)
        return m ? m.gmName : id
    }

    var loadData = function(){
        loading.value = true
        let url = '/admin/statistics/page?page=' + pageNow.value + '&size=8'
        if(keyword.value.trim() !== '')
            url += '&keyword=' + encodeURIComponent(keyword.value.trim())
        axios.get(url).then(res => {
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

    var doSearch = function(){
        pageNow.value = 1
        loadData()
    }
    var resetSearch = function(){
        keyword.value = ''
        pageNow.value = 1
        loadData()
    }

    //详情：调 getStatisticsById
    var openDetail = function(id){
        axios.get('/statistics/getStatisticsById?id=' + id).then(res => {
            if(res.code == 2000){
                detail.value = res.data || {}
                detailShow.value = true
            }
        })
    }

    var delData = function(id){
        if(confirm("确定要删除这条监测数据吗？") == false)
            return;
        axios.post('/admin/statistics/del', { id: id }).then(res => {
            if (res.code == 2000) {
                loadData()
            }
        })
    }

    onMounted(() => {
        loadData()
        axios.get('/common/cities').then(res => { citys.value = res.data })
        axios.get('/common/aqi/list').then(res => { aqiList.value = res.data })
        axios.get('/admin/member/list').then(res => { members.value = res.data })
    })
</script>
<style scoped>
    .col-addr{ max-width:200px; color:#5a6474; }

    .mask{ position:fixed; inset:0; background:rgba(15,28,58,.45); display:flex;
        align-items:center; justify-content:center; z-index:100; padding:24px; }
    .dialog{ width:620px; max-width:100%; max-height:88vh; display:flex; flex-direction:column;
        background:#fff; border-radius:14px; box-shadow:0 24px 60px rgba(2,18,60,.4); }
    .dialog-head{ display:flex; align-items:center; justify-content:space-between;
        padding:16px 22px; border-bottom:1px solid #eef2f8; font-size:16px; font-weight:700; color:#1e3a8a; }
    .dialog-head .close{ font-style:normal; font-size:22px; line-height:1; color:#98a3b4;
        cursor:pointer; padding:0 4px; }
    .dialog-head .close:hover{ color:#c62828; }
    .dialog-body{ padding:20px 22px; overflow:auto; }
    .dialog-foot{ display:flex; justify-content:flex-end; gap:12px;
        padding:14px 22px; border-top:1px solid #eef2f8; }

    .kv-grid{ display:grid; grid-template-columns:repeat(2,1fr); gap:12px 18px; }
    .kv{ display:flex; flex-direction:column; gap:4px; }
    .kv.full{ margin-top:12px; }
    .kv label{ font-size:12.5px; color:#8b95a7; }
    .kv span{ font-size:14px; color:#2f3c50; word-break:break-all; }
    td button{ margin-right:6px; }
    .data-table td:last-child{ white-space:nowrap; }
</style>
