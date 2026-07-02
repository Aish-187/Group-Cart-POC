package com.example.groupcart.service;

import com.example.groupcart.entity.RetailItem;
import java.util.List;

public interface RetailItemService {
    List<RetailItem> getAllItems();
    RetailItem getItemById(Long id);
}
