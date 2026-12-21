Feature: Service ready

  @service-ready-readiness-endpoint-reports-ready-while-health-stays-intact
  Scenario: Readiness endpoint reports ready while health stays intact
    When the client sends a "GET" request to "/ready"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "\"ready\""
    And the response JSON includes:
      """
      {"ready": true}
      """
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response JSON includes:
      """
      {"status": "ok"}
      """
    When the client sends a "GET" request to "/ready/extra"
    Then the response status is 404
