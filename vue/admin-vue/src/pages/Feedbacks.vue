<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-title">公众监督数据列表</div>
            <div class="tabs">
                <button class="tab-btn" :class="{'tab-active': status == 'all'}" @click="setStatus('all')">全部</button>
                <button class="tab-btn" :class="{'tab-active': status == 'unassigned'}" @click="setStatus('unassigned')">未指派</button>
                <button class="tab-btn" :class="{'tab-active': status == 'assigned'}" @click="setStatus('assigned')">已指派待核实</button>
                <button class="tab-btn" :class="{'tab-active': status == 'done'}" @click="setStatus('done')">已核实</button>
            </div>
        </div>

        <!-- 模糊查询 -->
        <div class="toolbar">
            <div class="form-row" style="flex:1; max-width:420px">
                <label>关键字模糊查询</label>
                <input v-model="keyword" placeholder="按举报地址 / 反馈人电话 / 污染描述搜索" @keyup.enter="doSearch" />
            </div>
            <button @click="doSearch">查询</button>
            <button class="btn-ghost" @click="resetSearch">重置</button>
        </div>

        <div v-if="loading" class="loading">加载中</div>
        <div v-else-if="ary.length === 0" class="empty">没有符合条件的举报</div>
        <template v-else>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>编号</th><th>反馈人</th><th>所属省市</th><th>举报地址</th><th>污染描述</th>
                        <th>预估等级</th><th>状态</th><th>网格员</th><th>操作</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="aa in ary" :key="aa.afId">
                        <td>{{ aa.afId }}</td>
                        <td>{{ aa.telId }}</td>
                        <td>{{ provinceName(aa.provinceId) }} · {{ cityName(aa.cityId) }}</td>
                        <td class="col-addr">{{ aa.address }}</td>
                        <td class="col-info">{{ aa.information }}</td>
                        <td>
                            <span class="level">
                                <i class="level-dot" :style="{background: levelColor(aa.estimatedGrade)}"></i>
                                {{ levelName(aa.estimatedGrade) }}
                            </span>
                        </td>
                        <td><span class="badge" :class="stateClass(aa.state)">{{ aa.statusText }}</span></td>
                        <td>{{ aa.gmId && aa.gmId != 0 ? gmName(aa.gmId) : '—' }}</td>
                        <td>
                            <button class="btn-sm btn-ghost" @click="openDetail(aa.afId)">详情</button>
                            <button class="btn-sm" v-if="aa.state == 0" @click="openAssign(aa)">指派</button>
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

        <!-- 详情弹窗：含网格员提交的核实数据 -->
        <div class="mask" v-if="detailShow" @click.self="detailShow = false">
            <div class="dialog">
                <div class="dialog-head">
                    <span>举报详情 #{{ detail.afId }}</span>
                    <i class="close" @click="detailShow = false">×</i>
                </div>
                <div class="dialog-body" v-if="detail.afId">
                    <div class="kv-grid">
                        <div class="kv"><label>反馈人电话</label><span>{{ detail.telId }}</span></div>
                        <div class="kv"><label>所属省市</label><span>{{ provinceName(detail.provinceId) }} · {{ cityName(detail.cityId) }}</span></div>
                        <div class="kv"><label>举报地址</label><span>{{ detail.address }}</span></div>
                        <div class="kv"><label>预估等级</label>
                            <span class="level">
                                <i class="level-dot" :style="{background: levelColor(detail.estimatedGrade)}"></i>
                                {{ levelName(detail.estimatedGrade) }}
                            </span>
                        </div>
                        <div class="kv"><label>当前状态</label><span class="badge" :class="stateClass(detail.state)">{{ detail.statusText }}</span></div>
                        <div class="kv"><label>反馈时间</label><span>{{ detail.afDate }} {{ detail.afTime }}</span></div>
                        <div class="kv"><label>指派网格员</label><span>{{ detail.gmId && detail.gmId != 0 ? gmName(detail.gmId) : '尚未指派' }}</span></div>
                        <div class="kv"><label>指派时间</label><span>{{ detail.assignDate ? (detail.assignDate + ' ' + (detail.assignTime || '')) : '—' }}</span></div>
                    </div>
                    <div class="kv full"><label>污染描述</label><span>{{ detail.information || '—' }}</span></div>

                    <div class="sub-title">核实结果（网格员现场监测）</div>
                    <div v-if="!detail.statistics" class="no-data">该举报尚未完成核实，暂无监测数据。</div>
                    <template v-else>
                        <div class="kv-grid">
                            <div class="kv"><label>SO₂ 数值</label><span>{{ detail.statistics.so2Value }}</span></div>
                            <div class="kv"><label>SO₂ 等级</label>
                                <span class="level"><i class="level-dot" :style="{background: levelColor(detail.statistics.so2Level)}"></i>{{ levelName(detail.statistics.so2Level) }}</span>
                            </div>
                            <div class="kv"><label>CO 数值</label><span>{{ detail.statistics.coValue }}</span></div>
                            <div class="kv"><label>CO 等级</label>
                                <span class="level"><i class="level-dot" :style="{background: levelColor(detail.statistics.coLevel)}"></i>{{ levelName(detail.statistics.coLevel) }}</span>
                            </div>
                            <div class="kv"><label>SPM 数值</label><span>{{ detail.statistics.spmValue }}</span></div>
                            <div class="kv"><label>SPM 等级</label>
                                <span class="level"><i class="level-dot" :style="{background: levelColor(detail.statistics.spmLevel)}"></i>{{ levelName(detail.statistics.spmLevel) }}</span>
                            </div>
                            <div class="kv"><label>综合 AQI 等级</label>
                                <span class="level"><i class="level-dot" :style="{background: levelColor(detail.statistics.aqiId)}"></i>{{ levelName(detail.statistics.aqiId) }}</span>
                            </div>
                            <div class="kv"><label>确认时间</label><span>{{ detail.statistics.confirmDate }}</span></div>
                        </div>
                    </template>
                </div>
                <div class="dialog-foot">
                    <button class="btn-ghost" @click="detailShow = false">关闭</button>
                </div>
            </div>
        </div>

        <!-- 指派弹窗：只列出该举报所属省份、且处于工作状态的网格员 -->
        <div class="mask" v-if="assignShow" @click.self="assignShow = false">
            <div class="dialog" style="width:460px">
                <div class="dialog-head">
                    <span>指派网格员 · 举报 #{{ assignForm.afId }}</span>
                    <i class="close" @click="assignShow = false">×</i>
                </div>
                <div class="dialog-body">
                    <p class="assign-tip">
                        举报区域：<strong>{{ provinceName(assignForm.provinceId) }} · {{ cityName(assignForm.cityId) }}</strong>；
                        仅列出该省且状态为「可工作」的网格员（临时抽调 / 休假人员不出现在列表中）。
                    </p>
                    <div class="form-row">
                        <label>选择网格员</label>
                        <select v-model="assignForm.gmId" style="width:100%; height:40px">
                            <option :value="null" disabled>请选择</option>
                            <option v-for="m in assignCandidates" :key="m.gmId" :value="m.gmId">
                                {{ m.gmName }}（{{ m.gmCode }} · {{ cityName(m.cityId) }}）
                            </option>
                        </select>
                    </div>
                    <div v-if="assignCandidates.length === 0" class="no-data" style="margin-top:0">
                        该省暂无处于工作状态的网格员，可先在「网格员管理」中调整状态或新增人员。
                    </div>
                </div>
                <div class="dialog-foot">
                    <button class="btn-ghost" @click="assignShow = false">取消</button>
                    <button :disabled="!assignForm.gmId" @click="doAssign">确认指派</button>
                </div>
            </div>
        </div>
    </div>
