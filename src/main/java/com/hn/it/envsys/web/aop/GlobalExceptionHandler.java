package com.hn.it.envsys.web.aop;

import com.hn.it.envsys.util.R;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

//全局异常处理：任何controller抛异常都会被这里接住，统一返回R，前端不会收到500堆栈
@RestControllerAdvice
public class GlobalExceptionHandler {

    //统一返回友好提示，真实异常只打到控制台，不把数据库/框架的内部错误暴露给前端
    @ExceptionHandler(value = Exception.class)
    public R handleException(Exception ex){
        ex.printStackTrace();
        return new R(5000, "操作失败，请检查填写内容后重试", null);
    }
}
