package vn.ptit.pino.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import vn.ptit.pino.dto.AuthDtos.*;
import vn.ptit.pino.service.AuthService;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @PostMapping("/auth/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @GetMapping("/auth/me")
    public UserProfileDto me(@AuthenticationPrincipal Jwt jwt) {
        return authService.getProfile(extractUserId(jwt));
    }

    @PutMapping("/me/profile")
    public UserProfileDto updateProfile(@AuthenticationPrincipal Jwt jwt, @RequestBody UpdateProfileRequest req) {
        return authService.updateProfile(extractUserId(jwt), req);
    }

    public static Long extractUserId(Jwt jwt) {
        if (jwt == null) return null;
        Object uid = jwt.getClaim("uid");
        if (uid instanceof Number n) return n.longValue();
        return uid != null ? Long.parseLong(uid.toString()) : null;
    }
}
