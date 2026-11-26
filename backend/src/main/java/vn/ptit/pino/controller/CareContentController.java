package vn.ptit.pino.controller;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.*;
import vn.ptit.pino.dto.ContentDtos.*;
import vn.ptit.pino.service.CareContentService;

@RestController
@RequestMapping("/api")
public class CareContentController {

    private final CareContentService contentService;

    public CareContentController(CareContentService contentService) {
        this.contentService = contentService;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok", "service", "pino-backend");
    }

    @GetMapping("/crying-guide")
    public CryingGuideResponse cryingGuide(@RequestParam(defaultValue = "6") int ageWeeks) {
        return contentService.getCryingGuide(Math.max(0, ageWeeks));
    }

    @GetMapping("/qa/suggestions")
    public List<QaSuggestionDto> qaSuggestions(
            @RequestParam(defaultValue = "POSTPARTUM") String stage,
            @RequestParam(defaultValue = "6") int ageWeeks
    ) {
        return contentService.getQaSuggestions(stage, Math.max(0, ageWeeks));
    }

    @PostMapping("/qa/ask")
    public QaAskResponse askQa(@Valid @RequestBody QaAskRequest req) {
        return contentService.askQuestion(req);
    }

    @GetMapping("/normality-check")
    public NormalityCheckResponse normalityCheck(@RequestParam(defaultValue = "6") int ageWeeks) {
        return contentService.getNormalityCheck(Math.max(0, ageWeeks));
    }

    @GetMapping("/milestones")
    public List<MilestoneDto> milestones(
            @RequestParam(defaultValue = "POSTPARTUM") String stage,
            @RequestParam(defaultValue = "6") int ageWeeks
    ) {
        return contentService.getMilestones(stage, Math.max(0, ageWeeks));
    }

    @GetMapping("/poses-3d")
    public List<Pose3dDto> poses3d() {
        return contentService.getPoses3d();
    }

    @GetMapping("/emergency-guides")
    public List<EmergencyGuideDto> emergencyGuides() {
        return contentService.getEmergencyGuides();
    }
}