</template>
<script setup>
    import {ref, onMounted} from 'vue'
    import axios from '../axios/index.js'
    let ary = ref([])
    let members = ref([])
    let provinces = ref([])
    let citys = ref([])
    let aqiList = ref([])
    let status = ref('all')
    let keyword = ref('')
    let pageNow = ref(1)
    let pageTotal = ref(1)
    let rowCount = ref(0)
    let loading = ref(true)

    let detailShow = ref(false)
    let detail = ref({})
    let assignShow = ref(false)
    let assignForm = ref({ afId: null, provinceId: 0, cityId: 0, gmId: null })
    let assignCandidates = ref([])

    var provinceName = function(id){
        let p = provinces.value.find(x => x.provinceId == id)
        return p ? p.provinceName : (id || '—')
    }
    var cityName = function(id){
        let c = citys.value.find(x => x.cityId == id)
        return c ? c.cityName : (id || '—')
    }
    var gmName = function(id){
        let m = members.value.find(x => x.gmId == id)
        return m ? m.gmName : id
    }
    var levelName = function(id){
        let a = aqiList.value.find(x => x.aqiId == id)
        return a ? a.aqiExplain : id
    }
    var levelColor = function(id){
        let a = aqiList.value.find(x => x.aqiId == id)
        return a && a.color ? a.color : '#c9d3e0'
    }
    var stateClass = function(s){
        if(s == 0) return 'badge-red'
        if(s == 1) return 'badge-orange'
        return 'badge-green'
    }

    var loadData = function(){
        loading.value = true
        let url = '/admin/feedback/page?page=' + pageNow.value + '&size=8&status=' + status.value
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

    var setStatus = function(s){
        status.value = s
        pageNow.value = 1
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
    var changePage = function(p){
        if(p < 1 || p > pageTotal.value) return;
        pageNow.value = p
        loadData()
    }

    //详情：取举报信息 + 核实结果
    var openDetail = function(afId){
        axios.get('/admin/feedback/detail?afId=' + afId).then(res => {
            if(res.code == 2000){
                detail.value = res.data.feedback || {}
                detail.value.statistics = res.data.statistics
                detailShow.value = true
            }
        })
    }

    //指派：按举报所属省份拉取可用网格员
    var openAssign = function(aa){
        assignForm.value = { afId: aa.afId, provinceId: aa.provinceId, cityId: aa.cityId, gmId: null }
        assignCandidates.value = []
        assignShow.value = true
        axios.get('/admin/member/byProvince?provinceId=' + aa.provinceId).then(res => {
            assignCandidates.value = res.data || []
        })
    }

    var doAssign = function(){
        axios.post('/admin/feedback/assign', {
            afId: assignForm.value.afId, gmId: assignForm.value.gmId
        }).then(res => {
            if(res.code == 2000){
                assignShow.value = false
                loadData()
            }else{
                alert(res.msg || '指派失败')
            }
        })
    }

    onMounted(() => {
        loadData()
        axios.get('/admin/member/list').then(res => { members.value = res.data })
        axios.get('/common/provinces').then(res => { provinces.value = res.data })
        axios.get('/common/cities').then(res => { citys.value = res.data })
        axios.get('/common/aqi/list').then(res => { aqiList.value = res.data })
    })
</script>
<style scoped>
    .col-addr{ max-width:150px; color:#5a6474; }
    .col-info{ max-width:200px; color:#5a6474; }

    .mask{ position:fixed; inset:0; background:rgba(15,28,58,.45); display:flex;
        align-items:center; justify-content:center; z-index:100; padding:24px; }
    .dialog{ width:640px; max-width:100%; max-height:88vh; display:flex; flex-direction:column;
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
    .kv label, .kv-grid label{ font-size:12.5px; color:#8b95a7; }
    .kv span{ font-size:14px; color:#2f3c50; word-break:break-all; }
    .sub-title{ margin:22px 0 14px; padding-left:10px; font-size:14.5px; font-weight:700;
        color:#1e3a8a; border-left:4px solid #2563eb; }
    .no-data{ color:#94a0b2; font-size:13.5px; padding:10px 0; }
    .assign-tip{ font-size:13.5px; color:#5a6474; background:#f8fbff; border:1px solid #e8effa;
        border-radius:9px; padding:11px 14px; margin-bottom:16px; line-height:1.7; }
    td button{ margin-right:6px; }
</style>
