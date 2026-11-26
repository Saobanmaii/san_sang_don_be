package vn.ptit.pino.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "vr_sessions")
public class VrSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 12)
    private String claimCode;

    @Column(nullable = false)
    private Instant expiresAt;

    private Long userId;

    @Column(nullable = false, length = 80)
    private String scenarioId;

    @Column(nullable = false, length = 160)
    private String scenarioName;

    @Column(length = 40)
    private String difficulty = "easy";

    @Column(length = 64)
    private String startedAtUtc;

    private boolean success;

    private boolean aborted;

    private float reactionSeconds = -1f;

    private float totalSeconds;

    @Column(length = 500)
    private String reviewLessonsCsv = "";

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("id ASC")
    private List<VrStepRecord> steps = new ArrayList<>();

    @OneToMany(mappedBy = "session", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("id ASC")
    private List<VrErrorRecord> errors = new ArrayList<>();

    public void addStep(VrStepRecord step) {
        step.setSession(this);
        steps.add(step);
    }

    public void addError(VrErrorRecord err) {
        err.setSession(this);
        errors.add(err);
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getClaimCode() { return claimCode; }
    public void setClaimCode(String claimCode) { this.claimCode = claimCode; }

    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getScenarioId() { return scenarioId; }
    public void setScenarioId(String scenarioId) { this.scenarioId = scenarioId; }

    public String getScenarioName() { return scenarioName; }
    public void setScenarioName(String scenarioName) { this.scenarioName = scenarioName; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

    public String getStartedAtUtc() { return startedAtUtc; }
    public void setStartedAtUtc(String startedAtUtc) { this.startedAtUtc = startedAtUtc; }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public boolean isAborted() { return aborted; }
    public void setAborted(boolean aborted) { this.aborted = aborted; }

    public float getReactionSeconds() { return reactionSeconds; }
    public void setReactionSeconds(float reactionSeconds) { this.reactionSeconds = reactionSeconds; }

    public float getTotalSeconds() { return totalSeconds; }
    public void setTotalSeconds(float totalSeconds) { this.totalSeconds = totalSeconds; }

    public String getReviewLessonsCsv() { return reviewLessonsCsv; }
    public void setReviewLessonsCsv(String reviewLessonsCsv) { this.reviewLessonsCsv = reviewLessonsCsv; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public List<VrStepRecord> getSteps() { return steps; }
    public void setSteps(List<VrStepRecord> steps) { this.steps = steps; }

    public List<VrErrorRecord> getErrors() { return errors; }
    public void setErrors(List<VrErrorRecord> errors) { this.errors = errors; }
}
