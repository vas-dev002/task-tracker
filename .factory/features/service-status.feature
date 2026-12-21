Feature: Service status

  @service-status-service-status-remains-intact
  Scenario: Service status remains intact

    When the client sends a "GET" request to "/status"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "\"status\""
    And the response JSON has the key "status"
    And the response JSON includes:
      """
      { "status": "ok" }
      """

    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response JSON equals:
      """
      { "status": "ok" }
      """

    When the client sends a "GET" request to "/status/extra"
    Then the response status is 404
