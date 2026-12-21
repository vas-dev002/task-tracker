Feature: Service ping

  @service-ping-ping-answers-pong-while-health-stays-intact
  Scenario: Ping answers pong while health stays intact
    When the client sends a "GET" request to "/ping"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "\"ping\""
    And the response JSON has the key "ping"
    And the response JSON equals:
      """
      {"ping": "pong"}
      """
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response JSON equals:
      """
      {"status": "ok"}
      """
    When the client sends a "GET" request to "/ping/nope"
    Then the response status is 404
