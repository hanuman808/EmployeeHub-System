package com.sh.app.config;

import java.io.IOException;

import com.sh.app.security.CustomUserDetailsService;
import com.sh.app.security.JwtAuthenticationFilter;
import com.sh.app.security.JwtService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtService jwtService,
            CustomUserDetailsService userDetailsService) throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                .cors(Customizer.withDefaults())

                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(auth -> auth

                        // Preflight requests
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Public login
                        .requestMatchers("/api/auth/login").permitAll()

                        // Health check
                        .requestMatchers(
                                "/actuator/health",
                                "/actuator/health/**"
                        ).permitAll()

                        // Swagger
                        .requestMatchers(
                                "/v3/api-docs/**",
                                "/swagger-ui/**",
                                "/swagger-ui.html"
                        ).permitAll()

                        // Current user
                        .requestMatchers("/api/auth/me").authenticated()

                        // ==================== USER MANAGEMENT ====================

                        // View and search users
                        .requestMatchers(HttpMethod.GET, "/api/users")
                        .hasAuthority("USER_VIEW")

                        // Activate or deactivate accounts
                        .requestMatchers(HttpMethod.PATCH, "/api/users/*/status")
                        .hasAuthority("USER_MANAGE")

                        // Reset employee passwords
                        .requestMatchers(HttpMethod.PATCH, "/api/users/*/password")
                        .hasAuthority("USER_MANAGE")

                        // ---- Paths the User Management screen actually calls ----

                        // Assign access role: checked before the general PATCH rule
                        .requestMatchers(HttpMethod.PATCH, "/api/admin/users/*/role")
                        .hasAuthority("ROLE_MANAGE")

                        // View and search users
                        .requestMatchers(HttpMethod.GET,
                                "/api/admin/users", "/api/admin/users/**")
                        .hasAuthority("USER_VIEW")

                        // Status change and password reset
                        .requestMatchers(HttpMethod.PATCH, "/api/admin/users/**")
                        .hasAuthority("USER_MANAGE")

                        // ==================== DEPARTMENT PERMISSIONS ====================

                        .requestMatchers(HttpMethod.GET,
                                "/api/departments", "/api/departments/**")
                        .hasAuthority("DEPARTMENT_VIEW")

                        .requestMatchers(HttpMethod.POST,
                                "/api/departments", "/api/departments/**")
                        .hasAuthority("DEPARTMENT_CREATE")

                        .requestMatchers(HttpMethod.PUT,
                                "/api/departments", "/api/departments/**")
                        .hasAuthority("DEPARTMENT_UPDATE")

                        .requestMatchers(HttpMethod.PATCH,
                                "/api/departments", "/api/departments/**")
                        .hasAuthority("DEPARTMENT_UPDATE")

                        .requestMatchers(HttpMethod.DELETE,
                                "/api/departments", "/api/departments/**")
                        .hasAuthority("DEPARTMENT_DELETE")

                        // ==================== EMPLOYEE PERMISSIONS ====================

                        // Update logged-in employee's own profile
                        .requestMatchers(HttpMethod.PUT, "/api/employees/me")
                        .authenticated()

                        // Assign role: checked before general employee PUT
                        .requestMatchers(HttpMethod.PUT, "/api/employees/*/role")
                        .hasAuthority("ROLE_MANAGE")

                        .requestMatchers(HttpMethod.GET,
                                "/api/employees", "/api/employees/**")
                        .hasAuthority("EMPLOYEE_VIEW")

                        .requestMatchers(HttpMethod.POST,
                                "/api/employees", "/api/employees/**")
                        .hasAuthority("EMPLOYEE_CREATE")

                        .requestMatchers(HttpMethod.PUT,
                                "/api/employees", "/api/employees/**")
                        .hasAuthority("EMPLOYEE_UPDATE")

                        .requestMatchers(HttpMethod.PATCH,
                                "/api/employees", "/api/employees/**")
                        .hasAuthority("EMPLOYEE_UPDATE")

                        .requestMatchers(HttpMethod.DELETE,
                                "/api/employees", "/api/employees/**")
                        .hasAuthority("EMPLOYEE_DELETE")

                        // ==================== ROLE PERMISSIONS ====================

                        .requestMatchers(HttpMethod.GET,
                                "/api/roles", "/api/roles/permissions")
                        .hasAuthority("ROLE_VIEW")

                        .requestMatchers(HttpMethod.POST, "/api/roles")
                        .hasAuthority("ROLE_MANAGE")

                        .requestMatchers(HttpMethod.PUT, "/api/roles/*")
                        .hasAuthority("ROLE_MANAGE")

                        .requestMatchers(HttpMethod.DELETE, "/api/roles/*")
                        .hasAuthority("ROLE_MANAGE")

                        // ==================== RECRUITMENT ====================
                        // Needs RECRUITMENT_VIEW and RECRUITMENT_MANAGE to exist in
                        // the permissions table (see the SQL provided with this file).

                        .requestMatchers(HttpMethod.GET, "/api/recruitment/**")
                        .hasAuthority("RECRUITMENT_VIEW")

                        // POST, PUT, PATCH and DELETE
                        .requestMatchers("/api/recruitment/**")
                        .hasAuthority("RECRUITMENT_MANAGE")

                        // ==================== LEAVE ====================
                        // Employee endpoints (apply, my, balance, cancel) stay
                        // open to any signed-in user. Review endpoints need the
                        // matching LEAVE permission (also checked per decision
                        // inside LeaveRequestController).

                        .requestMatchers(HttpMethod.GET, "/api/leaves/admin/all")
                        .hasAuthority("LEAVE_VIEW")

                        .requestMatchers(HttpMethod.PATCH, "/api/leaves/admin/*/review")
                        .hasAnyAuthority("LEAVE_APPROVE", "LEAVE_REJECT")

                        // ==================== ATTENDANCE ====================

                        .requestMatchers("/api/attendance/admin/**")
                        .hasAuthority("ATTENDANCE_MANAGE")

                        .requestMatchers("/api/attendance/**")
                        .authenticated()

                        // All remaining requests (leaves, payroll, etc.) currently
                        // only require a signed-in user.
                        .anyRequest().authenticated()
                )

                // Custom JSON error responses
                .exceptionHandling(ex -> ex

                        .authenticationEntryPoint((request, response, e) ->
                                writeError(
                                        response,
                                        HttpServletResponse.SC_UNAUTHORIZED,
                                        "Authentication is required. Please sign in."
                                ))

                        .accessDeniedHandler((request, response, e) ->
                                writeError(
                                        response,
                                        HttpServletResponse.SC_FORBIDDEN,
                                        "You do not have permission to do this."
                                ))
                )

                // JWT authentication filter
                .addFilterBefore(
                        new JwtAuthenticationFilter(jwtService, userDetailsService),
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration) throws Exception {

        return configuration.getAuthenticationManager();
    }

    private static void writeError(
            HttpServletResponse response,
            int status,
            String message) throws IOException {

        response.setStatus(status);
        response.setContentType("application/json");

        response.getWriter().write("""
                {"error":"%s"}
                """.formatted(message));
    }
}