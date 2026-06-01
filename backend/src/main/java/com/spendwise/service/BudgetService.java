package com.spendwise.service;

import com.spendwise.dto.request.BudgetRequest;
import com.spendwise.dto.response.*;
import com.spendwise.entity.*;
import com.spendwise.exception.*;
import com.spendwise.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class BudgetService {

    private final BudgetRepository budgetRepo;
    private final CategoryRepository categoryRepo;
    private final UserRepository userRepo;
    private final ExpenseRepository expenseRepo;

    public List<BudgetResponse> getBudgets(Long userId, int year, int month) {
        return budgetRepo.findByUserIdAndPeriodYearAndPeriodMonth(userId, year, month)
                .stream().map(b -> toResponse(b, year, month)).collect(Collectors.toList());
    }

    public BudgetResponse create(Long userId, BudgetRequest req) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Category cat = req.getCategoryId() != null
                ? categoryRepo.findById(req.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"))
                : null;
        Budget budget = Budget.builder()
                .user(user).category(cat).amount(req.getAmount())
                .periodType(req.getPeriodType()).periodYear(req.getPeriodYear())
                .periodMonth(req.getPeriodMonth()).alertPct(req.getAlertPct())
                .build();
        return toResponse(budgetRepo.save(budget), req.getPeriodYear(),
                req.getPeriodMonth() != null ? req.getPeriodMonth() : 1);
    }

    public BudgetResponse update(Long userId, Long id, BudgetRequest req) {
        Budget budget = findOwned(userId, id);
        Category cat = req.getCategoryId() != null
                ? categoryRepo.findById(req.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"))
                : null;
        budget.setCategory(cat);
        budget.setAmount(req.getAmount());
        budget.setPeriodType(req.getPeriodType());
        budget.setPeriodYear(req.getPeriodYear());
        budget.setPeriodMonth(req.getPeriodMonth());
        budget.setAlertPct(req.getAlertPct());
        return toResponse(budgetRepo.save(budget), req.getPeriodYear(),
                req.getPeriodMonth() != null ? req.getPeriodMonth() : 1);
    }

    public void delete(Long userId, Long id) {
        budgetRepo.delete(findOwned(userId, id));
    }

    private Budget findOwned(Long userId, Long id) {
        Budget b = budgetRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget not found"));
        if (!b.getUser().getId().equals(userId)) throw new UnauthorizedException("Access denied");
        return b;
    }

    private BudgetResponse toResponse(Budget b, int year, int month) {
        BigDecimal spent = BigDecimal.ZERO;
        if (b.getCategory() != null) {
            spent = expenseRepo.sumByCategoryAndMonth(b.getUser().getId(),
                    b.getCategory().getId(), year, month);
        } else {
            spent = expenseRepo.sumByUserAndMonth(b.getUser().getId(), year, month);
        }
        ExpenseResponse.CategoryInfo catInfo = b.getCategory() != null
                ? new ExpenseResponse.CategoryInfo(b.getCategory().getId(),
                    b.getCategory().getName(), b.getCategory().getIcon(),
                    b.getCategory().getColorHex())
                : null;
        return BudgetResponse.builder()
                .id(b.getId()).amount(b.getAmount()).spent(spent)
                .periodType(b.getPeriodType()).periodYear(b.getPeriodYear())
                .periodMonth(b.getPeriodMonth()).alertPct(b.getAlertPct())
                .category(catInfo).build();
    }
}
