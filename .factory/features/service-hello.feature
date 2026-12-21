Feature: Service hello

  @service-hello-greeting-routes-preserve-existing-endpoints
  Scenario: Greeting routes preserve existing endpoints
    When the client sends a "GET" request to "/hello"
    Then the response status is 200
    And the response header "content-type" is exactly "application/json"
    And the response body contains "\"message\""
    And the response JSON has the key "message"
    And the response JSON includes:
      """
      { "message": "hello" }
      """
    When the client sends a "GET" request to "/health"
    Then the response status is 200
    And the response JSON includes:
      """
      { "status": "ok" }
      """
    When the client sends a "GET" request to "/ping"
    Then the response status is 200
    And the response JSON includes:
      """
      { "ping": "pong" }
      """
    When the client sends a "GET" request to "/hello/world"
    Then the response status is 404
