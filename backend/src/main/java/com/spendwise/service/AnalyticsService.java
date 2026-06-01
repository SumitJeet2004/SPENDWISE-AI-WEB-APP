package com.spendwise.service;

import com.spendwise.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ExpenseRepository expenseRepo;

    public Map<String, Object> getDashboardSummary(Long userId) {
        LocalDate now = LocalDate.now();
        int year = now.getYear(), month = now.getMonthValue();

        BigDecimal totalThisMonth = expenseRepo.sumByUserAndMonth(userId, year, month);
        BigDecimal totalLastMonth = expenseRepo.sumByUserAndMonth(userId,
                month == 1 ? year - 1 : year, month == 1 ? 12 : month - 1);

        List<Map<String, Object>> breakdown = toList(
                expenseRepo.categoryBreakdown(userId, year, month), "category", "total");
        List<Map<String, Object>> trend = toList(
                expenseRepo.monthlyTrend(userId, year), "month", "total");

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalThisMonth", totalThisMonth);
        result.put("totalLastMonth", totalLastMonth);
        result.put("categoryBreakdown", breakdown);
        result.put("monthlyTrend", trend);
        result.put("generatedAt", now.toString());
        return result;
    }

    private List<Map<String, Object>> toList(List<Object[]> rows, String k1, String k2) {
        List<Map<String, Object>> list = new ArrayList<>();
        for (Object[] row : rows) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put(k1, row[0]);
            m.put(k2, row[1]);
            list.add(m);
        }
        return list;
    }
}
