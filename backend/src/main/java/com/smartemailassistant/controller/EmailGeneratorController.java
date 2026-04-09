package com.smartemailassistant.controller;

import com.smartemailassistant.dto.EmailRequest;
import com.smartemailassistant.service.EmailGeneratorService;
import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/email")
public class EmailGeneratorController {

  private final EmailGeneratorService emailGeneratorService;

  @Autowired
  public EmailGeneratorController(EmailGeneratorService emailGeneratorService) {
    this.emailGeneratorService = emailGeneratorService;
  }

  @PostMapping("/generate")
  public ResponseEntity<Map<String, String>> generate(@Valid @RequestBody EmailRequest request) {
    String reply = emailGeneratorService.generateReply(request);
    Map<String, String> response = new HashMap<>();
    response.put("reply", reply);
    return ResponseEntity.ok(response);
  }
}
