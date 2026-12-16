<template>
    <div class="panel dash-panel">
        <div class="panel-head">
            <div class="panel-title">决策者大屏</div>
            <div class="dash-actions">
                <span class="dash-src">数据源：/statistics/** 汇总接口（免登录）</span>
                <button class="btn-sm btn-ghost" @click="reload">刷新</button>
                <button class="btn-sm btn-ghost" @click="toggleFull">全屏</button>
            </div>
        </div>

        <p class="panel-sub" style="margin-bottom:14px">
            一屏展示网格覆盖率、省级超标分布、AQI 等级构成与月度趋势，供决策者快速掌握全局。
            该视图已内嵌在管理端内，随「决策支撑」菜单直接打开，不再需要单独启动大屏端。
        </p>

        <div ref="wrapEl" class="dash-frame-wrap">
            <!-- 用 v-if 重挂载来触发子组件重新请求接口，实现「刷新」 -->
            <Screen v-if="alive" />
        </div>
    </div>
</template>
<script setup>
    import {ref, nextTick} from 'vue'
    import Screen from '../nepv/Screen.vue'

    let wrapEl = ref(null)
    let alive = ref(true)

    //刷新：把大屏组件卸载再挂载，子组件会重新拉取 7 个统计接口
    var reload = function(){
        alive.value = false
        nextTick(() => { alive.value = true })
    }

    //把内嵌区域切成全屏
    var toggleFull = function(){
        let el = wrapEl.value
        if (!el) return
        if (document.fullscreenElement) {
            document.exitFullscreen()
        } else if (el.requestFullscreen) {
            el.requestFullscreen()
        }
    }
</script>
<style scoped>
    .dash-actions{ display:flex; align-items:center; gap:10px; }
    .dash-src{ font-size:12.5px; color:#8b95a7; margin-right:4px; }
    .dash-actions button{ margin:0; }

    /* 深色底衬托大屏，避免出现白边 */
    .dash-frame-wrap{
        height:calc(100vh - 268px); min-height:560px;
        background:#04122a; border-radius:12px; overflow:hidden;
        box-shadow:0 6px 22px rgba(16,42,90,.16);
    }
</style>
