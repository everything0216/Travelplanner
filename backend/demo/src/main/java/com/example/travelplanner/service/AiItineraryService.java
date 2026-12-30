
package com.example.travelplanner.service;

import com.example.travelplanner.dto.AiItineraryItem;
import com.example.travelplanner.dto.AiItineraryRequest;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class AiItineraryService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    private static final String MODEL = "gemini-3.5-flash-lite";

    public AiItineraryService(ObjectMapper objectMapper) {
        this.restClient = RestClient.create();
        this.objectMapper = objectMapper;
    }

    public List<AiItineraryItem> generateItinerary(
            AiItineraryRequest request,
            String destination,
            LocalDate startDate,
            LocalDate endDate
    ) throws Exception {

        String prompt = """
                You are a professional travel planner.

                Create a practical travel itinerary based on these details:

                Destination: %s
                Start date: %s
                End date: %s
                Budget: %s
                Preferences: %s
                Additional requirements: %s

                Requirements:
                1. Generate activities for every day of the trip.
                2. Keep activities within the given trip dates.
                3. Arrange activities in a logical travel order.
                4. Consider travel time between locations.
                5. Estimate the cost of each activity in the destination's local currency.
                6. Provide a short and useful note for each activity.
                7. Provide a Google Maps search URL for each location.
                8. Return JSON only. Do not include Markdown or explanations.

                The JSON must be an array of objects with these fields:
                date, time, location, googleMapsUrl, note, cost.

                Use ISO date format YYYY-MM-DD.
                Use 24-hour time format.
                Use numbers for cost.
                """.formatted(
                destination,
                startDate,
                endDate,
                request.budget(),
                request.preferences(),
                request.extraRequirements()
        );

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of(
                                "parts", List.of(
                                        Map.of("text", prompt)
                                )
                        )
                ),
                "generationConfig", Map.of(
                        "responseMimeType", "application/json"
                )
        );

        JsonNode response = null;

        for (int attempt = 1; attempt <= 4; attempt++) {
            try {
                response = restClient.post()
                        .uri("https://generativelanguage.googleapis.com/v1beta/models/"
                                + MODEL + ":generateContent")
                        .header("x-goog-api-key", apiKey)
                        .header("Content-Type", "application/json")
                        .body(requestBody)
                        .retrieve()
                        .body(JsonNode.class);

                break;

            } catch (org.springframework.web.client.HttpServerErrorException.ServiceUnavailable e) {

                if (attempt == 4) {
                    throw e;
                }

                long waitTime = (long) Math.pow(2, attempt) * 1000;

                System.out.println(
                        "Gemini is busy. Retry attempt: " + (attempt + 1)
                );

                Thread.sleep(waitTime);
            }
        }

        String jsonText = response
                .path("candidates")
                .path(0)
                .path("content")
                .path("parts")
                .path(0)
                .path("text")
                .asText();

        if (jsonText.isBlank()) {
            throw new IllegalStateException(
                    "Gemini returned an empty response."
            );
        }

        return objectMapper.readValue(
                jsonText,
                new TypeReference<List<AiItineraryItem>>() {}
        );
    }
}
