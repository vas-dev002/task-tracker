Feature: Service info

  @service-info-service-info-is-reported-health-unchanged
  Scenario: Service info is reported, health unchanged
    When the client sends a "GET" request to "/info"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "\"version\""
    And the response JSON includes:
      """
      {
        "name": "task-tracker",
        "version": "0.1.0"
      }
      """
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response JSON equals:
      """
      {
        "status": "ok"
      }
      """
    When the client sends a "GET" request to "/info/extra"
    Then the response status is 404
