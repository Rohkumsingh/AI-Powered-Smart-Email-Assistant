package com.smartemailassistant.dto;

public class OpenAIRequest {
  private String model;
  private String input;

  public String getModel() {
    return model;
  }

  public void setModel(String model) {
    this.model = model;
  }

  public String getInput() {
    return input;
  }

  public void setInput(String input) {
    this.input = input;
  }
}
