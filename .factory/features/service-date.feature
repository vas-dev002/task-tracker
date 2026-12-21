Feature: Service date

  @service-date-get-date-returns-today-s-utc-date
  Scenario: GET /date returns today's UTC date
    When the client sends a "GET" request to "/date"
    Then the response status is 200
    And the response JSON has the key "date"
    And the date in the answer is formatted as "YYYY-MM-DD"
    And the date in the answer is today's UTC date, allowing for a "5" minute midnight rollover
