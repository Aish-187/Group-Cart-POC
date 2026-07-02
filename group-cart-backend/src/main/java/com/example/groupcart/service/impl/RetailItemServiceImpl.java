package com.example.groupcart.service.impl;

import com.example.groupcart.entity.RetailItem;
import com.example.groupcart.exception.ResourceNotFoundException;
import com.example.groupcart.repository.RetailItemRepository;
import com.example.groupcart.service.RetailItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RetailItemServiceImpl implements RetailItemService {

    private final RetailItemRepository retailItemRepository;

    @Override
    public List<RetailItem> getAllItems() {
        return retailItemRepository.findAll();
    }

    @Override
    public RetailItem getItemById(Long id) {
        return retailItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found with id: " + id));
    }
}
