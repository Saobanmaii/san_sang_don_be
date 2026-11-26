package vn.ptit.pino.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.ptit.pino.dto.AuthDtos.*;
import vn.ptit.pino.model.UserAccount;
import vn.ptit.pino.repository.UserAccountRepository;

@Service
public class AuthService {

    private final UserAccountRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserAccountRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email này đã được đăng ký rồi.");
        }
        UserAccount u = new UserAccount();
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(req.password()));
        u.setFullName(req.fullName().trim());
        u.setRole("FATHER".equalsIgnoreCase(req.role()) ? "FATHER" : "MOTHER");
        users.save(u);
        return new AuthResponse(jwtService.createToken(u), toDto(u));
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        UserAccount u = users.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sai email hoặc mật khẩu."));
        if (!passwordEncoder.matches(req.password(), u.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sai email hoặc mật khẩu.");
        }
        return new AuthResponse(jwtService.createToken(u), toDto(u));
    }

    public UserProfileDto getProfile(Long userId) {
        UserAccount u = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản."));
        return toDto(u);
    }

    @Transactional
    public UserProfileDto updateProfile(Long userId, UpdateProfileRequest req) {
        UserAccount u = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản."));
        if (req.stage() != null && ("PREGNANCY".equalsIgnoreCase(req.stage()) || "POSTPARTUM".equalsIgnoreCase(req.stage()))) {
            u.setStage(req.stage().toUpperCase());
        }
        if (req.babyGender() != null && ("MIX".equalsIgnoreCase(req.babyGender()) || "GIRL".equalsIgnoreCase(req.babyGender()) || "BOY".equalsIgnoreCase(req.babyGender()))) {
            u.setBabyGender(req.babyGender().toUpperCase());
        }
        if (req.babyName() != null && !req.babyName().isBlank()) {
            u.setBabyName(req.babyName().trim());
        }
        if (req.pregnancyWeek() != null && req.pregnancyWeek() >= 4 && req.pregnancyWeek() <= 42) {
            u.setPregnancyWeek(req.pregnancyWeek());
        }
        if (req.babyBirthDate() != null) {
            u.setBabyBirthDate(req.babyBirthDate());
        }
        if (req.vitaminDEnabled() != null) {
            u.setVitaminDEnabled(req.vitaminDEnabled());
        }
        if (req.vitaminDTime() != null && !req.vitaminDTime().isBlank()) {
            u.setVitaminDTime(req.vitaminDTime().trim());
        }
        if (req.vitaminDTakenDate() != null) {
            u.setVitaminDTakenDate(req.vitaminDTakenDate());
        }
        users.save(u);
        return toDto(u);
    }

    public static UserProfileDto toDto(UserAccount u) {
        return new UserProfileDto(
                u.getId(), u.getEmail(), u.getFullName(), u.getRole(),
                u.getStage(), u.getBabyGender(), u.getBabyName(),
                u.getPregnancyWeek(), u.getBabyBirthDate(),
                u.isVitaminDEnabled(), u.getVitaminDTime(), u.getVitaminDTakenDate()
        );
    }
}
