
package com.example.travelplanner.repository;

import com.example.travelplanner.entity.FlightJourney;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FlightJourneyRepository
        extends JpaRepository<FlightJourney, Long> {

    List<FlightJourney> findByTripId(Long tripId);
}
