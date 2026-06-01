package com.spendwise.repository;

import com.spendwise.entity.Expense;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    @Query("""
        SELECT e FROM Expense e
        WHERE e.user.id = :userId
          AND (:from IS NULL OR e.expenseDate >= :from)
          AND (:to   IS NULL OR e.expenseDate <= :to)
          AND (:catId IS NULL OR e.category.id = :catId)
        ORDER BY e.expenseDate DESC
    """)
    Page<Expense> filter(@Param("userId") Long userId,
                         @Param("from")   LocalDate from,
                         @Param("to")     LocalDate to,
                         @Param("catId")  Long catId,
                         Pageable pageable);

    @Query("""
        SELECT COALESCE(SUM(e.amount), 0) FROM Expense e
        WHERE e.user.id = :uid
          AND YEAR(e.expenseDate)  = :year
          AND MONTH(e.expenseDate) = :month
    """)
    BigDecimal sumByUserAndMonth(@Param("uid") Long uid,
                                 @Param("year") int year,
                                 @Param("month") int month);

    @Query("""
        SELECT e.category.name AS category, SUM(e.amount) AS total
        FROM Expense e
        WHERE e.user.id = :uid
          AND YEAR(e.expenseDate)  = :year
          AND MONTH(e.expenseDate) = :month
        GROUP BY e.category.id, e.category.name
        ORDER BY total DESC
    """)
    List<Object[]> categoryBreakdown(@Param("uid") Long uid,
                                     @Param("year") int year,
                                     @Param("month") int month);

    @Query("""
        SELECT MONTH(e.expenseDate) AS month, SUM(e.amount) AS total
        FROM Expense e
        WHERE e.user.id = :uid AND YEAR(e.expenseDate) = :year
        GROUP BY MONTH(e.expenseDate)
        ORDER BY month
    """)
    List<Object[]> monthlyTrend(@Param("uid") Long uid, @Param("year") int year);

    @Query("""
        SELECT COALESCE(SUM(e.amount), 0) FROM Expense e
        WHERE e.user.id = :uid
          AND e.category.id = :catId
          AND YEAR(e.expenseDate)  = :year
          AND MONTH(e.expenseDate) = :month
    """)
    BigDecimal sumByCategoryAndMonth(@Param("uid") Long uid,
                                     @Param("catId") Long catId,
                                     @Param("year") int year,
                                     @Param("month") int month);
}
