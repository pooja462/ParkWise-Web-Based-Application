
package com.example.traffic_management_system.auth.Service;

import com.example.traffic_management_system.auth.Dto.LoginRequest;
import com.example.traffic_management_system.auth.Dto.LoginResponse;
import com.example.traffic_management_system.auth.Dto.OfficerCreateRequest;
import com.example.traffic_management_system.auth.Dto.OfficerCreateResponse;
import com.example.traffic_management_system.entity.Role;
import com.example.traffic_management_system.entity.User;
import com.example.traffic_management_system.respository.UserRepository;
import com.example.traffic_management_system.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Random;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }
    public List<User> getAllOfficers() {

        return userRepository.findByRole(Role.TRAFFIC_OFFICER);
    }
    public LoginResponse login(LoginRequest request) {

        if (request == null) {
            throw new RuntimeException("Login data required");
        }

        if (request.getUserEmail() == null ||
                request.getUserEmail().isBlank()) {

            throw new RuntimeException("Email required");
        }

        if (request.getUserPassword() == null ||
                request.getUserPassword().isBlank()) {

            throw new RuntimeException("Password required");
        }

        User user = userRepository
                .findByUserEmail(request.getUserEmail())
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(
                request.getUserPassword(),
                user.getUserPassword()
        )) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        /*
         * Traffic Officer must provide the officer code.
         */
        if (user.getRole() == Role.TRAFFIC_OFFICER) {

            if (!user.isOfficerActivated()) {
                throw new RuntimeException(
                        "Traffic officer account is not activated"
                );
            }

            if (request.getOfficerCode() == null ||
                    request.getOfficerCode().isBlank()) {

                throw new RuntimeException(
                        "Officer code required"
                );
            }

            if (user.getOfficerActivationCode() == null ||
                    !passwordEncoder.matches(
                            request.getOfficerCode(),
                            user.getOfficerActivationCode()
                    )) {

                throw new RuntimeException(
                        "Invalid officer code"
                );
            }
        }

        String token = jwtService.generateToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);
        LoginResponse response = new LoginResponse();
        response.setRefreshToken(refreshToken);
        response.setMessage("Successfully logged in");
        response.setToken(token);

        return response;
    }
    public LoginResponse refreshAccessToken(String refreshToken) {

        if (refreshToken == null ||
                !jwtService.validateRefreshToken(refreshToken)) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid or expired refresh token"
            );
        }

        Long userId = Long.parseLong(
                jwtService.extractUserId(refreshToken)
        );

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"
                        )
                );

        String newAccessToken = jwtService.generateToken(user);

        LoginResponse response = new LoginResponse();
        response.setMessage("Token refreshed successfully");
        response.setToken(newAccessToken);

        return response;
    }
    /*
     * ADMIN creates a Traffic Officer.
     */
    public OfficerCreateResponse createOfficer(
            OfficerCreateRequest request
    ) {

        if (request == null) {
            throw new RuntimeException(
                    "Officer data required"
            );
        }

        if (request.getUserName() == null ||
                request.getUserName().isBlank()) {

            throw new RuntimeException(
                    "Officer name required"
            );
        }

        if (request.getUserEmail() == null ||
                request.getUserEmail().isBlank()) {

            throw new RuntimeException(
                    "Officer email required"
            );
        }

        if (request.getUserPassword() == null ||
                request.getUserPassword().isBlank()) {

            throw new RuntimeException(
                    "Officer password required"
            );
        }

        if (userRepository.existsByUserEmail(
                request.getUserEmail()
        )) {

            throw new RuntimeException(
                    "Email already registered"
            );
        }

        /*
         * Generate a 6-digit officer code.
         */
        String officerCode = generateOfficerCode();

        User officer = new User();

        officer.setUserName(request.getUserName());
        officer.setUserEmail(request.getUserEmail());

        officer.setUserPassword(
                passwordEncoder.encode(
                        request.getUserPassword()
                )
        );

        officer.setRole(Role.TRAFFIC_OFFICER);

        officer.setOfficerActivated(true);

        /*
         * Never store the actual officer code.
         * Store only its BCrypt hash.
         */
        officer.setOfficerActivationCode(
                passwordEncoder.encode(officerCode)
        );

        userRepository.save(officer);

        /*
         * The plain code is returned only at creation time.
         */
        return new OfficerCreateResponse(
                "Traffic officer created successfully",
                officer.getUserEmail(),
                officerCode
        );
    }

    private String generateOfficerCode() {

        Random random = new Random();

        int code = 100000 + random.nextInt(900000);

        return String.valueOf(code);
    }
}
