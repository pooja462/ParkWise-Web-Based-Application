package com.example.traffic_management_system.respository;
import com.example.traffic_management_system.entity.Role;
import com.example.traffic_management_system.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;


public interface UserRepository extends JpaRepository<User,Long> {
    boolean existsByUserEmail(String userEmail);
    Optional<User> findByUserEmail(String userEmail);
    List<User> findByRole(Role role);
}
