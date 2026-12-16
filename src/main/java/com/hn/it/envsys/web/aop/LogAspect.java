package com.hn.it.envsys.web.aop;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

//日志切面：记录每个接口的调用。组员可按需扩展（耗时统计、异常入库等）
@Aspect
@Component
public class LogAspect {

    @Around("execution(* com.hn.it.envsys.web..*.*(..))")
    public Object around(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.currentTimeMillis();
        try {
            Object result = pjp.proceed();
            System.out.println("[接口日志] " + pjp.getSignature().toShortString()
                    + " 耗时" + (System.currentTimeMillis() - start) + "ms");
            return result;
        } catch (Throwable ex) {
            System.out.println("[接口异常] " + pjp.getSignature().toShortString()
                    + " : " + ex.getMessage());
            throw ex;
        }
    }
}
