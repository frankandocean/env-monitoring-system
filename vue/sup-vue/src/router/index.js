import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../pages/Home.vue'
import Feedback from '../pages/Feedback.vue'
import MyFeedback from '../pages/MyFeedback.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'

const routes = [
    { path: '/', component: Home },
    { path: '/feedback', component: Feedback, meta: { isLogin: true } },
    { path: '/my', component: MyFeedback, meta: { isLogin: true } },
    { path: '/login', component: Login },
    { path: '/reg', component: Register },
]

const router = createRouter({
    history: createWebHashHistory(),
    routes,
})

//路由守卫：需要登录的页面，没token就跳登录页
router.beforeEach((to, from, next) => {
    const token = sessionStorage.getItem('token')
    if (to.meta.isLogin && token == null) {
        next('/login')
    } else {
        next()
    }
})

export default router
