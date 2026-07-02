package com.example.groupcart.repository;

import com.example.groupcart.entity.GroupOrder;
import com.example.groupcart.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GroupOrderRepository extends JpaRepository<GroupOrder, Long> {
    Optional<GroupOrder> findByCartId(Long cartId);
    List<GroupOrder> findByCartIdIn(List<Long> cartIds);
    List<GroupOrder> findByOrderStatus(OrderStatus status);
    List<GroupOrder> findByDeliveryPartnerId(Long deliveryPartnerId);
    List<GroupOrder> findByDeliveryPartnerIdAndOrderStatus(Long deliveryPartnerId, OrderStatus status);
}
