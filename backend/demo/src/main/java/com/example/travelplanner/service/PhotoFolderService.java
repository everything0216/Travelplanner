
package com.example.travelplanner.service;

import com.example.travelplanner.dto.PhotoFolderResponse;
import com.example.travelplanner.entity.PhotoFolder;
import com.example.travelplanner.entity.Trip;
import com.example.travelplanner.entity.User;
import com.example.travelplanner.repository.PhotoFolderRepository;
import com.example.travelplanner.repository.TripRepository;
import com.example.travelplanner.repository.PhotoRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PhotoFolderService {

    private final PhotoFolderRepository photoFolderRepository;
    private final TripRepository tripRepository;
    private final PhotoRepository photoRepository;

    public PhotoFolderService(
            PhotoFolderRepository photoFolderRepository,
            TripRepository tripRepository,
            PhotoRepository photoRepository) {
        this.photoFolderRepository = photoFolderRepository;
        this.tripRepository = tripRepository;
        this.photoRepository = photoRepository;
    }

    // 查詢指定旅程的所有資料夾
    @Transactional(readOnly = true)
    public List<PhotoFolderResponse> getFolders(Long tripId, User user) {

        tripRepository.findAccessibleTrip(tripId, user)
                .orElseThrow(() ->
                        new RuntimeException("Trip not found or access denied.")
                );

        return photoFolderRepository
                .findByTripIdOrderByCreatedAtAsc(tripId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // 建立資料夾
    @Transactional
    public PhotoFolderResponse createFolder(
            Long tripId,
            String name,
            User user
    ) {
        Trip trip = tripRepository.findAccessibleTrip(tripId, user)
                .orElseThrow(() ->
                        new RuntimeException("Trip not found or access denied.")
                );

        validateName(name);

        String folderName = name.trim();

        if (photoFolderRepository.existsByTripIdAndName(tripId, folderName)) {
            throw new IllegalArgumentException("Folder name already exists.");
        }

        PhotoFolder folder = new PhotoFolder();
        folder.setName(folderName);
        folder.setTrip(trip);

        return toResponse(photoFolderRepository.save(folder));
    }

    // 重新命名資料夾
    @Transactional
    public PhotoFolderResponse renameFolder(
            Long tripId,
            Long folderId,
            String name,
            User user
    ) {
        tripRepository.findAccessibleTrip(tripId, user)
                .orElseThrow(() ->
                        new RuntimeException("Trip not found or access denied.")
                );

        PhotoFolder folder = photoFolderRepository
                .findByIdAndTripId(folderId, tripId)
                .orElseThrow(() ->
                        new RuntimeException("Folder not found.")
                );

        validateName(name);

        String folderName = name.trim();

        if (!folder.getName().equals(folderName)
                && photoFolderRepository.existsByTripIdAndName(tripId, folderName)) {
            throw new IllegalArgumentException("Folder name already exists.");
        }

        folder.setName(folderName);

        return toResponse(folder);
    }

    // 刪除資料夾，照片保留並移至未分類
    @Transactional
    public void deleteFolder(
            Long tripId,
            Long folderId,
            User user
    ) {
        tripRepository.findAccessibleTrip(tripId, user)
                .orElseThrow(() ->
                        new RuntimeException("Trip not found or access denied.")
                );

        PhotoFolder folder = photoFolderRepository
                .findByIdAndTripId(folderId, tripId)
                .orElseThrow(() ->
                        new RuntimeException("Folder not found.")
                );

        // 先將資料夾內的照片移至未分類
        photoRepository.movePhotosToUncategorized(folderId);

        // 再刪除資料夾
        photoFolderRepository.delete(folder);
    }

    // 驗證資料夾名稱
    private void validateName(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Folder name cannot be empty.");
        }
    }

    // Entity 轉換成 DTO
    private PhotoFolderResponse toResponse(PhotoFolder folder) {
        return new PhotoFolderResponse(
                folder.getId(),
                folder.getTrip().getId(),
                folder.getName(),
                folder.getCreatedAt()
        );
    }
}
