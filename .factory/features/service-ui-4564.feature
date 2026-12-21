Feature: Service ui-4564

  @service-ui-4564-new-ui-route-keeps-neighbours-intact
  Scenario: New UI route keeps neighbours intact
    When the client sends a "GET" request to "/ui-4564"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "\"value\""
    And the response JSON has the key "value"
    And the response JSON equals:
      """
      {"value": 4564}
      """
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response JSON equals:
      """
      {"status": "ok"}
      """
    When the client sends a "GET" request to "/ui-7910"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response JSON equals:
      """
      {"value": 7910}
      """
    When the client sends a "GET" request to "/ui-4564/extra"
    Then the response status is 404
    When the client sends a "GET" request to "/ui-4564x"
    Then the response status is 404
    When the client sends a "GET" request to "/ui-4565"
    Then the response status is 404
    When the client sends a "POST" request to "/ui-4564"
    Then the response status is 501
