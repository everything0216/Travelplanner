
package com.example.travelplanner.controller;

import com.example.travelplanner.entity.User;
import com.example.travelplanner.repository.UserRepository;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get current user's profile
    @GetMapping("/me")
    public ResponseEntity<?> getMyProfile(
            Authentication authentication
    ) {

        String email = authentication.getName();

        User user = userRepository
                .findByEmail(email)
                .orElse(null);

        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(
                Map.of(
                        "id", user.getId(),
                        "email", user.getEmail(),
                        "nickname", user.getNickname(),
                        "bio", user.getBio() == null ? "" : user.getBio(),
                        "location", user.getLocation() == null ? "" : user.getLocation()
                )
        );
    }


    // Update current user's nickname
    @PutMapping("/me")
    public ResponseEntity<?> updateMyProfile(
            Authentication authentication,
            @RequestBody Map<String, String> request
    ) {

        String email = authentication.getName();

        User user = userRepository
                .findByEmail(email)
                .orElse(null);

        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        String nickname = request.get("nickname");

        if (nickname == null || nickname.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Nickname cannot be empty")
            );
        }

        user.setNickname(nickname.trim());
        user.setBio(request.getOrDefault("bio", ""));
        user.setLocation(request.getOrDefault("location", ""));

        User updatedUser = userRepository.save(user);

        return ResponseEntity.ok(
                Map.of(
                        "id", updatedUser.getId(),
                        "email", updatedUser.getEmail(),
                        "nickname", updatedUser.getNickname(),
                        "bio", updatedUser.getBio() == null ? "" : updatedUser.getBio(),
                        "location", updatedUser.getLocation() == null ? "" : updatedUser.getLocation()
                )
        );
    }

    // Upload current user's avatar
    @PostMapping(
            value = "/me/avatar",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> uploadAvatar(
            Authentication authentication,
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        String email = authentication.getName();

        User user = userRepository
                .findByEmail(email)
                .orElse(null);

        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Please select an image")
            );
        }

        if (file.getContentType() == null ||
                !file.getContentType().startsWith("image/")) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Only image files are allowed")
            );
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", "Image size cannot exceed 5MB")
            );
        }

        user.setAvatar(file.getBytes());
        userRepository.save(user);

        return ResponseEntity.ok(
                Map.of("message", "Avatar uploaded successfully")
        );
    }
    // Get current user's avatar
    @GetMapping("/me/avatar")
    public ResponseEntity<?> getMyAvatar(
            Authentication authentication
    ) {

        String email = authentication.getName();

        User user = userRepository
                .findByEmail(email)
                .orElse(null);

        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        byte[] avatar = user.getAvatar();

        if (avatar == null || avatar.length == 0) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(avatar);
    }

    @GetMapping("/{userId}/avatar")
    public ResponseEntity<byte[]> getUserAvatar(
            @PathVariable Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        if (user.getAvatar() == null ||
                user.getAvatar().length == 0) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CONTENT_TYPE,
                        MediaType.IMAGE_JPEG_VALUE
                )
                .body(user.getAvatar());
    }

}
