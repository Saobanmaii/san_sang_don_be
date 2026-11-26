package vn.ptit.pino.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6, max = 100) String password,
            @NotBlank @Size(max = 120) String fullName,
            String role
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record UpdateProfileRequest(
            String stage,
            String babyGender,
            String babyName,
            Integer pregnancyWeek,
            LocalDate babyBirthDate,
            Boolean vitaminDEnabled,
            String vitaminDTime,
            LocalDate vitaminDTakenDate
    ) {}

    public record UserProfileDto(
            Long id,
            String email,
            String fullName,
            String role,
            String stage,
            String babyGender,
            String babyName,
            Integer pregnancyWeek,
            LocalDate babyBirthDate,
            boolean vitaminDEnabled,
            String vitaminDTime,
            LocalDate vitaminDTakenDate
    ) {}

    public record AuthResponse(String token, UserProfileDto user) {}
}
