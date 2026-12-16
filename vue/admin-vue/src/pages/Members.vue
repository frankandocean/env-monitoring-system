<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-title">网格员管理</div>
            <div class="panel-sub">共 {{ ary.length }} 名网格员 · 状态为「可工作」的人员才能被指派核实任务</div>
        </div>

        <!-- 新增表单 -->
        <div class="toolbar">
            <div class="form-row">
                <label>姓名</label>
                <input v-model="form.gmName" placeholder="如 赵云" style="width:120px" />
            </div>
            <div class="form-row">
                <label>登录编码</label>
                <input v-model="form.gmCode" placeholder="如 zhaoyun" style="width:120px" />
            </div>
            <div class="form-row">
                <label>密码</label>
                <input v-model="form.password" placeholder="初始密码" style="width:100px" />
            </div>
            <div class="form-row">
                <label>联系电话</label>
                <input v-model="form.tel" placeholder="手机号" style="width:125px" />
            </div>
            <div class="form-row">
                <label>所属省份</label>
                <select v-model="form.provinceId" style="width:130px" @change="onProvinceChange">
                    <option :value="0" disabled>请选择</option>
                    <option v-for="p in provinces" :key="p.provinceId" :value="p.provinceId">{{ p.provinceName }}</option>
                </select>
            </div>
            <div class="form-row">
                <label>所属城市</label>
                <select v-model="form.cityId" style="width:150px">
                    <option :value="0" disabled>请选择</option>
                    <option v-for="c in addCities" :key="c.cityId" :value="c.cityId">{{ c.cityName }}</option>
                </select>
            </div>
            <button :disabled="adding" @click="addMember">{{ adding ? '添加中…' : '添加网格员' }}</button>
        </div>

        <div v-if="loading" class="loading">加载中</div>
        <div v-else-if="ary.length === 0" class="empty">暂无网格员</div>
        <table v-else class="data-table">
            <thead>
                <tr>
                    <th>编号</th><th>姓名</th><th>登录编码</th><th>联系电话</th>
                    <th>网格区域</th><th>状态</th><th>操作</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="m in ary" :key="m.gmId">
                    <td>{{ m.gmId }}</td>
                    <td>{{ m.gmName }}</td>
                    <td>{{ m.gmCode }}</td>
                    <td>{{ m.tel }}</td>
                    <td>{{ areaName(m.provinceId, m.cityId) }}</td>
                    <td>
                        <span class="level">
                            <i class="level-dot" :style="{background: stateColor(m.state)}"></i>
                            <select :value="m.state" @change="changeState(m, $event)" class="sel-state">
                                <option :value="0">可工作状态</option>
                                <option :value="1">临时抽调</option>
                                <option :value="2">休假</option>
                                <option :value="3">其它</option>
                            </select>
                        </span>
                    </td>
                    <td>
                        <button class="btn-sm btn-ghost" @click="openEdit(m)">编辑</button>
                        <button class="btn-sm btn-danger" @click="delMember(m.gmId)">删除</button>
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- 编辑弹窗 -->
        <div class="mask" v-if="editShow" @click.self="editShow = false">
            <div class="dialog">
                <div class="dialog-head">
                    <span>编辑网格员 · {{ editForm.gmName }}</span>
                    <i class="close" @click="editShow = false">×</i>
                </div>
                <div class="dialog-body">
                    <div class="kv-grid">
                        <div class="kv">
                            <label>姓名</label>
                            <input v-model="editForm.gmName" />
                        </div>
                        <div class="kv">
                            <label>登录编码</label>
                            <input v-model="editForm.gmCode" />
                        </div>
                        <div class="kv">
                            <label>联系电话</label>
                            <input v-model="editForm.tel" />
                        </div>
                        <div class="kv">
                            <label>密码（留空表示不修改）</label>
                            <input v-model="editForm.password" placeholder="不填则保持原密码" />
                        </div>
                        <div class="kv">
                            <label>所属省份</label>
                            <select v-model="editForm.provinceId" @change="onEditProvinceChange">
                                <option v-for="p in provinces" :key="p.provinceId" :value="p.provinceId">{{ p.provinceName }}</option>
                            </select>
                        </div>
                        <div class="kv">
                            <label>所属城市</label>
                            <select v-model="editForm.cityId">
                                <option v-for="c in editCities" :key="c.cityId" :value="c.cityId">{{ c.cityName }}</option>
                            </select>
                        </div>
                        <div class="kv">
                            <label>状态</label>
                            <select v-model="editForm.state">
                                <option :value="0">可工作状态</option>
                                <option :value="1">临时抽调</option>
                                <option :value="2">休假</option>
                                <option :value="3">其它</option>
                            </select>
                        </div>
                        <div class="kv">
                            <label>备注</label>
                            <input v-model="editForm.remarks" placeholder="选填" />
                        </div>
                    </div>
                </div>
                <div class="dialog-foot">
                    <button class="btn-ghost" @click="editShow = false">取消</button>
                    <button @click="saveEdit">保存修改</button>
                </div>
            </div>
        </div>
    </div>
