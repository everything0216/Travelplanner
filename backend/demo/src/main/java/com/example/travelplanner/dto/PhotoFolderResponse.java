
package com.example.travelplanner.dto;

import java.time.LocalDateTime;

public record PhotoFolderResponse(
        Long id,
        Long tripId,
        String name,
        LocalDateTime createdAt
) {
}
