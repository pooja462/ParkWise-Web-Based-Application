
package com.example.traffic_management_system.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.example.traffic_management_system.security.JwtAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .cors(cors ->
                        cors.configurationSource(corsConfigurationSource())
                )

                .csrf(csrf -> csrf.disable())

                .formLogin(form -> form.disable())

                .httpBasic(basic -> basic.disable())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        // CORS preflight
                        .requestMatchers(
                                HttpMethod.OPTIONS, "/**"
                        ).permitAll()

                        // Authentication
                        .requestMatchers(
                                "/auth/login",
                                "/auth/refresh"
                        ).permitAll()

                        // User registration
                        .requestMatchers(
                                HttpMethod.POST, "/users"
                        ).permitAll()

                        // Officer management
                        .requestMatchers(
                                HttpMethod.GET, "/auth/officers"
                        ).hasRole("ADMIN")

                        .requestMatchers(
                                HttpMethod.POST, "/auth/officers"
                        ).hasRole("ADMIN")

                        // QR verification: officer or admin only
                        .requestMatchers(
                                HttpMethod.POST, "/bookings/verify-qr"
                        ).hasAnyRole("TRAFFIC_OFFICER", "ADMIN")

                        // Current user
                        .requestMatchers(
                                HttpMethod.GET, "/users/me"
                        ).hasAnyRole("USER", "ADMIN", "TRAFFIC_OFFICER")

                        // User management
                        .requestMatchers(
                                "/users/**"
                        ).hasAnyRole("TRAFFIC_OFFICER", "ADMIN")

                        // ML prediction APIs
                        .requestMatchers(
                                "/api/parking-predictions/**"
                        ).permitAll()

                        // Parking lots
                        .requestMatchers(
                                HttpMethod.GET, "/parkinglots/**"
                        ).hasAnyRole("USER", "ADMIN", "TRAFFIC_OFFICER")

                        .requestMatchers(
                                "/parkinglots/**"
                        ).hasRole("ADMIN")

                        // Parking slots
                        .requestMatchers(
                                HttpMethod.GET, "/parkingslots/**"
                        ).hasAnyRole("USER", "ADMIN", "TRAFFIC_OFFICER")

                        .requestMatchers(
                                "/parkingslots/**"
                        ).hasRole("ADMIN")

                        // All other APIs require authentication
                        .anyRequest().authenticated()
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of(
                "http://localhost:5178",
                "http://localhost:5179",
             "https://parkwise-frontend-live.onrender.com"
        ));

        configuration.setAllowedMethods(List.of(
                "GET",
                "POST",
                "PUT",
                "PATCH",
                "DELETE",
                "OPTIONS"
        ));

        configuration.setAllowedHeaders(List.of("*"));

        configuration.setExposedHeaders(List.of(
                "Authorization"
        ));

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
}
