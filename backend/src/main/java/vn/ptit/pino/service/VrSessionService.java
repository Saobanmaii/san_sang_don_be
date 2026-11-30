package vn.ptit.pino.service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import vn.ptit.pino.config.PinoProperties;
import vn.ptit.pino.dto.VrDtos.*;
import vn.ptit.pino.model.VrErrorRecord;
import vn.ptit.pino.model.VrSession;
import vn.ptit.pino.model.VrStepRecord;
import vn.ptit.pino.repository.VrSessionRepository;

@Service
public class VrSessionService {

    private final VrSessionRepository repo;
    private final PinoProperties props;
    private final SecureRandom random = new SecureRandom();

    public VrSessionService(VrSessionRepository repo, PinoProperties props) {
        this.repo = repo;
        this.props = props;
    }

    @Transactional
    public SessionUploadResponse uploadFromVr(String deviceKeyHeader, SessionUploadRequest req) {
        String expected = props.vr() != null ? props.vr().deviceKey() : null;
        if (expected != null && !expected.isBlank() && !expected.equals(deviceKeyHeader)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Khóa thiết bị VR (X-Device-Key) không hợp lệ.");
        }

        VrSession session = new VrSession();
        session.setClaimCode(generateUniqueCode());
        int ttlHours = props.vr() != null && props.vr().codeTtlHours() > 0 ? props.vr().codeTtlHours() : 24;
        session.setExpiresAt(Instant.now().plus(ttlHours, ChronoUnit.HOURS));
        session.setScenarioId(req.scenarioId());
        session.setScenarioName(req.scenarioName() != null && !req.scenarioName().isBlank() ? req.scenarioName() : req.scenarioId());
        session.setDifficulty(req.difficulty() != null ? req.difficulty() : "easy");
        session.setStartedAtUtc(req.startedAtUtc());
        session.setSuccess(Boolean.TRUE.equals(req.success()));
        session.setAborted(Boolean.TRUE.equals(req.aborted()));
        session.setReactionSeconds(req.reactionSeconds() != null ? req.reactionSeconds() : -1f);
        session.setTotalSeconds(req.totalSeconds() != null ? req.totalSeconds() : 0f);
        session.setReviewLessonsCsv(req.reviewLessons() != null ? String.join(",", req.reviewLessons()) : "");

        if (req.steps() != null) {
            for (StepResultDto st : req.steps()) {
                VrStepRecord r = new VrStepRecord();
                r.setStepId(st.id());
                r.setAction(st.action());
                r.setRequiredCount(st.required() != null ? st.required() : 0);
                r.setDoneCount(st.done() != null ? st.done() : 0);
                r.setCompleted(Boolean.TRUE.equals(st.completed()));
                r.setCompletedAtSecond(st.completedAtSecond() != null ? st.completedAtSecond() : -1f);
                session.addStep(r);
            }
        }

        if (req.errors() != null) {
            for (SessionErrorDto er : req.errors()) {
                VrErrorRecord r = new VrErrorRecord();
                r.setErrorType(er.type());
                r.setAction(er.action());
                r.setStepId(er.stepId());
                r.setAtSecond(er.atSecond() != null ? er.atSecond() : 0f);
                r.setMessage(er.message());
                session.addError(r);
            }
        }

        VrSession saved = repo.save(session);
        return new SessionUploadResponse(saved.getId(), saved.getClaimCode(), saved.getExpiresAt());
    }

    public VrSessionDetailDto getByCode(String rawCode) {
        String code = normalizeCode(rawCode);
        VrSession s = repo.findByClaimCode(code)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy mã buổi tập " + code + ". Bạn thử mã mẫu 482910 hoặc 251126 nhé!"));
        return toDetail(s);
    }

    @Transactional
    public VrSessionDetailDto claimSession(String rawCode, Long userId) {
        String code = normalizeCode(rawCode);
        VrSession s = repo.findByClaimCode(code)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy mã buổi tập " + code + "."));
        if (userId != null && s.getUserId() == null) {
            s.setUserId(userId);
            repo.save(s);
        }
        return toDetail(s);
    }

