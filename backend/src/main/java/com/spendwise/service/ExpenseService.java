package com.spendwise.service;

import com.spendwise.dto.request.ExpenseRequest;
import com.spendwise.dto.response.ExpenseResponse;
import com.spendwise.entity.*;
import com.spendwise.exception.*;
import com.spendwise.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Transactional
public class ExpenseService {

    private final ExpenseRepository expenseRepo;
    private final CategoryRepository categoryRepo;
    private final UserRepository userRepo;

    public Page<ExpenseResponse> getExpenses(Long userId, LocalDate from, LocalDate to,
                                              Long categoryId, int page, int size) {
        Pageable pg = PageRequest.of(page, size, Sort.by("expenseDate").descending());
        return expenseRepo.filter(userId, from, to, categoryId, pg).map(this::toResponse);
    }

    public ExpenseResponse create(Long userId, ExpenseRequest req) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Category cat = categoryRepo.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        Expense expense = Expense.builder()
                .user(user).category(cat)
                .title(req.getTitle())
                .amount(req.getAmount())
                .currency(user.getCurrency())
                .expenseDate(req.getExpenseDate())
                .paymentMode(req.getPaymentMode())
                .notes(req.getNotes())
                .receiptUrl(req.getReceiptUrl())
                .recurring(req.isRecurring())
                .recurrenceRule(req.getRecurrenceRule())
                .build();
        return toResponse(expenseRepo.save(expense));
    }

    public ExpenseResponse update(Long userId, Long id, ExpenseRequest req) {
        Expense expense = findOwned(userId, id);
        Category cat = categoryRepo.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        expense.setCategory(cat);
        expense.setTitle(req.getTitle());
        expense.setAmount(req.getAmount());
        expense.setExpenseDate(req.getExpenseDate());
        expense.setPaymentMode(req.getPaymentMode());
        expense.setNotes(req.getNotes());
        expense.setReceiptUrl(req.getReceiptUrl());
        expense.setRecurring(req.isRecurring());
        expense.setRecurrenceRule(req.getRecurrenceRule());
        return toResponse(expenseRepo.save(expense));
    }

    public void delete(Long userId, Long id) {
        expenseRepo.delete(findOwned(userId, id));
    }

    private Expense findOwned(Long userId, Long id) {
        Expense e = expenseRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + id));
        if (!e.getUser().getId().equals(userId)) throw new UnauthorizedException("Access denied");
        return e;
    }

    public ExpenseResponse toResponse(Expense e) {
        var catInfo = new ExpenseResponse.CategoryInfo(
                e.getCategory().getId(), e.getCategory().getName(),
                e.getCategory().getIcon(), e.getCategory().getColorHex());
        return ExpenseResponse.builder()
                .id(e.getId()).title(e.getTitle()).amount(e.getAmount())
                .currency(e.getCurrency()).expenseDate(e.getExpenseDate())
                .paymentMode(e.getPaymentMode()).notes(e.getNotes())
                .receiptUrl(e.getReceiptUrl()).recurring(e.isRecurring())
                .recurrenceRule(e.getRecurrenceRule())
                .category(catInfo).createdAt(e.getCreatedAt()).build();
    }
}
