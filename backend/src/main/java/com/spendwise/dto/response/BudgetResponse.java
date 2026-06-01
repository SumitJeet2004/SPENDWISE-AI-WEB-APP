package com.spendwise.dto.response;

import com.spendwise.entity.Budget.PeriodType;
import lombok.*;
import java.math.BigDecimal;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class BudgetResponse {
    private Long id;
    private BigDecimal amount;
    private BigDecimal spent;
    private PeriodType periodType;
    private Integer periodYear;
    private Integer periodMonth;
    private Integer alertPct;
    private ExpenseResponse.CategoryInfo category;
}
