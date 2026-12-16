package com.hn.it.envsys.web.interceptor;

import com.hn.it.envsys.util.JwtUtil;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

//JWT登录拦截器：①校验token合法性 ②校验角色权限
//token的sub格式约定：sup:手机号 / gm:网格员id / admin:管理员id
//角色校验规则：/sup/** 只允许 sup，/grid/** 只允许 gm，/admin/** 只允许 admin
@Component
public class JwtInterceptor implements HandlerInterceptor {

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        //CORS预检请求直接放行（预检不带token）
        if ("OPTIONS".equals(request.getMethod())) {
            return true;
        }
        String token = request.getHeader("Authorization");
        //未登录：注意前端未登录时会把null转成字符串"null"发过来
        if (token == null || token.isEmpty() || "null".equals(token)) {
            return reject(response, 4001, "未登录，请先登录");
        }

        String loginUser;
        try {
            Claims claims = jwtUtil.parseToken(token);
            loginUser = String.valueOf(claims.get("sub"));
        } catch (Exception ex) {
            return reject(response, 4001, "登录已过期，请重新登录");
        }

        //把当前登录账号放进request，controller里用 @RequestAttribute("loginUser") 直接取
        //这样身份的来源是token本身，前端传什么参数都冒充不了别人
        request.setAttribute("loginUser", loginUser);

        //角色校验：防止低权限账号调用其他模块的接口
        String role = loginUser.contains(":") ? loginUser.substring(0, loginUser.indexOf(":")) : loginUser;
        String uri = request.getRequestURI();
        String needRole = null;
        if (uri.startsWith("/sup/")) {
            needRole = "sup";
        } else if (uri.startsWith("/grid/")) {
            needRole = "gm";
        } else if (uri.startsWith("/admin/")) {
            needRole = "admin";
        }
        if (needRole != null && !needRole.equals(role)) {
            return reject(response, 4003, "无权访问该模块");
        }
        return true;
    }

    //统一拒绝：返回JSON，避免前端拿到HTML错误页
    private boolean reject(HttpServletResponse response, int code, String msg) throws Exception {
        response.setContentType("application/json;charset=UTF-8");
        response.setStatus(code == 4001 ? 401 : 403);
        response.getWriter().write("{\"code\":" + code + ",\"msg\":\"" + msg + "\",\"data\":null}");
        return false;
    }
}
