Feature: Service weekday

  @service-weekday-weekday-returns-today-s-english-day-name
  Scenario: Weekday returns today's English day name
    When the client sends a "GET" request to "/weekday"
    Then the response status is 200
    And the response JSON has the key "weekday"
    And the "weekday" value in the answer is a full English day name matching today's UTC day, allowing for a midnight rollover
    When the client sends a "GET" request to "/weekday"
    Then the response status is 200
    And the response JSON includes:
      """
      {"weekday": "${first response weekday}"}
      """
