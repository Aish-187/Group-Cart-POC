package com.example.groupcart.repository;

import com.example.groupcart.entity.GroupCartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GroupCartItemRepository extends JpaRepository<GroupCartItem, Long> {
    List<GroupCartItem> findByCartId(Long cartId);
    Optional<GroupCartItem> findByCartIdAndItemIdAndAddedBy(Long cartId, Long itemId, String addedBy);
}
