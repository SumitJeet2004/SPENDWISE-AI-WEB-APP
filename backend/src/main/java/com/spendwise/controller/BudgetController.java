package com.spendwise.controller;

import com.spendwise.dto.request.BudgetRequest;
import com.spendwise.dto.response.*;
import com.spendwise.security.JwtTokenProvider;
import com.spendwise.service.BudgetService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
@Tag(name = "Budgets")
@SecurityRequirement(name = "bearerAuth")
public class BudgetController {

    private final BudgetService budgetService;
    private final JwtTokenProvider jwtProvider;

    @GetMapping
    public ResponseEntity<ApiResponse<List<BudgetResponse>>> list(
            @RequestHeader("Authorization") String bearer,
            @RequestParam(defaultValue = "0") int year,
            @RequestParam(defaultValue = "0") int month) {
        LocalDate now = LocalDate.now();
        int y = year == 0 ? now.getYear() : year;
        int m = month == 0 ? now.getMonthValue() : month;
        return ResponseEntity.ok(ApiResponse.ok(budgetService.getBudgets(uid(bearer), y, m)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BudgetResponse>> create(
            @RequestHeader("Authorization") String bearer,
            @Valid @RequestBody BudgetRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Budget created", budgetService.create(uid(bearer), req)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<BudgetResponse>> update(
            @RequestHeader("Authorization") String bearer,
            @PathVariable Long id,
            @Valid @RequestBody BudgetRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Budget updated", budgetService.update(uid(bearer), id, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @RequestHeader("Authorization") String bearer,
            @PathVariable Long id) {
        budgetService.delete(uid(bearer), id);
        return ResponseEntity.ok(ApiResponse.ok("Budget deleted", null));
    }

    private Long uid(String bearer) {
        return jwtProvider.getUserIdFromToken(bearer.substring(7));
    }
}
