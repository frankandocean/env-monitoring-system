import axios from 'axios'

//后端地址（大屏只读取汇总统计接口，无需登录）
axios.defaults.baseURL = 'http://localhost:8080'

//响应拦截：直接返回 R 对象，失败时给出空数据避免大屏白屏
axios.interceptors.response.use(
    res => res.data,
    err => {
        console.error('[NEPV] 请求失败：', err && err.message)
        return Promise.resolve({ code: 5000, msg: '请求失败', data: null })
    }
)

export default axios
