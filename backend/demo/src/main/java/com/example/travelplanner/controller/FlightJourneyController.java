
package com.example.travelplanner.controller;

import com.example.travelplanner.entity.FlightJourney;
import com.example.travelplanner.service.FlightJourneyService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trips/{tripId}/flight-journeys")
public class FlightJourneyController {

    private final FlightJourneyService flightJourneyService;

    public FlightJourneyController(
            FlightJourneyService flightJourneyService
    ) {
        this.flightJourneyService = flightJourneyService;
    }

    // 查詢整趟旅行的所有航程
    @GetMapping
    public ResponseEntity<List<FlightJourney>> getJourneys(
            @PathVariable Long tripId,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                flightJourneyService.getJourneys(
                        tripId,
                        authentication.getName()
                )
        );
    }

    // 一次新增整趟航程（包含多個航段）
    @PostMapping
    public ResponseEntity<FlightJourney> createJourney(
            @PathVariable Long tripId,
            @RequestBody FlightJourney journey,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                flightJourneyService.createJourney(
                        tripId,
                        journey,
                        authentication.getName()
                )
        );
    }


    // 修改整趟航程
    @PutMapping("/{journeyId}")
    public ResponseEntity<FlightJourney> updateJourney(
            @PathVariable Long tripId,
            @PathVariable Long journeyId,
            @RequestBody FlightJourney journey,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                flightJourneyService.updateJourney(
                        tripId,
                        journeyId,
                        journey,
                        authentication.getName()
                )
        );
    }

    // 刪除整趟航程
    @DeleteMapping("/{journeyId}")
    public ResponseEntity<Void> deleteJourney(
            @PathVariable Long tripId,
            @PathVariable Long journeyId,
            Authentication authentication
    ) {
        flightJourneyService.deleteJourney(
                tripId,
                journeyId,
                authentication.getName()
        );

        return ResponseEntity.noContent().build();
    }

}
