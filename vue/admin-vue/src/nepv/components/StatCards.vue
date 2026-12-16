<template>
    <div class="stat-cards">
        <div class="stat-item">
            <div class="stat-icon blue"></div>
            <div class="stat-body">
                <div class="stat-num">{{ total }}</div>
                <div class="stat-label">空气质量检测总数量</div>
            </div>
        </div>
        <div class="stat-item">
            <div class="stat-icon green"></div>
            <div class="stat-body">
                <div class="stat-num green">{{ good }}</div>
                <div class="stat-label">空气质量良好数量</div>
            </div>
        </div>
        <div class="stat-item">
            <div class="stat-icon red"></div>
            <div class="stat-body">
                <div class="stat-num red">{{ polluted }}</div>
                <div class="stat-label">空气质量污染数量</div>
            </div>
        </div>
    </div>
</template>
<script setup>
    import {computed} from 'vue'

    const props = defineProps({
        total: {type: Number, default: 0},
        good: {type: Number, default: 0}
    })

    //污染数量 = 总数 - 良好数
    let polluted = computed(() => Math.max(0, (props.total || 0) - (props.good || 0)))
</script>
<style scoped>
    .stat-cards{ display:flex; justify-content:center; gap:60px; padding:14px 0 4px; }
    .stat-item{ display:flex; align-items:center; gap:12px; }
    .stat-icon{ width:26px; height:26px; border-radius:50%; flex:0 0 auto; position:relative; }
    .stat-icon::after{ content:""; position:absolute; inset:7px; border-radius:50%; background:rgba(4,18,38,.85); }
    .stat-icon.blue{ background:linear-gradient(135deg,#3ba7ff,#0d6efd); box-shadow:0 0 12px rgba(59,167,255,.6); }
    .stat-icon.green{ background:linear-gradient(135deg,#37e2a0,#0aa06a); box-shadow:0 0 12px rgba(55,226,160,.6); }
    .stat-icon.red{ background:linear-gradient(135deg,#ff6b6b,#d92d2d); box-shadow:0 0 12px rgba(255,107,107,.6); }
    .stat-num{ font-size:26px; font-weight:700; color:#e8f4ff; line-height:1.1; }
    .stat-num.green{ color:#37e2a0; }
    .stat-num.red{ color:#ff6b6b; }
    .stat-label{ font-size:12px; color:#8fb4d9; margin-top:3px; }
</style>
