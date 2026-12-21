Feature: Service ui-7910

  @service-ui-7910-ui-7910-route-and-neighboring-paths
  Scenario: UI 7910 route and neighboring paths
    When the client sends a "GET" request to "/ui-7910"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "\"value\""
    And the response JSON has the key "value"
    And the response JSON includes:
      """
      {
        "value": 7910
      }
      """
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "\"status\""
    And the response JSON equals:
      """
      {
        "status": "ok"
      }
      """
    When the client sends a "GET" request to "/ui-7910/extra"
    Then the response status is 404
    When the client sends a "GET" request to "/ui-7910x"
    Then the response status is 404
    When the client sends a "POST" request to "/ui-7910"
    Then the response status is 501
    When the client sends a "GET" request to "/ui-7911"
    Then the response status is 404
