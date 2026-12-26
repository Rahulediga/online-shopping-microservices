package com.ecommerce.orderservice.service;

import com.ecommerce.orderservice.client.PaymentClient;
import com.ecommerce.orderservice.client.ProductClient;
import com.ecommerce.orderservice.client.UserClient;
import com.ecommerce.orderservice.dto.PaymentRequestDto;
import com.ecommerce.orderservice.dto.PaymentResponseDto;
import com.ecommerce.orderservice.dto.ProductDto;
import com.ecommerce.orderservice.entity.Order;
import com.ecommerce.orderservice.exception.OrderNotFoundException;
import com.ecommerce.orderservice.repository.OrderRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository repository;
    private final UserClient userClient;
    private final ProductClient productClient;
    private final PaymentClient paymentClient;

    public OrderService(
            OrderRepository repository,
            UserClient userClient,
            ProductClient productClient,
            PaymentClient paymentClient) {
        this.repository = repository;
        this.userClient = userClient;
        this.productClient = productClient;
        this.paymentClient = paymentClient;
    }

    @CircuitBreaker(name = "orderService", fallbackMethod = "placeOrderFallback")
    public Order placeOrder(Order orderRequest) {
        // Verify user exists
        userClient.getUserById(orderRequest.getUserId());

        // Verify product exists and has sufficient stock
        ProductDto product = productClient.getProductById(orderRequest.getProductId());
        if (product.quantity() < orderRequest.getQuantity()) {
            throw new IllegalArgumentException("Insufficient stock for product ID: " + product.id());
        }

        double totalPrice = product.price() * orderRequest.getQuantity();

        Order order = new Order();
        order.setUserId(orderRequest.getUserId());
        order.setProductId(orderRequest.getProductId());
        order.setQuantity(orderRequest.getQuantity());
        order.setTotalPrice(totalPrice);
        order.setStatus("PENDING");
        order.setOrderDate(LocalDateTime.now());
        Order savedOrder = repository.save(order);

        // Reduce product stock and process simulated payment
        productClient.reduceStock(product.id(), orderRequest.getQuantity());
        PaymentResponseDto payment = paymentClient.processPayment(
                new PaymentRequestDto(savedOrder.getId(), totalPrice, "SIMULATED"));

        if ("SUCCESS".equalsIgnoreCase(payment.paymentStatus())) {
            savedOrder.setStatus("CONFIRMED");
        } else {
            savedOrder.setStatus("PAYMENT_FAILED");
        }
        return repository.save(savedOrder);
    }

    public Order placeOrderFallback(Order orderRequest, Throwable throwable) {
        if (throwable instanceof IllegalArgumentException ex) {
            throw ex;
        }
        Order fallbackOrder = new Order();
        fallbackOrder.setUserId(orderRequest.getUserId());
        fallbackOrder.setProductId(orderRequest.getProductId());
        fallbackOrder.setQuantity(orderRequest.getQuantity());
        fallbackOrder.setTotalPrice(0.0);
        fallbackOrder.setStatus("PENDING_RETRY");
        fallbackOrder.setOrderDate(LocalDateTime.now());
        return repository.save(fallbackOrder);
    }

    public List<Order> getAllOrders() {
        return repository.findAll();
    }

    public Order getOrderById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new OrderNotFoundException(id));
    }

    public Order updateOrderStatus(Long id, String status) {
        Order order = getOrderById(id);
        order.setStatus(status);
        return repository.save(order);
    }
}