    public List<VrSessionDetailDto> listForUser(Long userId) {
        return repo.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toDetail)
                .toList();
    }

    private String normalizeCode(String raw) {
        if (raw == null) return "";
        return raw.replaceAll("\\D", "");
    }

    private String generateUniqueCode() {
        for (int i = 0; i < 30; i++) {
            String code = String.format("%06d", random.nextInt(1_000_000));
            if (!repo.existsByClaimCode(code)) {
                return code;
            }
        }
        return String.valueOf(System.currentTimeMillis() % 1_000_000L);
    }

    public VrSessionDetailDto toDetail(VrSession s) {
        List<StepResultDto> steps = s.getSteps().stream()
                .map(r -> new StepResultDto(r.getStepId(), r.getAction(), r.getRequiredCount(), r.getDoneCount(), r.isCompleted(), r.getCompletedAtSecond()))
                .toList();
        List<SessionErrorDto> errors = s.getErrors().stream()
                .map(r -> new SessionErrorDto(r.getErrorType(), r.getAction(), r.getStepId(), r.getAtSecond(), r.getMessage()))
                .toList();

        List<GentleNoteDto> notes = buildGentleNotes(s);
        String recommendedPose = notes.stream()
                .filter(n -> "remember".equals(n.kind()))
                .map(GentleNoteDto::pose3dId)
                .findFirst()
                .orElse("choking_back_blow");

        return new VrSessionDetailDto(
                s.getId(), s.getClaimCode(), s.getUserId() != null,
                s.getScenarioId(), s.getScenarioName(), s.getDifficulty(),
                s.getStartedAtUtc(), s.isSuccess(), s.isAborted(),
                s.getReactionSeconds(), s.getTotalSeconds(),
                steps, errors, notes, recommendedPose, s.getCreatedAt()
        );
    }

    /** Chuyển dữ liệu buổi tập VR thành lời dặn nhẹ nhàng gắn với vùng sáng 3D (không thi cử/chấm điểm gắt) */
    private List<GentleNoteDto> buildGentleNotes(VrSession s) {
        List<GentleNoteDto> notes = new ArrayList<>();

        long completedSteps = s.getSteps().stream().filter(VrStepRecord::isCompleted).count();
        if (completedSteps > 0) {
            notes.add(new GentleNoteDto(
                    "praise",
                    "Bố mẹ đã làm rất bình tĩnh!",
                    "Trong buổi tập vừa rồi bạn đã thực hiện trôi chảy " + completedSteps + "/" + s.getSteps().size()
                            + " bước và giữ tay vững khi thao tác với bé.",
                    "forearm_support",
                    "choking_back_blow"
            ));
        }

        for (VrErrorRecord err : s.getErrors()) {
            String type = err.getErrorType() == null ? "" : err.getErrorType().toLowerCase(Locale.ROOT);
            String msg = err.getMessage() == null ? "" : err.getMessage().toLowerCase(Locale.ROOT);
            if ("drop_baby".equals(type)) {
                notes.add(new GentleNoteDto(
                        "remember",
                        "Ôm sát cẳng tay vào thân khi xoay bé",
                        "Khi lật bé, hãy kẹp gọn bé giữa 2 cẳng tay và khép nhẹ khuỷu tay vào hông để bé không bị trượt nghiêng nhé.",
                        "forearm_support",
                        "choking_back_blow"
                ));
            } else if (type.contains("pose") || msg.contains("đầu") || msg.contains("head")) {
                notes.add(new GentleNoteDto(
                        "remember",
                        "Giữ đầu bé thấp hơn ngực",
                        "Xoay mô hình 3D góc nghiêng để nhớ lại cảm giác hạ cổ tay thấp hơn khuỷu — trọng lực sẽ giúp dị vật/sữa thoát ra rất nhanh.",
                        "head_tilt",
                        "choking_back_blow"
                ));
            } else if (type.contains("zone") && (msg.contains("ngực") || "chest_thrust".equalsIgnoreCase(err.getAction()))) {
                notes.add(new GentleNoteDto(
                        "remember",
                        "Điểm ấn ngực: ngay dưới đường nối 2 núm vú",
                        "Nhìn điểm sáng màu hồng trên ngực mô hình 3D: đặt 2 ngón tay giữa xương ức, tránh ấn quá thấp xuống vùng bụng bé.",
                        "chest_zone",
                        "choking_chest_thrust"
                ));
            } else if (type.contains("zone") || "back_blow".equalsIgnoreCase(err.getAction())) {
                notes.add(new GentleNoteDto(
                        "remember",
                        "Điểm vỗ lưng: giữa hai xương bả vai",
                        "Dùng gót bàn tay vỗ dứt khoát vào vùng điểm sáng giữa 2 bả vai bé, hướng lực hơi chếch lên phía đầu.",
                        "back_zone",
                        "choking_back_blow"
                ));
            } else if ("advice_followed".equals(type)) {
                notes.add(new GentleNoteDto(
                        "remember",
                        "Không cho uống nước hoặc móc họng khi bé sặc",
                        "Khi bé đang sặc sữa, tuyệt đối không đổ nước hay đưa ngón tay vào miệng bé vì có thể đẩy sữa vào sâu hơn.",
                        "head_tilt",
                        "choking_back_blow"
                ));
            } else {
                notes.add(new GentleNoteDto(
                        "remember",
                        "Nhớ lại khẩu quyết 5 Vỗ Lưng – 5 Ấn Ngực",
                        err.getMessage() != null && !err.getMessage().isBlank()
                                ? err.getMessage()
                                : "Xem lại mô hình 3D 10 giây để ghi nhớ thứ tự: Lật úp đầu thấp → 5 vỗ lưng → Lật ngửa → 5 ấn ngực.",
                        "back_zone",
                        "choking_back_blow"
                ));
            }
        }

        if (s.getErrors().isEmpty()) {
            notes.add(new GentleNoteDto(
                    "praise",
                    "Thao tác cực kỳ chuẩn xác!",
                    "Bạn đã giữ đầu bé thấp, vỗ đúng giữa 2 bả vai và ấn ngực chuẩn nhịp 5-5. Thỉnh thoảng mở mô hình 3D lướt 5 giây là nhớ mãi cảm giác tay nhé!",
                    "back_zone",
                    "choking_back_blow"
            ));
        }

        return notes;
    }
}
