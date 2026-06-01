package com.spendwise.controller;

import com.spendwise.dto.request.ExpenseRequest;
import com.spendwise.dto.response.*;
import com.spendwise.security.JwtTokenProvider;
import com.spendwise.service.ExpenseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
@Tag(name = "Expenses")
@SecurityRequirement(name = "bearerAuth")
public class ExpenseController {

    private final ExpenseService expenseService;
    private final JwtTokenProvider jwtProvider;

    @GetMapping
    @Operation(summary = "List expenses with optional filters")
    public ResponseEntity<ApiResponse<Page<ExpenseResponse>>> list(
            @RequestHeader("Authorization") String bearer,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                expenseService.getExpenses(uid(bearer), from, to, categoryId, page, size)));
    }

    @PostMapping
    @Operation(summary = "Create expense")
    public ResponseEntity<ApiResponse<ExpenseResponse>> create(
            @RequestHeader("Authorization") String bearer,
            @Valid @RequestBody ExpenseRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Expense created", expenseService.create(uid(bearer), req)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update expense")
    public ResponseEntity<ApiResponse<ExpenseResponse>> update(
            @RequestHeader("Authorization") String bearer,
            @PathVariable Long id,
            @Valid @RequestBody ExpenseRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Expense updated",
                expenseService.update(uid(bearer), id, req)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete expense")
    public ResponseEntity<ApiResponse<Void>> delete(
            @RequestHeader("Authorization") String bearer,
            @PathVariable Long id) {
        expenseService.delete(uid(bearer), id);
        return ResponseEntity.ok(ApiResponse.ok("Expense deleted", null));
    }

    private Long uid(String bearer) {
        return jwtProvider.getUserIdFromToken(bearer.substring(7));
    }
}
