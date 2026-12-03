
        package com.example.traffic_management_system.auth.controller;

import com.example.traffic_management_system.auth.Dto.*;
import com.example.traffic_management_system.auth.Service.AuthService;
import com.example.traffic_management_system.entity.User;
import org.apache.tomcat.util.net.openssl.ciphers.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;

import java.util.List;

        @RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }
    @GetMapping("/officers")
    public ResponseEntity<List<User>> getAllOfficers() {

        List<User> officers =
                authService.getAllOfficers();

        return ResponseEntity.ok(officers);
    }
    /*
     * USER / ADMIN / TRAFFIC_OFFICER login
     */
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @RequestBody LoginRequest request
    ) {
     LoginResponse response=authService.login(request);
     return ResponseEntity.ok(response);
    }
            @PostMapping("/refresh")
            public ResponseEntity<LoginResponse> refreshToken(
                    @RequestBody RefreshTokenRequest request) {

                LoginResponse response =
                        authService.refreshAccessToken(request.getRefreshToken());

                return ResponseEntity.ok(response);
            }
    /*
     * Only ADMIN can create a Traffic Officer.
     *
     * SecurityConfig protects this endpoint with:
     * hasRole("ADMIN")
     */
    @PostMapping("/officers")
    public ResponseEntity<OfficerCreateResponse> createOfficer(
            @RequestBody OfficerCreateRequest request
    ) {

        OfficerCreateResponse response =
                authService.createOfficer(request);

        return ResponseEntity.ok(response);
    }
}
