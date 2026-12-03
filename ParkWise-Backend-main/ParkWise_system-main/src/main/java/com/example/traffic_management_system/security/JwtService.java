
package com.example.traffic_management_system.security;

import com.example.traffic_management_system.entity.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private long expiration;

    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;

    // Generate signing key
    private SecretKey getSignKey() {
        return Keys.hmacShaKeyFor(
                secret.getBytes(StandardCharsets.UTF_8)
        );
    }

    // Generate Access Token
    public String generateToken(User user) {

        return Jwts.builder()
                .setSubject(user.getUserId().toString())
                .claim("email", user.getUserEmail())
                .claim("role", user.getRole().name())
                .claim("tokenType", "access")
                .setIssuedAt(new Date())
                .setExpiration(
                        new Date(System.currentTimeMillis() + expiration)
                )
                .signWith(getSignKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    // Generate Refresh Token
    public String generateRefreshToken(User user) {

        return Jwts.builder()
                .setSubject(user.getUserId().toString())
                .claim("tokenType", "refresh")
                .setIssuedAt(new Date())
                .setExpiration(
                        new Date(System.currentTimeMillis() + refreshExpiration)
                )
                .signWith(getSignKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    // Extract all claims
    private Claims extractAllClaims(String token) {

        return Jwts.parserBuilder()
                .setSigningKey(getSignKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // Extract User ID
    public String extractUserId(String token) {
        return extractAllClaims(token).getSubject();
    }

    // Extract Role
    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

    // Validate Access Token
    public boolean validateToken(String token) {

        try {
            Claims claims = extractAllClaims(token);

            return "access".equals(
                    claims.get("tokenType", String.class)
            );

        } catch (Exception e) {
            return false;
        }
    }

    // Validate Refresh Token
    public boolean validateRefreshToken(String token) {

        try {
            Claims claims = extractAllClaims(token);

            return "refresh".equals(
                    claims.get("tokenType", String.class)
            );

        } catch (Exception e) {
            return false;
        }
    }
}
