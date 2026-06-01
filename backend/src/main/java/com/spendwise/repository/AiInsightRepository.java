package com.spendwise.repository;
import com.spendwise.entity.AiInsight;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface AiInsightRepository extends JpaRepository<AiInsight, Long> {
    List<AiInsight> findByUserIdAndPeriodYearAndPeriodMonthOrderByCreatedAtDesc(Long userId, int year, int month);
    void deleteByUserIdAndPeriodYearAndPeriodMonth(Long userId, int year, int month);
}
