<!-- @author Qzq6666 公众监督模块 -->
<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-title">我的举报</div>
            <button class="btn-sm btn-ghost" @click="loadData">刷新</button>
        </div>

        <div v-if="loading" class="loading">加载中</div>
        <div v-else-if="ary.length === 0" class="empty">还没有举报记录，去提交第一条吧</div>
        <table v-else class="data-table">
            <thead>
                <tr>
                    <th>编号</th><th>城市</th><th>详细地址</th><th>污染描述</th>
                    <th>预估等级</th><th>状态</th><th>操作</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="aa in ary" :key="aa.afId">
                    <td>{{ aa.afId }}</td>
                    <td>{{ cityName(aa.cityId) }}</td>
                    <td>{{ aa.address }}</td>
                    <td class="col-info">{{ aa.information }}</td>
                    <td>
                        <span class="level">
                            <i class="level-dot" :style="{background: levelColor(aa.estimatedGrade)}"></i>
                            {{ gradeName(aa.estimatedGrade) }}
                        </span>
                    </td>
                    <td><span class="badge" :class="stateClass(aa.state)">{{ stateName(aa.state) }}</span></td>
                    <td>
                        <button class="btn-sm btn-ghost" @click="openDetail(aa.afId)">详情</button>
                        <button class="btn-sm btn-danger" @click="delFeedback(aa.afId)">删除</button>
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- 详情弹窗：已核实的举报在这里能看到网格员提交的监测结果 -->
        <div class="mask" v-if="detailShow" @click.self="detailShow = false">
            <div class="dialog">
                <div class="dialog-head">
                    <span>举报处理详情 #{{ detail.afId }}</span>
                    <i class="close" @click="detailShow = false">×</i>
                </div>
                <div class="dialog-body">
                    <div class="kv-grid">
                        <div class="kv"><label>提交时间</label><span>{{ detail.afDate }} {{ detail.afTime }}</span></div>
                        <div class="kv"><label>所属城市</label><span>{{ cityName(detail.cityId) }}</span></div>
                        <div class="kv"><label>预估污染等级</label>
                            <span class="level"><i class="level-dot" :style="{background: levelColor(detail.estimatedGrade)}"></i>{{ gradeName(detail.estimatedGrade) }}</span>
                        </div>
                        <div class="kv"><label>处理状态</label>
                            <span class="badge" :class="stateClass(detail.state)">{{ detail.statusText || stateName(detail.state) }}</span>
                        </div>
                    </div>
                    <div class="kv full"><label>举报地址</label><span>{{ detail.address }}</span></div>
                    <div class="kv full"><label>污染描述</label><span>{{ detail.information || '—' }}</span></div>

                    <div class="sub-title">环境监测核实结果</div>
                    <div v-if="!detail.statistics" class="no-data">
                        {{ detail.state == 2 ? '核实数据同步中，请稍后查看。' : '您的举报正在处理中，网格员完成现场核实后可在此查看监测数据。' }}
                    </div>
                    <template v-else>
                        <div class="kv-grid">
                            <div class="kv"><label>SO₂</label>
                                <span class="level"><i class="level-dot" :style="{background: levelColor(detail.statistics.so2Level)}"></i>{{ detail.statistics.so2Value }} · {{ gradeName(detail.statistics.so2Level) }}</span>
                            </div>
                            <div class="kv"><label>CO</label>
                                <span class="level"><i class="level-dot" :style="{background: levelColor(detail.statistics.coLevel)}"></i>{{ detail.statistics.coValue }} · {{ gradeName(detail.statistics.coLevel) }}</span>
                            </div>
                            <div class="kv"><label>悬浮颗粒物（SPM）</label>
                                <span class="level"><i class="level-dot" :style="{background: levelColor(detail.statistics.spmLevel)}"></i>{{ detail.statistics.spmValue }} · {{ gradeName(detail.statistics.spmLevel) }}</span>
                            </div>
                            <div class="kv"><label>综合 AQI 等级</label>
                                <span class="level"><i class="level-dot" :style="{background: levelColor(detail.statistics.aqiId)}"></i>{{ gradeName(detail.statistics.aqiId) }}</span>
                            </div>
                            <div class="kv"><label>核实时间</label><span>{{ detail.statistics.confirmDate }}</span></div>
                        </div>
                    </template>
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
    let loading = ref(true)
    let detailShow = ref(false)
    let detail = ref({})

    var cityName = function(id){
        let c = citys.value.find(x => x.cityId == id)
        return c ? c.cityName : id
    }
    var gradeName = function(id){
        let a = aqiList.value.find(x => x.aqiId == id)
        return a ? a.aqiExplain : id
    }
    //等级颜色直接取字典表的 color 字段
    var levelColor = function(id){
        let a = aqiList.value.find(x => x.aqiId == id)
        return a && a.color ? a.color : '#c9d3e0'
    }
    var stateName = function(s){
        if(s == 0) return '未指派'
        if(s == 1) return '已指派待核实'
        return '已核实'
    }
    var stateClass = function(s){
        if(s == 0) return 'badge-red'
        if(s == 1) return 'badge-orange'
        return 'badge-green'
    }

    var loadData = function(){
        loading.value = true
        //身份由后端从token解析，前端不再传telId
        axios.get('/sup/feedback/list').then(res => {
            ary.value = res.data
            loading.value = false
        }).catch(() => { loading.value = false })
    }

    //详情：取举报信息 + 核实结果（已核实时 statistics 才有值）
    var openDetail = function(afId){
        axios.get('/sup/feedback/detail?afId=' + afId).then(res => {
            if(res.code == 2000){
                detail.value = res.data.feedback || {}
                detail.value.statistics = res.data.statistics
                detailShow.value = true
            }else{
                alert(res.msg || '无法查看该举报')
            }
        })
    }

    var delFeedback = function(afId){
        if(confirm("确定要删除这条举报吗？") == false)
            return;
        axios.post('/sup/feedback/del', { afId: afId }).then(res => {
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
    .col-info{ max-width:300px; color:#5a6474; }
    td button{ margin-right:6px; }
    .data-table td:last-child{ white-space:nowrap; }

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
    .sub-title{ margin:22px 0 14px; padding-left:10px; font-size:14.5px; font-weight:700;
        color:#1e3a8a; border-left:4px solid #2563eb; }
    .no-data{ color:#94a0b2; font-size:13.5px; line-height:1.7; padding:10px 0; }
</style>
