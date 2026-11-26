package vn.ptit.pino;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import vn.ptit.pino.service.AiConsultService;
import vn.ptit.pino.service.AiConsultService.FoodConsultResponse;
import vn.ptit.pino.service.AiConsultService.SymptomConsultResponse;

/** Kiểm tra luật cứng, kho đã kiểm duyệt và endpoint /api/ai/* (không gọi mạng Gemini). */
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:pinotest_ai;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1"
})
class AiConsultServiceTests {

    @Autowired
    MockMvc mvc;

    @Autowired
    AiConsultService svc;

    @Test
    void foodRawVsCooked() {
        FoodConsultResponse raw = svc.checkFood("trứng lòng đào", 20);
        assertEquals("avoid", raw.level());
        assertEquals("verified_db", raw.mode());

        FoodConsultResponse cooked = svc.checkFood("trung ga luoc chin", 20);
        assertEquals("safe", cooked.level());
        assertEquals("verified_db", cooked.mode());

        assertEquals("avoid", svc.checkFood("phở tái", 10).level());
        assertEquals("avoid", svc.checkFood("tiết canh", 10).level());
    }

    @Test
    void foodGuards() {
        assertEquals("nd100_notice", svc.checkFood("sữa công thức nào tốt cho bé", 30).mode());
        FoodConsultResponse dose = svc.checkFood("uống mấy viên sắt mỗi ngày", 20);
        assertNotEquals("ai_guarded", dose.mode());
        assertFalse(dose.summary().matches("(?s).*\\d+\\s*(mg|ml|viên).*"));
    }

    @Test
    void symptomRedFlags() {
        SymptomConsultResponse choke = svc.checkSymptom("bé bị sặc sữa tím môi", null, "POSTPARTUM", 8);
        assertEquals("emergency", choke.tier());
        assertEquals("hard_redflag", choke.mode());

        SymptomConsultResponse seizure = svc.checkSymptom("bé co giật", null, "POSTPARTUM", 40);
        assertEquals("sot-co-giat", seizure.emergencyScenarioId());

        SymptomConsultResponse fever = svc.checkSymptom("bé sốt 38 độ", null, "POSTPARTUM", 6);
        assertEquals("emergency", fever.tier());
        assertEquals("sot-so-sinh", fever.emergencyScenarioId());

        SymptomConsultResponse refuseFeed = svc.checkSymptom("bé bỏ bú", null, "POSTPARTUM", 6);
        assertEquals("emergency", refuseFeed.tier());
        assertEquals("hard_redflag", refuseFeed.mode());
        assertEquals("sot-so-sinh", refuseFeed.emergencyScenarioId());

        assertEquals("emergency", svc.checkSymptom("", "white", "POSTPARTUM", 4).tier());
        assertEquals("emergency", svc.checkSymptom("", "pale", "POSTPARTUM", 4).tier());
        assertEquals("emergency", svc.checkSymptom("", "red", "POSTPARTUM", 4).tier());
        assertEquals("emergency", svc.checkSymptom("", "black", "POSTPARTUM", 4).tier());
        assertEquals("emergency", svc.checkSymptom("", "tarry", "POSTPARTUM", 4).tier());
        assertEquals("emergency", svc.checkSymptom("ra máu đỏ tươi", null, "PREGNANCY", 0).tier());
    }

    @Test
    void symptomDbAndDoseGuard() {
        SymptomConsultResponse spit = svc.checkSymptom("bé trớ sữa sau bú", null, "POSTPARTUM", 20);
        assertEquals("verified_db", spit.mode());

        SymptomConsultResponse dose = svc.checkSymptom("cho bé uống mấy ml hạ sốt", null, "POSTPARTUM", 30);
        assertNotEquals("ai_guarded", dose.mode());
        assertNotEquals("home", dose.tier());
    }

    @Test
    void aiEndpointsWorkWithoutAuth() throws Exception {
        mvc.perform(post("/api/ai/food-check")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"query\":\"trứng lòng đào\",\"pregnancyWeek\":20}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.level").value("avoid"))
                .andExpect(jsonPath("$.mode").value("verified_db"));

        mvc.perform(post("/api/ai/symptom-check")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"query\":\"bé co giật\",\"stage\":\"POSTPARTUM\",\"ageWeeks\":24}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.tier").value("emergency"))
                .andExpect(jsonPath("$.mode").value("hard_redflag"))
                .andExpect(jsonPath("$.emergencyScenarioId").value("sot-co-giat"));
    }
}
