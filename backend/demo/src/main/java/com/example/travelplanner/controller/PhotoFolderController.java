
package com.example.travelplanner.controller;

import com.example.travelplanner.dto.PhotoFolderResponse;
import com.example.travelplanner.entity.User;
import com.example.travelplanner.repository.UserRepository;
import com.example.travelplanner.service.PhotoFolderService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class PhotoFolderController {

    private final PhotoFolderService photoFolderService;
    private final UserRepository userRepository;

    public PhotoFolderController(
            PhotoFolderService photoFolderService,
            UserRepository userRepository
    ) {
        this.photoFolderService = photoFolderService;
        this.userRepository = userRepository;
    }

    // 取得目前登入使用者
    private User getCurrentUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    // 查詢指定旅程的所有資料夾
    @GetMapping("/trips/{tripId}/photo-folders")
    public List<PhotoFolderResponse> getFolders(
            @PathVariable Long tripId,
            Authentication authentication
    ) {
        User user = getCurrentUser(authentication);
        return photoFolderService.getFolders(tripId, user);
    }

    // 建立資料夾
    @PostMapping("/trips/{tripId}/photo-folders")
    public PhotoFolderResponse createFolder(
            @PathVariable Long tripId,
            @RequestBody Map<String, String> request,
            Authentication authentication
    ) {
        User user = getCurrentUser(authentication);

        try {
            return photoFolderService.createFolder(
                    tripId,
                    request.get("name"),
                    user
            );
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    e.getMessage()
            );
        }
    }

    // 重新命名資料夾
    @PutMapping("/trips/{tripId}/photo-folders/{folderId}")
    public PhotoFolderResponse renameFolder(
            @PathVariable Long tripId,
            @PathVariable Long folderId,
            @RequestBody Map<String, String> request,
            Authentication authentication
    ) {
        User user = getCurrentUser(authentication);

        try {
            return photoFolderService.renameFolder(
                    tripId,
                    folderId,
                    request.get("name"),
                    user
            );
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    e.getMessage()
            );
        }
    }

    // 刪除資料夾
    @DeleteMapping("/trips/{tripId}/photo-folders/{folderId}")
    public ResponseEntity<Void> deleteFolder(
            @PathVariable Long tripId,
            @PathVariable Long folderId,
            Authentication authentication
    ) {
        User user = getCurrentUser(authentication);

        photoFolderService.deleteFolder(tripId, folderId, user);

        return ResponseEntity.noContent().build();
    }
}
