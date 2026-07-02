package com.example.groupcart.repository;

import com.example.groupcart.entity.CartPayment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartPaymentRepository extends JpaRepository<CartPayment, Long> {
    List<CartPayment> findByCartId(Long cartId);
    Optional<CartPayment> findByCartIdAndUsername(Long cartId, String username);
    void deleteByCartIdAndUsername(Long cartId, String username);
}
