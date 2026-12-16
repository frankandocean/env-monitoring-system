import axios from 'axios'

//后端地址
axios.defaults.baseURL = 'http://localhost:8080'

//请求拦截：自动带上登录token
axios.interceptors.request.use(config => {
    config.headers['Authorization'] = sessionStorage.getItem('token')
    return config
})

//响应拦截：统一弹错误提示，直接返回R对象（res.code / res.msg / res.data）
axios.interceptors.response.use(
    res => {
        if (res.data.code != 2000) {
            alert(res.data.msg)
        }
        return res.data
    },
    err => {
        //HTTP层错误（401未登录、500服务器异常、网络不通等），不能无声无息
        let msg = "请求失败";
        if (err.response) {
            msg = err.response.data && err.response.data.msg ? err.response.data.msg : ("HTTP " + err.response.status)
        } else {
            msg = "无法连接后端服务，请确认8080已启动"
        }
        alert(msg)
        //token过期或未登录：清除凭证，跳回登录页
        if (err.response && err.response.status == 401) {
            sessionStorage.clear()
            location.href = './#/login'
        }
        return Promise.resolve({ code: 5000, msg: msg, data: null })
    }
)

export default axios
