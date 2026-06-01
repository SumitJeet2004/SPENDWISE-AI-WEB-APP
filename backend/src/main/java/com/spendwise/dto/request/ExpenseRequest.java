package com.spendwise.dto.request;

import com.spendwise.entity.Expense.PaymentMode;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ExpenseRequest {
    @NotBlank(message = "Title is required")
    @Size(max = 200)
    private String title;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be positive")
    @Digits(integer = 10, fraction = 2)
    private BigDecimal amount;

    @NotNull(message = "Category is required")
    private Long categoryId;

    @NotNull(message = "Date is required")
    private LocalDate expenseDate;

    private PaymentMode paymentMode = PaymentMode.CASH;
    private String notes;
    private String receiptUrl;
    private boolean recurring = false;
    private String recurrenceRule;
}
