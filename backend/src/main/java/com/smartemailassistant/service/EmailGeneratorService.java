package com.smartemailassistant.service;

import com.smartemailassistant.dto.EmailRequest;
import com.smartemailassistant.dto.OpenAIRequest;
import com.smartemailassistant.dto.OpenAIResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import org.springframework.http.MediaType;

@Service
public class EmailGeneratorService {

  private final WebClient webClient;

  @Value("${ai.api-key}")
  private String apiKey;

  @Value("${ai.model-endpoint}")
  private String modelEndpoint;

  @Value("${ai.model}")
  private String model;

  public EmailGeneratorService(WebClient webClient) {
    this.webClient = webClient;
  }

  public String generateReply(EmailRequest request) {
    String prompt = buildPrompt(request.getEmailContent(), request.getTone());

    OpenAIRequest openAIRequest = new OpenAIRequest();
    openAIRequest.setModel(model);
    openAIRequest.setInput(prompt);

    try {
      OpenAIResponse response = webClient
        .post()
        .uri(uriBuilder -> uriBuilder
          .path(modelEndpoint)
          .build())
        .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
        .contentType(MediaType.APPLICATION_JSON)
        .accept(MediaType.APPLICATION_JSON)
        .bodyValue(openAIRequest)
        .retrieve()
        .bodyToMono(OpenAIResponse.class)
        .block();

      String text = extractText(response);
      if (text.isEmpty()) {
        throw new AiServiceException("AI returned an empty response.");
      }
      return text;
    } catch (WebClientResponseException ex) {
      String body = ex.getResponseBodyAsString();
      if (body != null && body.length() > 500) {
        body = body.substring(0, 500) + "...";
      }
      throw new AiServiceException("AI service error: " + ex.getStatusCode() + " " + body);
    } catch (Exception ex) {
      throw new AiServiceException("Unexpected AI error: " + ex.getMessage());
    }
  }

  private String buildPrompt(String emailContent, String tone) {
    String safeTone = tone == null ? "professional" : tone.trim().toLowerCase();
    return "Generate a " + safeTone + " email reply for the following email:\n" + emailContent;
  }

  private String extractText(OpenAIResponse response) {
    if (response == null) {
      return "";
    }
    String text = response.getOutput_text();
    return text == null ? "" : text.trim();
  }
}
