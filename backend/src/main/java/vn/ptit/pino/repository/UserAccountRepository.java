package vn.ptit.pino.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import vn.ptit.pino.model.UserAccount;

public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {
    Optional<UserAccount> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
}
