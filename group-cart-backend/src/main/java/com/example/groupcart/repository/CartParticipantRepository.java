package com.example.groupcart.repository;

import com.example.groupcart.entity.CartParticipant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CartParticipantRepository extends JpaRepository<CartParticipant, Long> {
    List<CartParticipant> findByCartId(Long cartId);
    List<CartParticipant> findByUsername(String username);
    Optional<CartParticipant> findByCartIdAndUserId(Long cartId, Long userId);
    boolean existsByCartIdAndUserId(Long cartId, Long userId);
}
