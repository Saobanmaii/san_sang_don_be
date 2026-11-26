package vn.ptit.pino.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public final class ContentDtos {
    private ContentDtos() {}

    public record SourceCitation(String name, String url) {}

    // 1. Bé khóc mãi
    public record QuickCheckItem(String id, String title, String hint, String action) {}

    public record SoothingStep(int step, String title, String detail, String pose3dId, int rhythmBpm) {}

    public record CryingGuideResponse(
            int ageWeeks,
            String summary,
            List<QuickCheckItem> quickChecks,
            List<SoothingStep> soothingSteps,
            List<String> redFlags,
            String parentSelfCareTip,
            String source
    ) {}

    // 2. Hỏi đáp nửa đêm
    public record QaSuggestionDto(String id, String question, String category) {}

    public record QaAskRequest(@NotBlank String question, String stage, Integer ageWeeks) {}

    public record QaAskResponse(
            boolean isEmergency,
            String emergencyBanner,
            String title,
            String answer,
            List<String> steps,
            List<String> whenToSeeDoctor,
            List<SourceCitation> sources,
            String relatedPose3dId
    ) {}

    // 3. Bé thế này có bình thường không
    public record NormalityCategoryDto(
            String id,
            String title,
            List<String> normalSigns,
            List<String> warningSigns,
            String source
    ) {}

    public record NormalityCheckResponse(
            int ageWeeks,
            String ageRangeLabel,
            List<NormalityCategoryDto> categories
    ) {}

    // 4. Lộ trình Mang bầu -> 3 tuổi + Thẻ bỏ túi 5 giây
    public record PocketTipDto(String question, String shortAnswer, String pose3dId) {}

    public record MilestoneDto(
            String id,
            String stage, // PREGNANCY | POSTPARTUM
            String label,
            String title,
            String wonderWeekNote,
            List<String> upcomingChanges,
            List<String> routineAdjustments,
            List<String> chokingHazards,
            String recommendedVrScenario,
            PocketTipDto pocketTip,
            String image,
            String source
    ) {}

    // 5. Mô hình 3D Toàn cảnh 360°
    public record Pose3dDto(
            String id,
            String title,
            String subtitle,
            String category,      // "daily" | "first_aid"
            String mantra,
            int tiltDeg,
            boolean supine,
            String hotspotZone,   // "forearm_support" | "head_tilt" | "back_zone" | "chest_zone" | "crib_safe" | "side_recovery"
            String hotspotLabel,
            int rhythmCount,
            int rhythmBpm,
            List<String> steps,
            String gentleReminder,
            String source
    ) {}

    // 7. Cẩm nang cấp cứu Offline
    public record EmergencyStepDto(int step, String title, String detail, String image, String pose3dId, int rhythmCount) {}

    public record EmergencyGuideDto(
            String id,
            String title,
            String ageGroup,
            String mantra,
            List<String> call115When,
            List<String> doNotDo,
            List<EmergencyStepDto> steps,
            String source
    ) {}
}
