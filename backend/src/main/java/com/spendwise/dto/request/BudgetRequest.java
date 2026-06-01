package com.spendwise.dto.request;

import com.spendwise.entity.Budget.PeriodType;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class BudgetRequest {
    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01")
    private BigDecimal amount;

    private Long categoryId;

    private PeriodType periodType = PeriodType.MONTHLY;

    @NotNull(message = "Year is required")
    private Integer periodYear;

    private Integer periodMonth;
    private Integer alertPct = 80;
}
