Feature: Service e2e-5605

  @service-e2e-5605-new-endpoint-and-existing-routes-intact
  Scenario: New endpoint and existing routes intact
    When the client sends a "GET" request to "/e2e-5605"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response JSON has the key "value"
    And the response JSON includes:
      """
      {"value": 5605}
      """
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response JSON equals:
      """
      {"status": "ok"}
      """
    When the client sends a "GET" request to "/status"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response JSON equals:
      """
      {"status": "ok"}
      """
    When the client sends a "GET" request to "/e2e-5605/extra"
    Then the response status is 404
    When the client sends a "GET" request to "/status/extra"
    Then the response status is 404
