package vn.ptit.pino.model;

import jakarta.persistence.*;

@Entity
@Table(name = "vr_session_errors")
public class VrErrorRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private VrSession session;

    @Column(length = 60)
    private String errorType;

    @Column(length = 80)
    private String action;

    @Column(length = 80)
    private String stepId;

    private float atSecond;

    @Column(length = 300)
    private String message;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public VrSession getSession() { return session; }
    public void setSession(VrSession session) { this.session = session; }

    public String getErrorType() { return errorType; }
    public void setErrorType(String errorType) { this.errorType = errorType; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getStepId() { return stepId; }
    public void setStepId(String stepId) { this.stepId = stepId; }

    public float getAtSecond() { return atSecond; }
    public void setAtSecond(float atSecond) { this.atSecond = atSecond; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}
