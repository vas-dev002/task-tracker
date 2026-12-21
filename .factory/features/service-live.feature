Feature: Service live

  @service-live-live-liveness-and-health-remain-intact
  Scenario: Live liveness and health remain intact
    When the client sends a "GET" request to "/live"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "\"alive\""
    And the response JSON includes:
      """
      {"alive": true}
      """
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response JSON includes:
      """
      {"status": "ok"}
      """
    When the client sends a "GET" request to "/live/extra"
    Then the response status is 404
