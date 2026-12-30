
package com.example.travelplanner.dto;

import java.math.BigDecimal;
import java.util.List;

public record AiItineraryRequest(
        BigDecimal budget,
        List<String> preferences,
        String extraRequirements
) {
}
