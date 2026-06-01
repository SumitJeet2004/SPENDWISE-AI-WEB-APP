package com.spendwise.repository;
import com.spendwise.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface BudgetRepository extends JpaRepository<Budget, Long> {
    List<Budget> findByUserIdAndPeriodYearAndPeriodMonth(Long userId, int year, int month);
    Optional<Budget> findByUserIdAndCategoryIdAndPeriodYearAndPeriodMonth(Long userId, Long categoryId, int year, int month);
}
