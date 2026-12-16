import { createRouter, createWebHashHistory } from 'vue-router'
import Feedbacks from '../pages/Feedbacks.vue'
import Members from '../pages/Members.vue'
import Statistics from '../pages/Statistics.vue'
import ProvinceStat from '../pages/ProvinceStat.vue'
import AqiDistribute from '../pages/AqiDistribute.vue'
import AqiTrend from '../pages/AqiTrend.vue'
import OtherStat from '../pages/OtherStat.vue'
import Dashboard from '../pages/Dashboard.vue'
import Login from '../pages/Login.vue'

const routes = [
    //公众监督数据管理
    { path: '/', component: Feedbacks, meta: { isLogin: true } },
    { path: '/grid-data', component: Statistics, meta: { isLogin: true } },
    { path: '/members', component: Members, meta: { isLogin: true } },
    //统计数据管理
    { path: '/stat-province', component: ProvinceStat, meta: { isLogin: true } },
    { path: '/stat-distribute', component: AqiDistribute, meta: { isLogin: true } },
    { path: '/stat-trend', component: AqiTrend, meta: { isLogin: true } },
    { path: '/stat-other', component: OtherStat, meta: { isLogin: true } },
    //决策支撑
    { path: '/dashboard', component: Dashboard, meta: { isLogin: true } },
    { path: '/login', component: Login },
]

const router = createRouter({
    history: createWebHashHistory(),
    routes,
})

//路由守卫：没token跳登录页
router.beforeEach((to, from, next) => {
    const token = sessionStorage.getItem('token')
    if (to.meta.isLogin && token == null) {
        next('/login')
    } else {
        next()
    }
})

export default router
