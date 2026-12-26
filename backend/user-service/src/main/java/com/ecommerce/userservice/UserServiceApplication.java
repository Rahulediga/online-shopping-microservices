package com.ecommerce.userservice;

import com.ecommerce.userservice.entity.User;
import com.ecommerce.userservice.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class UserServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(UserServiceApplication.class, args);
        System.out.println("User Service Started Successfully!");
    }

    @Bean
    CommandLineRunner seedDefaultUsers(UserRepository userRepository) {
        return args -> {
            if (userRepository.findByEmail("admin@ecommerce.com").isEmpty()) {
                User admin = new User("Store Admin", "admin@ecommerce.com", "admin123", "HQ Office", "9999999999");
                admin.setRole("ADMIN");
                userRepository.save(admin);
            }
            if (userRepository.findByEmail("user@ecommerce.com").isEmpty()) {
                User customer = new User("Demo Customer", "user@ecommerce.com", "user123", "123 Main St", "8888888888");
                customer.setRole("USER");
                userRepository.save(customer);
            }
        };
    }
}
