
package com.example.travelplanner.service;

import com.example.travelplanner.entity.FlightJourney;
import com.example.travelplanner.entity.Trip;
import com.example.travelplanner.entity.User;
import com.example.travelplanner.repository.FlightJourneyRepository;
import com.example.travelplanner.repository.TripRepository;
import com.example.travelplanner.repository.UserRepository;
import com.example.travelplanner.entity.Flight;
import java.util.ArrayList;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FlightJourneyService {

    private final FlightJourneyRepository flightJourneyRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;

    public FlightJourneyService(
            FlightJourneyRepository flightJourneyRepository,
            TripRepository tripRepository,
            UserRepository userRepository
    ) {
        this.flightJourneyRepository = flightJourneyRepository;
        this.tripRepository = tripRepository;
        this.userRepository = userRepository;
    }

    // 查詢旅行底下的所有航程
    public List<FlightJourney> getJourneys(
            Long tripId,
            String email
    ) {
        Trip trip = getAccessibleTrip(tripId, email);

        return flightJourneyRepository.findByTripId(trip.getId());
    }


    // 新增整趟航程（包含多個航段）

    @Transactional
    public FlightJourney createJourney(
            Long tripId,
            FlightJourney journey,
            String email
    ) {
        Trip trip = getAccessibleTrip(tripId, email);

        journey.setId(null);
        journey.setTrip(trip);

        if (journey.getFlights() == null
                || journey.getFlights().isEmpty()) {
            throw new RuntimeException(
                    "Journey must contain at least one flight"
            );
        }

        for (int i = 0; i < journey.getFlights().size(); i++) {
            Flight flight = journey.getFlights().get(i);

            flight.setId(null);
            flight.setTrip(trip);
            flight.setJourney(journey);
            flight.setSegmentOrder(i + 1);
        }

        return flightJourneyRepository.save(journey);
    }


    // 修改整趟航程（包含所有航段）

    @Transactional
    public FlightJourney updateJourney(
            Long tripId,
            Long journeyId,
            FlightJourney updatedJourney,
            String email
    ) {
        Trip trip = getAccessibleTrip(tripId, email);

        FlightJourney journey = flightJourneyRepository
                .findById(journeyId)
                .filter(j -> j.getTrip().getId().equals(trip.getId()))
                .orElseThrow(() ->
                        new RuntimeException("Journey not found")
                );

        if (updatedJourney.getFlights() == null
                || updatedJourney.getFlights().isEmpty()) {
            throw new RuntimeException(
                    "Journey must contain at least one flight"
            );
        }

        journey.setJourneyType(updatedJourney.getJourneyType());
        journey.setJourneyName(updatedJourney.getJourneyName());

        // 逐筆移除舊航段
        while (!journey.getFlights().isEmpty()) {
            journey.getFlights().remove(0);
        }

        // 加入新的航段
        for (int i = 0; i < updatedJourney.getFlights().size(); i++) {
            Flight flight = updatedJourney.getFlights().get(i);

            flight.setId(null);
            flight.setTrip(trip);
            flight.setJourney(journey);
            flight.setSegmentOrder(i + 1);

            journey.getFlights().add(flight);
        }

        return flightJourneyRepository.save(journey);
    }

    // 刪除整趟航程
    @Transactional
    public void deleteJourney(
            Long tripId,
            Long journeyId,
            String email
    ) {
        Trip trip = getAccessibleTrip(tripId, email);

        FlightJourney journey = flightJourneyRepository
                .findById(journeyId)
                .filter(j -> j.getTrip().getId().equals(trip.getId()))
                .orElseThrow(() ->
                        new RuntimeException("Journey not found")
                );

        flightJourneyRepository.delete(journey);
    }



    // 確認使用者是否有權限存取旅行
    private Trip getAccessibleTrip(
            Long tripId,
            String email
    ) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        return tripRepository.findAccessibleTrip(tripId, user)
                .orElseThrow(() ->
                        new RuntimeException("Trip not found or access denied")
                );
    }
}
