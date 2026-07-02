package com.example.groupcart.service;

import com.example.groupcart.dto.AssignDeliveryPartnerRequest;
import com.example.groupcart.dto.DeliveryPartnerResponse;
import com.example.groupcart.dto.OrderResponse;
import java.util.List;

public interface StoreManagerService {
    List<OrderResponse> getAllOrders();
    List<OrderResponse> getNewOrders();
    List<DeliveryPartnerResponse> getAvailableDeliveryPartners();
    OrderResponse assignDeliveryPartner(AssignDeliveryPartnerRequest request, String managerUsername);
    OrderResponse markOutForDelivery(Long orderId, String managerUsername);
}
