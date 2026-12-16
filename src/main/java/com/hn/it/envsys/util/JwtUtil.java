package com.hn.it.envsys.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

//JWT登录凭证工具类：登录成功后签发token，之后的请求都要携带token
@Component
public class JwtUtil {

    //密钥和有效期从application.yml读取
    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.exp}")
    private long exp;//有效期，毫秒

    //根据用户账号生成token
    public String generateToken(String subject){
        SecretKey key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        Map<String,Object> claims = new HashMap<>();
        claims.put("sub", subject);
        String token = Jwts.builder()
                .claims(claims)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + exp))
                .signWith(key)
                .compact();
        return token;
    }

    //校验token，合法则返回claims（里面带用户账号），非法抛异常
    public Claims parseToken(String token){
        SecretKey key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        Claims claims = Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return claims;
    }
}
