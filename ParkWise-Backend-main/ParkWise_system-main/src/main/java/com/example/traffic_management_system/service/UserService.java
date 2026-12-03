
        package com.example.traffic_management_system.service;

import com.example.traffic_management_system.entity.Role;
import com.example.traffic_management_system.entity.User;
import com.example.traffic_management_system.respository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /*
     * PUBLIC USER REGISTRATION
     *
     * Anyone can register.
     * But the role is ALWAYS USER.
     *
     * Client cannot create ADMIN/OFFICER through this API.
     */
    public User saveUser(User user) {

        if (user == null) {
            throw new RuntimeException(
                    "User data required"
            );
        }

        if (user.getUserName() == null ||
                user.getUserName().isBlank()) {

            throw new RuntimeException(
                    "Username required"
            );
        }

        if (user.getUserEmail() == null ||
                user.getUserEmail().isBlank()) {

            throw new RuntimeException(
                    "Email required"
            );
        }

        if (user.getUserPassword() == null ||
                user.getUserPassword().isBlank()) {

            throw new RuntimeException(
                    "Password required"
            );
        }

        if (userRepository.existsByUserEmail(
                user.getUserEmail()
        )) {

            throw new RuntimeException(
                    "Email already registered"
            );
        }

        /*
         * IMPORTANT:
         * Ignore whatever role the client sends.
         */
        user.setRole(Role.USER);

        /*
         * New normal users are not officers.
         */
        user.setOfficerActivated(false);
        user.setOfficerActivationCode(null);

        /*
         * Never store plain-text password.
         */
        user.setUserPassword(
                passwordEncoder.encode(
                        user.getUserPassword()
                )
        );

        return userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        ));
    }

    public User deleteUserById(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        ));

        userRepository.delete(user);

        return user;
    }

    public User updateUser(
            Long id,
            User updatedUser
    ) {

        User user = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "User not found"
                        ));

        if (updatedUser.getUserName() == null ||
                updatedUser.getUserName().isBlank()) {

            throw new RuntimeException(
                    "Username required"
            );
        }

        if (updatedUser.getUserEmail() == null ||
                updatedUser.getUserEmail().isBlank()) {

            throw new RuntimeException(
                    "Email required"
            );
        }

        user.setUserName(
                updatedUser.getUserName()
        );

        user.setUserEmail(
                updatedUser.getUserEmail()
        );

        /*
         * Password is updated only when supplied.
         */
        if (updatedUser.getUserPassword() != null &&
                !updatedUser.getUserPassword().isBlank()) {

            user.setUserPassword(
                    passwordEncoder.encode(
                            updatedUser.getUserPassword()
                    )
            );
        }

        /*
         * Do NOT allow normal user update
         * to change their role.
         */
        return userRepository.save(user);
    }
}
