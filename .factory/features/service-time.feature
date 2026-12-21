Feature: Service time

  @service-time-get-time-returns-utc-time
  Scenario: GET /time returns UTC time
    When the client sends a "GET" request to "/time"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "time"
    And the response JSON has the key "time"
    And the time in the answer is an ISO 8601 UTC timestamp

  @service-time-time-and-health-endpoints-both-respond
  Scenario: Time and health endpoints both respond
    When the client sends a "GET" request to "/time"
    Then the response status is 200
    And the response JSON has the key "time"
    When the client sends a "GET" request to "/health"
    Then the response status is 200
