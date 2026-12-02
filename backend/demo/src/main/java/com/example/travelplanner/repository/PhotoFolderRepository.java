
package com.example.travelplanner.repository;

import com.example.travelplanner.entity.PhotoFolder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PhotoFolderRepository extends JpaRepository<PhotoFolder, Long> {

    // 查詢指定旅程的所有資料夾
    List<PhotoFolder> findByTripIdOrderByCreatedAtAsc(Long tripId);

    // 確認資料夾是否屬於指定旅程
    Optional<PhotoFolder> findByIdAndTripId(Long id, Long tripId);

    // 檢查指定旅程是否已有同名資料夾
    boolean existsByTripIdAndName(Long tripId, String name);
}
