package vn.ptit.pino.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "users")
public class UserAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false, length = 120)
    private String fullName;

    @Column(nullable = false, length = 20)
    private String role = "MOTHER"; // MOTHER | FATHER

    @Column(nullable = false, length = 20)
    private String stage = "POSTPARTUM"; // PREGNANCY | POSTPARTUM

    @Column(nullable = false, length = 16)
    private String babyGender = "MIX"; // MIX | GIRL | BOY

    @Column(nullable = false, length = 80)
    private String babyName = "Bé Mây";

    private Integer pregnancyWeek = 34;

    private LocalDate babyBirthDate = LocalDate.now().minusWeeks(6);

    private boolean vitaminDEnabled = true;

    @Column(length = 10)
    private String vitaminDTime = "08:00";

    private LocalDate vitaminDTakenDate;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getStage() { return stage; }
    public void setStage(String stage) { this.stage = stage; }

    public String getBabyGender() { return babyGender; }
    public void setBabyGender(String babyGender) { this.babyGender = babyGender; }

    public String getBabyName() { return babyName; }
    public void setBabyName(String babyName) { this.babyName = babyName; }

    public Integer getPregnancyWeek() { return pregnancyWeek; }
    public void setPregnancyWeek(Integer pregnancyWeek) { this.pregnancyWeek = pregnancyWeek; }

    public LocalDate getBabyBirthDate() { return babyBirthDate; }
    public void setBabyBirthDate(LocalDate babyBirthDate) { this.babyBirthDate = babyBirthDate; }

    public boolean isVitaminDEnabled() { return vitaminDEnabled; }
    public void setVitaminDEnabled(boolean vitaminDEnabled) { this.vitaminDEnabled = vitaminDEnabled; }

    public String getVitaminDTime() { return vitaminDTime; }
    public void setVitaminDTime(String vitaminDTime) { this.vitaminDTime = vitaminDTime; }

    public LocalDate getVitaminDTakenDate() { return vitaminDTakenDate; }
    public void setVitaminDTakenDate(LocalDate vitaminDTakenDate) { this.vitaminDTakenDate = vitaminDTakenDate; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
