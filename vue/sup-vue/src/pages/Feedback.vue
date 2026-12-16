<!-- @author Qzq6666 公众监督模块 -->
<template>
    <div class="panel form-panel">
        <div class="panel-head">
            <div class="panel-title">举报污染</div>
            <div class="panel-sub">信息越详细，网格员核实越准确</div>
        </div>

        <div class="form-row">
            <label>污染位置</label>
            <div class="loc-row">
                <select v-model="provinceId" @change="loadCities">
                    <option v-for="p in provinces" :key="p.provinceId" :value="p.provinceId">{{ p.provinceName }}</option>
                </select>
                <select v-model="cityId">
                    <option v-for="c in cities" :key="c.cityId" :value="c.cityId">{{ c.cityName }}</option>
                </select>
            </div>
        </div>

        <div class="form-row">
            <label>详细地址</label>
            <input v-model="address" placeholder="如 朝阳区建国路123号" />
        </div>

        <div class="form-row">
            <label>预估污染等级</label>
            <select v-model="grade">
                <option v-for="a in aqiList" :key="a.aqiId" :value="a.aqiId">
                    {{ a.chineseExplain }}级 · {{ a.aqiExplain }}
                </option>
            </select>
        </div>

        <div class="form-row">
            <label>污染描述</label>
            <textarea v-model="information" rows="6" placeholder="请描述污染现象、发生时间、持续情况等"></textarea>
        </div>

        <button :disabled="submitting" @click="submit">{{ submitting ? '提交中…' : '提 交 举 报' }}</button>

        <div class="tip-ok" v-if="tipOk">举报已提交，正在等待网格员核实</div>
    </div>
</template>
<script setup>
    import {ref, onMounted} from 'vue'
    import axios from '../axios/index.js'
    let provinces = ref([])
    let cities = ref([])
    let aqiList = ref([])
    let provinceId = ref("")
    let cityId = ref("")
    let address = ref("")
    let grade = ref("")
    let information = ref("")
    let submitting = ref(false)
    let tipOk = ref(false)

    //进入页面加载省列表和AQI等级字典，并默认选中第一个省
    onMounted(() => {
        axios.get('/common/provinces').then(res => {
            provinces.value = res.data
            if (provinces.value.length > 0) {
                provinceId.value = provinces.value[0].provinceId
                loadCities()
            }
        })
        axios.get('/common/aqi/list').then(res => {
            aqiList.value = res.data
            if (aqiList.value.length > 0) {
                grade.value = aqiList.value[0].aqiId
            }
        })
    })

    //省份变化后加载对应的市，并默认选中第一个市
    var loadCities = function(){
        cityId.value = ""
        axios.get('/common/cities?provinceId=' + provinceId.value).then(res => {
            cities.value = res.data
            if (cities.value.length > 0) {
                cityId.value = cities.value[0].cityId
            }
        })
    }

    var submit = function(){
        if(cityId.value === "" || address.value == "" || information.value == ""){
            alert("请把举报信息填写完整");
            return;
        }
        if(submitting.value) return;   //防止连点重复提交
        submitting.value = true;
        //反馈人身份由后端从token解析，前端不再传telId
        axios.post('/sup/feedback/add', {
            provinceId: provinceId.value,
            cityId: cityId.value,
            address: address.value,
            information: information.value,
            estimatedGrade: grade.value
        }).then(res => {
            submitting.value = false;
            if (res.code == 2000) {
                information.value = ""
                address.value = ""
                tipOk.value = true
                setTimeout(() => { tipOk.value = false }, 3000)
            }
        }).catch(() => { submitting.value = false })
    }
</script>
<style scoped>
    .form-panel{ max-width:720px; margin:0 auto; }
    .loc-row{ display:flex; gap:14px; }
    .loc-row select{ flex:1; }
    .tip-ok{ margin-top:16px; padding:11px 16px; border-radius:9px; font-size:14px;
        background:#e8f5e9; color:#2e7d32; border:1px solid #c8e6c9; }
</style>
