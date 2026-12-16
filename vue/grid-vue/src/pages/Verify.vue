<!-- @author wst1911 网格员核实模块 -->
<template>
    <div class="panel verify-panel">
        <div class="panel-head">
            <div class="panel-title">核实举报 #{{ afId }}</div>
            <button class="btn-sm btn-ghost" @click="goBack">返回列表</button>
        </div>

        <div class="fb-detail" v-if="fb.afId">
            <div class="fb-info">{{ fb.information }}</div>
            <div class="fb-meta">
                <span>反馈人：{{ fb.telId }}</span>
                <span>城市：{{ cityName(fb.cityId) }}</span>
                <span>地址：{{ fb.address }}</span>
            </div>
        </div>
        <div class="empty" v-else-if="!loading">未找到该举报，可能已被处理或已核实</div>
        <div class="loading" v-else>加载中</div>

        <div class="form-box" v-if="fb.afId">
            <div class="form-row">
                <label>SO₂ 数值（μg/m³）</label>
                <input v-model="so2Value" type="number" min="0" max="3000" step="1" placeholder="请输入 0 ~ 3000 的整数" />
            </div>
            <div class="form-row">
                <label>CO 数值（μg/m³）</label>
                <input v-model="coValue" type="number" min="0" max="300" step="1" placeholder="请输入 0 ~ 300 的整数" />
            </div>
            <div class="form-row">
                <label>SPM 数值（μg/m³）</label>
                <input v-model="spmValue" type="number" min="0" max="600" step="1" placeholder="请输入 0 ~ 600 的整数" />
            </div>

            <div class="preview" v-if="preview">
                <span class="preview-label">按字典自动评定</span>
                <span class="level">
                    <i class="level-dot" :style="{background: preview.color}"></i>
                    {{ preview.aqiExplain }}（{{ preview.chineseExplain }}级）
                </span>
            </div>

            <button :disabled="submitting" @click="submit">{{ submitting ? '提交中…' : '提 交 核 实 数 据' }}</button>
            <div class="tip-ok" v-if="tipOk">核实数据已提交，举报状态已更新为「已核实」</div>
        </div>
    </div>
</template>
<script setup>
    import {ref, computed, onMounted} from 'vue'
    import {useRouter, useRoute} from 'vue-router'
    import axios from '../axios/index.js'
    const router = useRouter();
    const route = useRoute();
    let afId = parseInt(route.query.fid)
    let fb = ref({})
    let so2Value = ref("")
    let coValue = ref("")
    let spmValue = ref("")
    let aqiList = ref([])
    let citys = ref([])
    let loading = ref(true)
    let submitting = ref(false)
    let tipOk = ref(false)

    var cityName = function(id){
        let c = citys.value.find(x => x.cityId == id)
        return c ? c.cityName : id
    }

    //与后端一致的匹配规则：数值落在字典区间内取该等级，超出最高区间按第六级
    var pick = function(v, key){
        let last = null
        for (let a of aqiList.value) {
            last = a
            if (v >= a[key + 'Min'] && v <= a[key + 'Max']) return a
        }
        return last
    }
    //实时预览综合等级（三项里最高的那档）
    let preview = computed(() => {
        if (so2Value.value === "" || coValue.value === "" || spmValue.value === "") return null
        if (aqiList.value.length === 0) return null
        let a1 = pick(Number(so2Value.value), 'so2')
        let a2 = pick(Number(coValue.value), 'co')
        let a3 = pick(Number(spmValue.value), 'spm')
        let max = Math.max(...[a1, a2, a3].filter(Boolean).map(x => x.aqiId))
        return aqiList.value.find(x => x.aqiId === max) || null
    })

    //把举报详情查出来展示（从待核实列表接口里拿）
    onMounted(() => {
        axios.get('/grid/feedback/pending').then(res => {
            fb.value = res.data.find(x => x.afId == afId) || {}
            loading.value = false
        }).catch(() => { loading.value = false })
        axios.get('/common/aqi/list').then(res => { aqiList.value = res.data })
        axios.get('/common/cities').then(res => { citys.value = res.data })
    })

    var goBack = function(){
        router.push('/')
    }

    var submit = function(){
        let s = Number(so2Value.value), c = Number(coValue.value), p = Number(spmValue.value)
        if(so2Value.value === "" || coValue.value === "" || spmValue.value === ""){
            alert("请把三项监测数值填写完整");
            return;
        }
        if([s, c, p].some(v => isNaN(v) || v < 0 || !Number.isInteger(v))){
            alert("监测数值必须是不小于 0 的整数");
            return;
        }
        if(submitting.value) return;   //防止连点重复提交
        submitting.value = true;
        //网格员身份由后端从token解析，前端不再传gmId
        axios.post('/grid/statistics/add', {
            afId: afId,
            so2Value: s,
            coValue: c,
            spmValue: p
        }).then(res => {
            submitting.value = false;
            if (res.code == 2000) {
                tipOk.value = true
                setTimeout(() => { router.push('/') }, 1200)
            }
        }).catch(() => { submitting.value = false })
    }
</script>
<style scoped>
    .verify-panel{ max-width:760px; margin:0 auto; }
    .fb-detail{ background:#f8fbff; border:1px solid #e8effa; border-radius:12px; padding:16px 18px; margin-bottom:22px; }
    .fb-info{ font-size:15px; color:#31415c; line-height:1.7; margin-bottom:10px; }
    .fb-meta{ display:flex; gap:20px; flex-wrap:wrap; font-size:13px; color:#7b8798; }
    .form-box{ max-width:520px; }
    .preview{ display:flex; align-items:center; gap:14px; margin:6px 0 18px;
        background:#f4faff; border:1px dashed #cfe3fa; border-radius:10px; padding:12px 16px; }
    .preview-label{ font-size:13px; color:#7b8798; }
    .tip-ok{ margin-top:16px; padding:11px 16px; border-radius:9px; font-size:14px;
        background:#e8f5e9; color:#2e7d32; border:1px solid #c8e6c9; }
</style>
