package vn.ptit.pino.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.List;

public final class VrDtos {
    private VrDtos() {}

    public record StepResultDto(
            String id,
            String action,
            Integer required,
            Integer done,
            Boolean completed,
            Float completedAtSecond
    ) {}

    public record SessionErrorDto(
            String type,
            String action,
            String stepId,
            Float atSecond,
            String message
    ) {}

    /** Khớp 100% trường JSON từ vr/Assets/PIno/Scripts/Scenario/SessionResult.cs */
    public record SessionUploadRequest(
            @NotBlank String scenarioId,
            String scenarioName,
            String difficulty,
            String startedAtUtc,
            Boolean success,
            Boolean aborted,
            Float reactionSeconds,
            Float totalSeconds,
            List<StepResultDto> steps,
            List<SessionErrorDto> errors,
            List<String> reviewLessons
    ) {}

    public record SessionUploadResponse(
            Long sessionId,
            String claimCode,
            Instant expiresAt
    ) {}

    public record ClaimRequest(@NotBlank String claimCode) {}

    /** Lời dặn nhẹ nhàng gắn trực tiếp với vùng sáng trên mô hình 3D (không chấm điểm thi cử) */
    public record GentleNoteDto(
            String kind,          // "praise" | "remember"
            String title,
            String detail,
            String hotspotZone,   // "head_tilt" | "back_zone" | "chest_zone" | "forearm_support"
            String pose3dId
    ) {}

    public record VrSessionDetailDto(
            Long sessionId,
            String claimCode,
            boolean claimed,
            String scenarioId,
            String scenarioName,
            String difficulty,
            String startedAtUtc,
            boolean success,
            boolean aborted,
            float reactionSeconds,
            float totalSeconds,
            List<StepResultDto> steps,
            List<SessionErrorDto> errors,
            List<GentleNoteDto> gentleNotes,
            String recommendedPose3dId,
            Instant createdAt
    ) {}
}
