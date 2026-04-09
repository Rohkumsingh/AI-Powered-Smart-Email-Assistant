package com.smartemailassistant.dto;

import jakarta.validation.constraints.NotBlank;

public class EmailRequest {
  @NotBlank
  private String emailContent;

  @NotBlank
  private String tone;

  public String getEmailContent() {
    return emailContent;
  }

  public void setEmailContent(String emailContent) {
    this.emailContent = emailContent;
  }

  public String getTone() {
    return tone;
  }

  public void setTone(String tone) {
    this.tone = tone;
  }
}