</template>
<script setup>
    import {ref, onMounted} from 'vue'
    import axios from '../axios/index.js'

    let ary = ref([])
    let provinces = ref([])
    let allCities = ref([])
    let addCities = ref([])
    let editCities = ref([])
    let loading = ref(true)
    let adding = ref(false)

    //新增表单
    let form = ref({ gmName: "", gmCode: "", password: "", tel: "", provinceId: 0, cityId: 0 })

    //编辑弹窗
    let editShow = ref(false)
    let editForm = ref({})

    //状态颜色：可工作=绿，抽调=橙，休假=灰，其它=蓝
    var stateColor = function(s){
        if(s == 0) return '#2e7d32'
        if(s == 1) return '#e65100'
        if(s == 2) return '#9aa5b4'
        return '#1565c0'
    }

    //省-市 转文字，未匹配到就显示编号
    var areaName = function(pid, cid){
        let p = provinces.value.find(x => x.provinceId == pid)
        let c = allCities.value.find(x => x.cityId == cid)
        let ps = p ? p.provinceName : pid
        let cs = c ? c.cityName : (cid === 0 ? '未分配' : cid)
        return ps + ' · ' + cs
    }

    var loadData = function(){
        loading.value = true
        axios.get('/admin/member/list').then(res => {
            ary.value = res.data
            loading.value = false
        }).catch(() => { loading.value = false })
    }

    //选省后只显示该省的城市
    var onProvinceChange = function(){
        form.value.cityId = 0
        addCities.value = allCities.value.filter(c => c.provinceId == form.value.provinceId)
    }
    var onEditProvinceChange = function(){
        editForm.value.cityId = 0
        editCities.value = allCities.value.filter(c => c.provinceId == editForm.value.provinceId)
    }

    var addMember = function(){
        if(form.value.gmName == "" || form.value.gmCode == "" || form.value.password == "" || form.value.tel == ""){
            alert("请填写姓名、登录编码、密码、联系电话");
            return;
        }
        if(form.value.provinceId == 0 || form.value.cityId == 0){
            alert("请选择所属省份与城市");
            return;
        }
        if(adding.value) return;   //防止连点重复提交
        adding.value = true;
        axios.post('/admin/member/add', {
            gmName: form.value.gmName, gmCode: form.value.gmCode,
            password: form.value.password, tel: form.value.tel,
            provinceId: form.value.provinceId, cityId: form.value.cityId, state: 0
        }).then(res => {
            adding.value = false;
            if (res.code == 2000) {
                form.value = { gmName: "", gmCode: "", password: "", tel: "", provinceId: 0, cityId: 0 };
                addCities.value = [];
                loadData()
            }else{
                alert(res.msg || '添加失败')
            }
        }).catch(() => { adding.value = false })
    }

    var openEdit = function(m){
        editForm.value = {
            gmId: m.gmId, gmName: m.gmName, gmCode: m.gmCode, tel: m.tel,
            password: "", provinceId: m.provinceId, cityId: m.cityId,
            state: m.state, remarks: m.remarks || ""
        }
        editCities.value = allCities.value.filter(c => c.provinceId == m.provinceId)
        editShow.value = true
    }

    var saveEdit = function(){
        axios.post('/admin/member/update', editForm.value).then(res => {
            if(res.code == 2000){
                editShow.value = false
                loadData()
            }else{
                alert(res.msg || '修改失败')
            }
        })
    }

    //表格内直接切换状态
    var changeState = function(m, e){
        let s = parseInt(e.target.value)
        axios.post('/admin/member/state', { gmId: m.gmId, state: s }).then(res => {
            if(res.code == 2000){
                m.state = s
            }else{
                alert(res.msg || '操作失败')
                loadData()
            }
        })
    }

    var delMember = function(gmId){
        if(confirm("确定要删除这个网格员吗？") == false)
            return;
        axios.post('/admin/member/del', { gmId: gmId }).then(res => {
            if (res.code == 2000) {
                loadData()
            }
        })
    }

    onMounted(() => {
        loadData()
        axios.get('/common/provinces').then(res => { provinces.value = res.data })
        axios.get('/common/cities').then(res => { allCities.value = res.data })
    })
</script>
<style scoped>
    .sel-state{ width:112px; padding:3px 6px; font-size:13px; border:none; background:transparent;
        color:#3a4759; font-weight:600; cursor:pointer; }
    .sel-state:focus{ box-shadow:none; }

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

    .kv-grid{ display:grid; grid-template-columns:repeat(2,1fr); gap:16px 18px; }
    .kv{ display:flex; flex-direction:column; gap:6px; }
    .kv label{ font-size:12.5px; color:#8b95a7; }
    .kv input, .kv select{ width:100%; height:38px; }
    td button{ margin-right:6px; }
</style>
