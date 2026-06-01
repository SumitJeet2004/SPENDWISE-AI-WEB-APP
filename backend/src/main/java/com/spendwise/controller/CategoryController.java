package com.spendwise.controller;
import com.spendwise.dto.response.ApiResponse;
import com.spendwise.entity.Category;
import com.spendwise.security.JwtTokenProvider;
import com.spendwise.service.CategoryService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
@Tag(name = "Categories")
@SecurityRequirement(name = "bearerAuth")
public class CategoryController {
    private final CategoryService categoryService;
    private final JwtTokenProvider jwtProvider;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Category>>> list(
            @RequestHeader("Authorization") String bearer) {
        Long uid = jwtProvider.getUserIdFromToken(bearer.substring(7));
        return ResponseEntity.ok(ApiResponse.ok(categoryService.getAll(uid)));
    }
}
