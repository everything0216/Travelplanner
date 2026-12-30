
package com.example.travelplanner.repository;

import com.example.travelplanner.entity.Flight;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FlightRepository
        extends JpaRepository<Flight, Long> {

    // 依照行程查詢所有航班（暫時保留舊功能）
    List<Flight> findByTripIdOrderByDepartureTimeAsc(
            Long tripId
    );

    // 依照航程查詢所有航段
    List<Flight> findByJourneyIdOrderBySegmentOrderAsc(
            Long journeyId
    );
}
