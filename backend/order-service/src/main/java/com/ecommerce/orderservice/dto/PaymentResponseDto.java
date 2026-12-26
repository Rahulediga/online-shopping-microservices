package com.ecommerce.orderservice.dto;

import java.time.LocalDateTime;

public record PaymentResponseDto(
        Long id,
        Long orderId,
        double amount,
        String paymentMethod,
        String paymentStatus,
        String transactionId,
        LocalDateTime paymentDate) {
}
