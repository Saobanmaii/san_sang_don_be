package vn.ptit.pino.controller;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vn.ptit.pino.service.AiConsultService;
import vn.ptit.pino.service.AiConsultService.FoodConsultResponse;
import vn.ptit.pino.service.AiConsultService.SymptomConsultResponse;

@RestController
@RequestMapping("/api/ai")
public class AiConsultController {

    public record FoodCheckRequest(@NotBlank @Size(max = 300) String query, Integer pregnancyWeek) {}

    /** query có thể trống khi người dùng chỉ chọn màu phân. */
    public record SymptomCheckRequest(@Size(max = 300) String query, @Size(max = 30) String stoolColor,
                                      @Size(max = 30) String stage, Integer ageWeeks) {}

    private final AiConsultService service;

    public AiConsultController(AiConsultService service) {
        this.service = service;
    }

    @PostMapping("/food-check")
    public FoodConsultResponse foodCheck(@Valid @RequestBody FoodCheckRequest req) {
        return service.checkFood(req.query(), req.pregnancyWeek() == null ? 0 : req.pregnancyWeek());
    }

    @PostMapping("/symptom-check")
    public SymptomConsultResponse symptomCheck(@Valid @RequestBody SymptomCheckRequest req) {
        // -1 = chưa biết tuổi: service xử lý theo hướng thận trọng.
        int ageWeeks = req.ageWeeks() == null ? -1 : Math.max(-1, req.ageWeeks());
        return service.checkSymptom(req.query(), req.stoolColor(), req.stage(), ageWeeks);
    }
}
