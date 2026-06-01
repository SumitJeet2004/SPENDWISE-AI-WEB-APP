package com.spendwise.dto.response;

import com.spendwise.entity.Expense.PaymentMode;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ExpenseResponse {
    private Long id;
    private String title;
    private BigDecimal amount;
    private String currency;
    private LocalDate expenseDate;
    private PaymentMode paymentMode;
    private String notes;
    private String receiptUrl;
    private boolean recurring;
    private String recurrenceRule;
    private CategoryInfo category;
    private Instant createdAt;

    @Data @AllArgsConstructor @NoArgsConstructor
    public static class CategoryInfo {
        private Long id;
        private String name;
        private String icon;
        private String colorHex;
    }
}
