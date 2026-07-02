package com.example.groupcart.repository;

import com.example.groupcart.entity.RetailItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RetailItemRepository extends JpaRepository<RetailItem, Long> {
}
