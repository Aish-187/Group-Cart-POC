package com.example.groupcart.repository;

import com.example.groupcart.entity.CartStatus;
import com.example.groupcart.entity.GroupCart;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GroupCartRepository extends JpaRepository<GroupCart, Long> {
    Optional<GroupCart> findByShareCode(String shareCode);
    List<GroupCart> findByCreatedByAndStatus(String createdBy, CartStatus status);
}
