Feature: Service ui-8490

  @service-ui-8490-get-endpoint-returns-value
  Scenario: GET endpoint returns value
    When the client sends a "GET" request to "/ui-8490"
    Then the response status is 200
    And the response JSON equals:
      """
      {"value": 8490}
      """
