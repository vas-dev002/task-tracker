Feature: Service e2e-6815

  @service-e2e-6815-e2e-endpoint-preserves-health-and-status
  Scenario: E2E endpoint preserves health and status
    When the client sends a "GET" request to "/e2e-6815"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "\"value\""
    And the response JSON has the key "value"
    And the response JSON includes:
      """
      {"value": 6815}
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
    When the client sends a "GET" request to "/e2e-6815/extra"
    Then the response status is 404
    When the client sends a "GET" request to "/e2e-6815x"
    Then the response status is 404
