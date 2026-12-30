
package com.example.travelplanner.controller;

import com.example.travelplanner.dto.AiItineraryItem;
import com.example.travelplanner.dto.AiItineraryRequest;
import com.example.travelplanner.entity.Trip;
import com.example.travelplanner.service.AiItineraryService;
import com.example.travelplanner.service.TripService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips/{tripId}/ai-itinerary")
public class AiItineraryController {

    private final AiItineraryService aiItineraryService;
    private final TripService tripService;

    public AiItineraryController(
            AiItineraryService aiItineraryService,
            TripService tripService
    ) {
        this.aiItineraryService = aiItineraryService;
        this.tripService = tripService;
    }

    @PostMapping
    public ResponseEntity<?> generateItinerary(
            @PathVariable Long tripId,
            @RequestBody AiItineraryRequest request,
            Authentication authentication
    ) {
        try {
            String email = authentication.getName();

            // 確認目前使用者有權限存取這趟旅行
            Trip trip = tripService.getAccessibleTrip(tripId, email)
                    .orElse(null);

            if (trip == null) {
                return ResponseEntity.notFound().build();
            }

            // 取得旅行資訊並產生 AI 行程
            List<AiItineraryItem> result =
                    aiItineraryService.generateItinerary(
                            request,
                            trip.getDestination(),
                            trip.getStartDate(),
                            trip.getEndDate()
                    );

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            e.printStackTrace();

            return ResponseEntity.internalServerError()
                    .body("Failed to generate AI itinerary: " + e.getMessage());
        }
    }
}
