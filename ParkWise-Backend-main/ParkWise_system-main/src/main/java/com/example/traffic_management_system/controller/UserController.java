
        package com.example.traffic_management_system.controller;

import com.example.traffic_management_system.entity.User;
import com.example.traffic_management_system.service.UserService;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /*
     * PUBLIC REGISTRATION
     *
     * Every new registration becomes USER.
     */
    @PostMapping
    public User saveUser(@RequestBody User user) {
        return userService.saveUser(user);
    }

    /*
     * Get logged-in user's profile
     */
    @GetMapping("/me")
    public User getMyProfile() {

        String userId =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getName();

        return userService.getUserById(
                Long.parseLong(userId)
        );
    }

    /*
     * Get user by ID
     * ADMIN / TRAFFIC_OFFICER only
     */
    @GetMapping("/{id}")
    public User getUserById(
            @PathVariable Long id
    ) {
        return userService.getUserById(id);
    }

    /*
     * Get all users
     */
    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    /*
     * Update user
     */
    @PutMapping("/{id}")
    public User updateUser(
            @PathVariable Long id,
            @RequestBody User user
    ) {
        return userService.updateUser(id, user);
    }

    /*
     * Delete user
     */
    @DeleteMapping("/{id}")
    public User deleteUser(
            @PathVariable Long id
    ) {
        return userService.deleteUserById(id);
    }
}
