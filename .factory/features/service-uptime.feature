Feature: Service uptime

  @service-uptime-uptime-returns-non-negative-numeric-seconds
  Scenario: Uptime returns non-negative numeric seconds
    When the client sends a "GET" request to "/uptime"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "uptime_seconds"
    And the response JSON has the key "uptime_seconds"
    And the uptime in the answer is a number, not a boolean, and is at least 0

  @service-uptime-uptime-grows-between-calls
  Scenario: Uptime grows between calls
    When the client sends a "GET" request to "/uptime"
    Then the response status is 200
    And the response JSON has the key "uptime_seconds"
    When the client waits "1" second
    When the client sends a "GET" request to "/uptime"
    Then the response status is 200
    And the response JSON has the key "uptime_seconds"
    Then the uptime in the first answer is a number of at least 0
    And the uptime in the second answer is a number of at least 0
    And the uptime in the second answer is strictly greater than the uptime in the first answer
