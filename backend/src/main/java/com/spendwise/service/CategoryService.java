package com.spendwise.service;

import com.spendwise.entity.Category;
import com.spendwise.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {
    private final CategoryRepository categoryRepo;

    public List<Category> getAll(Long userId) {
        List<Category> categories = categoryRepo.findByUserIdOrUserIsNull(userId);
        if (categories.isEmpty()) {
            categoryRepo.saveAll(defaultCategories());
            categories = categoryRepo.findByUserIdOrUserIsNull(userId);
        }
        return categories;
    }

    private List<Category> defaultCategories() {
        Instant now = Instant.now();
        return List.of(
                Category.builder().name("Food & Dining").icon("utensils").colorHex("#F59E0B").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Transport").icon("car").colorHex("#3B82F6").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Shopping").icon("shopping-bag").colorHex("#8B5CF6").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Entertainment").icon("film").colorHex("#EC4899").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Health").icon("heart").colorHex("#10B981").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Utilities").icon("zap").colorHex("#6366F1").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Rent / Housing").icon("home").colorHex("#F97316").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Education").icon("book-open").colorHex("#14B8A6").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Travel").icon("globe").colorHex("#0EA5E9").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Subscriptions").icon("refresh-cw").colorHex("#A855F7").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Investments").icon("trending-up").colorHex("#22C55E").defaultCategory(true).createdAt(now).build(),
                Category.builder().name("Other").icon("more-horizontal").colorHex("#6B7280").defaultCategory(true).createdAt(now).build()
        );
    }
}
