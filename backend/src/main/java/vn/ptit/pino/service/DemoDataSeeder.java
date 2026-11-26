package vn.ptit.pino.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import vn.ptit.pino.model.VrErrorRecord;
import vn.ptit.pino.model.VrSession;
import vn.ptit.pino.model.VrStepRecord;
import vn.ptit.pino.repository.VrSessionRepository;

/**
 * Tạo sẵn 2 mã VR mẫu (482910 và 251126) khi khởi động để người dùng và giám khảo
 * có thể nhập mã 6 số xem ngay Sổ tay 3D mà chưa cần nối trực tiếp kính Quest.
 */
@Component
public class DemoDataSeeder implements CommandLineRunner {

    private final VrSessionRepository vrRepo;

    public DemoDataSeeder(VrSessionRepository vrRepo) {
        this.vrRepo = vrRepo;
    }

    @Override
    public void run(String... args) {
        seedDemoSession("482910", true, true);
        seedDemoSession("251126", true, false);
    }

    private void seedDemoSession(String code, boolean success, boolean includeGentleReminder) {
        if (vrRepo.existsByClaimCode(code)) {
            return;
        }
        VrSession s = new VrSession();
        s.setClaimCode(code);
        s.setExpiresAt(Instant.now().plus(365, ChronoUnit.DAYS));
        s.setScenarioId("choking_01");
        s.setScenarioName("Sơ cứu bé sặc sữa (VR v0.1.3)");
        s.setDifficulty("easy");
        s.setStartedAtUtc(Instant.now().minus(15, ChronoUnit.MINUTES).toString());
        s.setSuccess(success);
        s.setAborted(false);
        s.setReactionSeconds(includeGentleReminder ? 3.4f : 2.1f);
        s.setTotalSeconds(includeGentleReminder ? 28.5f : 22.8f);
        s.setReviewLessonsCsv("so-cuu-sac-sua");

        s.addStep(step("turn_prone", "turn_prone", 1, 1, true, 4.2f));
        s.addStep(step("back_blows", "back_blow", 5, 5, true, 13.8f));
        s.addStep(step("turn_supine", "turn_supine", 1, 1, true, 18.0f));
        s.addStep(step("chest_thrusts", "chest_thrust", 5, 5, true, 26.5f));

        if (includeGentleReminder) {
            VrErrorRecord e = new VrErrorRecord();
            e.setErrorType("wrong_pose");
            e.setAction("turn_prone");
            e.setStepId("turn_prone");
            e.setAtSecond(3.6f);
            e.setMessage("Lúc mới lật úp đầu bé còn hơi ngang, cần hạ đầu bé thấp hơn ngực 25°");
            s.addError(e);
        }

        vrRepo.save(s);
    }

    private static VrStepRecord step(String id, String action, int req, int done, boolean ok, float sec) {
        VrStepRecord r = new VrStepRecord();
        r.setStepId(id);
        r.setAction(action);
        r.setRequiredCount(req);
        r.setDoneCount(done);
        r.setCompleted(ok);
        r.setCompletedAtSecond(sec);
        return r;
    }
}
