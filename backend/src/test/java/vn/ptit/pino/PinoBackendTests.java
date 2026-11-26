package vn.ptit.pino;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:pinotest;MODE=MySQL;DATABASE_TO_LOWER=TRUE;DB_CLOSE_DELAY=-1"
})
class PinoBackendTests {

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper objectMapper;

    @Test
    void publicEndpointsWorkWithoutLogin() throws Exception {
        mvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));

        mvc.perform(get("/api/crying-guide").param("ageWeeks", "6"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quickChecks", hasSize(4)))
                .andExpect(jsonPath("$.soothingSteps", hasSize(4)));

        mvc.perform(get("/api/normality-check").param("ageWeeks", "6"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categories", hasSize(greaterThanOrEqualTo(4))));

        mvc.perform(get("/api/milestones").param("stage", "PREGNANCY"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)));

        mvc.perform(get("/api/poses-3d"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(6)));

        mvc.perform(get("/api/emergency-guides"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(4)));
    }

    @Test
    void qaTriggersRedFlagEmergencyForDangerousSymptoms() throws Exception {
        mvc.perform(post("/api/qa/ask")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"question":"Bé 2 tháng tuổi bị tím môi và sốt 39 độ","stage":"POSTPARTUM","ageWeeks":8}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isEmergency").value(true))
                .andExpect(jsonPath("$.emergencyBanner", containsString("115")));

        mvc.perform(post("/api/qa/ask")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"question":"Bé vừa bú xong bị trớ sữa qua mũi","stage":"POSTPARTUM","ageWeeks":6}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isEmergency").value(false))
                .andExpect(jsonPath("$.relatedPose3dId").value("burp_spitup"));
    }

    @Test
    void vrUploadLookupAndClaimFlowWithJwtWorks() throws Exception {
        // Seeded demo code 482910 works immediately without login
        mvc.perform(get("/api/vr/sessions/code/482910"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.claimCode").value("482910"))
                .andExpect(jsonPath("$.gentleNotes", hasSize(greaterThanOrEqualTo(2))));

        // Reject wrong VR device key
        mvc.perform(post("/api/vr/sessions")
                        .header("X-Device-Key", "wrong-key")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"scenarioId":"choking_01","scenarioName":"Sặc sữa","success":true}
                                """))
                .andExpect(status().isUnauthorized());

        // Valid upload from Unity VR
        MvcResult uploadRes = mvc.perform(post("/api/vr/sessions")
                        .header("X-Device-Key", "pino-dev-device-key")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "scenarioId": "choking_01",
                                  "scenarioName": "Sơ cứu sặc sữa",
                                  "difficulty": "easy",
                                  "startedAtUtc": "2026-11-23T12:00:00Z",
                                  "success": true,
                                  "aborted": false,
                                  "reactionSeconds": 2.8,
                                  "totalSeconds": 25.0,
                                  "steps": [
                                    {"id":"turn_prone","action":"turn_prone","required":1,"done":1,"completed":true,"completedAtSecond":3.5}
                                  ],
                                  "errors": [
                                    {"type":"wrong_zone","action":"chest_thrust","stepId":"chest_thrusts","atSecond":20.0,"message":"Ấn hơi lệch ngực"}
                                  ],
                                  "reviewLessons": ["so-cuu-sac-sua"]
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.claimCode", hasLength(6)))
                .andReturn();

        JsonNode uploadJson = objectMapper.readTree(uploadRes.getResponse().getContentAsString());
        String code = uploadJson.get("claimCode").asText();

        // Register user & claim session into personal 3D notebook
        MvcResult authRes = mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"bo.may@example.com","password":"secret123","fullName":"Bố Bé Mây","role":"FATHER"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();

        String token = objectMapper.readTree(authRes.getResponse().getContentAsString()).get("token").asText();

        // Update profile to BOY + POSTPARTUM
        mvc.perform(put("/api/me/profile")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"stage":"POSTPARTUM","babyGender":"BOY","babyName":"Bé Sóc"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.babyGender").value("BOY"))
                .andExpect(jsonPath("$.babyName").value("Bé Sóc"));

        // Claim the uploaded VR session
        mvc.perform(post("/api/vr/sessions/claim")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"claimCode\":\"" + code + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.claimed").value(true))
                .andExpect(jsonPath("$.gentleNotes[?(@.hotspotZone=='chest_zone')]").isNotEmpty());

        // List my saved sessions
        mvc.perform(get("/api/me/sessions")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].claimCode").value(code));
    }
}
