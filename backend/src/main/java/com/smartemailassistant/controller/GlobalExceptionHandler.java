package com.smartemailassistant.controller;

import com.smartemailassistant.dto.ErrorResponse;
import com.smartemailassistant.service.AiServiceException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(AiServiceException.class)
  public ResponseEntity<ErrorResponse> handleAiError(AiServiceException ex) {
    return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
      .body(new ErrorResponse(ex.getMessage()));
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ErrorResponse> handleGeneric(Exception ex) {
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
      .body(new ErrorResponse("Server error: " + ex.getMessage()));
  }
}
