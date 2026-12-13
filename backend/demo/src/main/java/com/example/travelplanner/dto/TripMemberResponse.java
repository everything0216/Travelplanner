package com.example.travelplanner.dto;

public class TripMemberResponse {

    private Long id;
    private String name;
    private String email;
    private String avatarUrl;

    private Long userId;

    public TripMemberResponse(
            Long id,
            Long userId,
            String name,
            String email,
            String avatarUrl) {

        this.id = id;
        this.userId = userId;
        this.name = name;
        this.email = email;
        this.avatarUrl = avatarUrl;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public Long getUserId() {
        return userId;
    }
}