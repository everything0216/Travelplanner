
package com.example.travelplanner.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record AiItineraryItem(
        LocalDate date,
        String time,
        String location,
        String googleMapsUrl,
        String note,
        BigDecimal cost
) {
}
