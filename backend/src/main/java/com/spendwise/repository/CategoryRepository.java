package com.spendwise.repository;
import com.spendwise.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByUserIsNull();
    List<Category> findByUserIdOrUserIsNull(Long userId);
}
