package com.ecommerce.orderservice.dto;

public record PaymentRequestDto(Long orderId, double amount, String paymentMethod) {
}
