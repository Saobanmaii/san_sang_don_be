package vn.ptit.pino.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.ptit.pino.model.VrSession;

public interface VrSessionRepository extends JpaRepository<VrSession, Long> {
    Optional<VrSession> findByClaimCode(String claimCode);
    boolean existsByClaimCode(String claimCode);
    List<VrSession> findByUserIdOrderByCreatedAtDesc(Long userId);
}
