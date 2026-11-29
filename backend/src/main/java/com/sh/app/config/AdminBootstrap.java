package com.sh.app.config;

import java.math.BigDecimal;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.sh.app.entity.Employee;
import com.sh.app.entity.Gender;
import com.sh.app.entity.Role;
import com.sh.app.repositories.EmployeeRepo;

// Every endpoint is protected now, so the very first admin has to be created at startup.
@Component
public class AdminBootstrap implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final EmployeeRepo repo;
    private final PasswordEncoder encoder;
    private final String adminEmail;
    private final String adminPassword;
    private final String adminName;

    public AdminBootstrap(EmployeeRepo repo, PasswordEncoder encoder,
                          @Value("${app.admin.email:}") String adminEmail,
                          @Value("${app.admin.password:}") String adminPassword,
                          @Value("${app.admin.name:Administrator}") String adminName) {
        this.repo = repo;
        this.encoder = encoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.adminName = adminName;
    }

    @Override
    public void run(String... args) {
        if (repo.existsByRole(Role.ADMIN)) {
            return;
        }
        if (adminEmail.isBlank() || adminPassword.length() < 8) {
            log.warn("No admin account exists and app.admin.email / app.admin.password "
                    + "(at least 8 characters) are not set, so nobody can sign in.");
            return;
        }

        // The admin is stored as an Employee row. Salary and age are placeholders:
        // edit them in the dashboard after the first login.
        Employee admin = new Employee(adminName, adminEmail.trim().toLowerCase(Locale.ROOT),
                encoder.encode(adminPassword), Role.ADMIN, BigDecimal.ONE, Gender.OTHER, 30);
        repo.save(admin);
        log.info("Created the initial admin account for {}", admin.getEmail());
    }
}
