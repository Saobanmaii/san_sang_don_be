package vn.ptit.pino.model;

import jakarta.persistence.*;

@Entity
@Table(name = "vr_step_results")
public class VrStepRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private VrSession session;

    @Column(length = 80)
    private String stepId;

    @Column(length = 80)
    private String action;

    private int requiredCount;

    private int doneCount;

    private boolean completed;

    private float completedAtSecond = -1f;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public VrSession getSession() { return session; }
    public void setSession(VrSession session) { this.session = session; }

    public String getStepId() { return stepId; }
    public void setStepId(String stepId) { this.stepId = stepId; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public int getRequiredCount() { return requiredCount; }
    public void setRequiredCount(int requiredCount) { this.requiredCount = requiredCount; }

    public int getDoneCount() { return doneCount; }
    public void setDoneCount(int doneCount) { this.doneCount = doneCount; }

    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }

    public float getCompletedAtSecond() { return completedAtSecond; }
    public void setCompletedAtSecond(float completedAtSecond) { this.completedAtSecond = completedAtSecond; }
}
