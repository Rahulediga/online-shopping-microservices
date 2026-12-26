package com.ecommerce.userservice.dto;

public record LoginResponse(Long id, String name, String email, String role, String address, String phone) {
}
