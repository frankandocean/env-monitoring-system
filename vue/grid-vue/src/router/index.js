import { createRouter, createWebHashHistory } from 'vue-router'
import Pending from '../pages/Pending.vue'
import Verify from '../pages/Verify.vue'
import DataList from '../pages/DataList.vue'
import Login from '../pages/Login.vue'

const routes = [
    { path: '/', component: Pending, meta: { isLogin: true } },
    { path: '/verify', component: Verify, meta: { isLogin: true } },
    { path: '/data', component: DataList, meta: { isLogin: true } },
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
