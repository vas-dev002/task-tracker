Feature: Service health

  @service-health-the-service-reports-healthy
  Scenario: The service reports healthy
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response JSON includes:
      """
      {"status": "ok"}
      """

  @service-health-health-endpoint-remains-healthy
  Scenario: Health endpoint remains healthy
    When the client sends a "GET" request to "/health"
    Then the response status is 200

  @service-health-health-and-neighboring-endpoints-still-work
  Scenario: Health and neighboring endpoints still work
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response JSON equals:
      """
      {"status": "ok"}
      """
    When the client sends a "GET" request to "/uptime"
    Then the response status is 200
    And the response body contains "uptime_seconds"
    And the response JSON has the key "uptime_seconds"
    When the client sends a "GET" request to "/ping"
    Then the response status is 200
    And the response JSON equals:
      """
      {"ping": "pong"}
      """
    When the client sends a "GET" request to "/info"
    Then the response status is 200
    And the response JSON has the key "name"
    And the response JSON has the key "version"
    When the client sends a "GET" request to "/uptime-not-a-route"
    Then the response status is 404

  @service-health-existing-health-endpoint-still-succeeds
  Scenario: Existing health endpoint still succeeds
    When the client sends a "GET" request to "/health"
    Then the response status is 200

  @service-health-health-and-weekday-endpoints-both-respond
  Scenario: Health and weekday endpoints both respond
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response JSON has the key "status"
    And the response JSON includes:
      """
      {
        "status": "ok"
      }
      """
    When the client sends a "GET" request to "/weekday"
    Then the response status is 200
    And the response JSON has the key "weekday"
