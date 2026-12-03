
        package com.example.traffic_management_system;

import com.example.traffic_management_system.entity.Role;
import com.example.traffic_management_system.entity.User;
import com.example.traffic_management_system.respository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    public DataInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (!userRepository.existsByUserEmail(adminEmail)) {

            User admin = new User();

            admin.setUserName("System Admin");
            admin.setUserEmail(adminEmail);

            admin.setUserPassword(
                    passwordEncoder.encode(adminPassword)
            );

            admin.setRole(Role.ADMIN);

            admin.setOfficerActivated(true);
            admin.setOfficerActivationCode(null);

            userRepository.save(admin);

            System.out.println(
                    "Initial ADMIN account created."
            );
        }
    }
}
