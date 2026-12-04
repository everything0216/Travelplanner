
package com.example.travelplanner.service;

import com.example.travelplanner.dto.PhotoResponse;
import com.example.travelplanner.entity.Photo;
import com.example.travelplanner.entity.Trip;
import com.example.travelplanner.entity.User;
import com.example.travelplanner.repository.PhotoRepository;
import com.example.travelplanner.repository.TripRepository;
import com.example.travelplanner.entity.PhotoFolder;
import com.example.travelplanner.repository.PhotoFolderRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Path;
import java.util.List;

@Service
public class PhotoService {

    private final PhotoRepository photoRepository;
    private final TripRepository tripRepository;
    private final PhotoStorageService photoStorageService;

    private final PhotoFolderRepository photoFolderRepository;

    public PhotoService(
            PhotoRepository photoRepository,
            PhotoFolderRepository photoFolderRepository,
            TripRepository tripRepository,
            PhotoStorageService photoStorageService
    ) {
        this.photoRepository = photoRepository;
        this.photoFolderRepository = photoFolderRepository;
        this.tripRepository = tripRepository;
        this.photoStorageService = photoStorageService;
    }

    // 上傳照片
    @Transactional
    public PhotoResponse uploadPhoto(
            Long tripId,
            MultipartFile file,
            String caption,
            Long folderId,
            User user
    ) {
        Trip trip = tripRepository.findAccessibleTrip(tripId, user)
                .orElseThrow(() ->
                        new RuntimeException("Trip not found or access denied.")
                );

        PhotoFolder folder = null;

        // 如果有指定資料夾，確認資料夾屬於目前旅程
        if (folderId != null) {
            folder = photoFolderRepository
                    .findByIdAndTripId(folderId, tripId)
                    .orElseThrow(() ->
                            new IllegalArgumentException("Invalid photo folder.")
                    );
        }

        Path savedPath = photoStorageService.store(file);

        try {
            Photo photo = new Photo();

            photo.setFileName(savedPath.getFileName().toString());
            photo.setOriginalFileName(file.getOriginalFilename());
            photo.setFilePath(savedPath.toString());
            photo.setContentType(file.getContentType());
            photo.setFileSize(file.getSize());
            photo.setCaption(caption);
            photo.setTrip(trip);
            photo.setFolder(folder);

            Photo savedPhoto = photoRepository.save(photo);

            return toResponse(savedPhoto);

        } catch (RuntimeException e) {
            photoStorageService.delete(savedPath.toString());
            throw e;
        }
    }
    // 查詢指定旅程的照片
    @Transactional(readOnly = true)
    public List<PhotoResponse> getTripPhotos(Long tripId, User user) {

        tripRepository.findAccessibleTrip(tripId, user)
                .orElseThrow(() ->
                        new RuntimeException("Trip not found or access denied.")
                );

        return photoRepository
                .findByTripIdOrderByUploadedAtDesc(tripId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // 查詢使用者所有可存取旅程的照片
    @Transactional(readOnly = true)
    public List<PhotoResponse> getMyPhotos(User user) {

        return photoRepository
                .findByTripOwnerOrTripMembersUserOrderByUploadedAtDesc(
                        user,
                        user
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }


    // 移動照片至指定資料夾或未分類
    @Transactional
    public PhotoResponse movePhoto(
            Long photoId,
            Long folderId,
            User user
    ) {
        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() ->
                        new RuntimeException("Photo not found.")
                );

        Long tripId = photo.getTrip().getId();

        tripRepository.findAccessibleTrip(tripId, user)
                .orElseThrow(() ->
                        new RuntimeException("Access denied.")
                );

        // 如果 folderId 不為 null，確認資料夾屬於照片所在的旅程
        if (folderId != null) {
            PhotoFolder folder = photoFolderRepository
                    .findByIdAndTripId(folderId, tripId)
                    .orElseThrow(() ->
                            new IllegalArgumentException("Invalid photo folder.")
                    );

            photo.setFolder(folder);
        } else {
            // 移回未分類
            photo.setFolder(null);
        }

        return toResponse(photo);
    }


    // 修改照片顯示名稱（Caption）
    @Transactional
    public PhotoResponse updatePhotoCaption(
            Long photoId,
            String caption,
            User user
    ) {
        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() ->
                        new RuntimeException("Photo not found.")
                );

        // 確認使用者有權限修改這張照片
        tripRepository.findAccessibleTrip(
                photo.getTrip().getId(),
                user
        ).orElseThrow(() ->
                new RuntimeException("Access denied.")
        );

        photo.setCaption(caption);

        return toResponse(photo);
    }



    // 刪除照片
    @Transactional
    public void deletePhoto(Long photoId, User user) {

        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() ->
                        new RuntimeException("Photo not found.")
                );

        tripRepository.findAccessibleTrip(
                photo.getTrip().getId(),
                user
        ).orElseThrow(() ->
                new RuntimeException("Access denied.")
        );

        photoStorageService.delete(photo.getFilePath());

        photoRepository.delete(photo);
    }

    // 將 Entity 轉換成 DTO
    private PhotoResponse toResponse(Photo photo) {

        return new PhotoResponse(
                photo.getId(),
                photo.getTrip().getId(),
                photo.getTrip().getName(),
                photo.getFileName(),
                photo.getOriginalFileName(),
                "/api/photos/" + photo.getId() + "/image",
                photo.getContentType(),
                photo.getFileSize(),
                photo.getCaption(),
                photo.getUploadedAt(),
                photo.getFolder() != null
                        ? photo.getFolder().getId()
                        : null
        );
    }

    // 取得照片，並確認使用者有權限查看
    @Transactional(readOnly = true)
    public Photo getPhotoForUser(Long photoId, User user) {

        Photo photo = photoRepository.findById(photoId)
                .orElseThrow(() ->
                        new RuntimeException("Photo not found.")
                );

        tripRepository.findAccessibleTrip(
                photo.getTrip().getId(),
                user
        ).orElseThrow(() ->
                new RuntimeException("Access denied.")
        );

        return photo;
    }
}
