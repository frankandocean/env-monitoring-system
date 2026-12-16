import axios from 'axios'

//决策者大屏专用请求实例：只读取免登录的 /statistics/** 汇总接口
//刻意与管理端主 axios 分开——管理端出错会 alert 弹窗，而大屏只需要静默降级，
//否则后端没起时内嵌大屏会连续弹 7 个错误框
const http = axios.create({
    baseURL: 'http://localhost:8080',
    timeout: 10000
})

http.interceptors.response.use(
    res => res.data,
    err => {
        console.error('[决策者大屏] 请求失败：', err && err.message)
        return Promise.resolve({ code: 5000, msg: '请求失败', data: null })
    }
)

export default http
