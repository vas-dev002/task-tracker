Feature: Task validation

  @task-validation-a-task-without-a-title-is-refused
  Scenario: A task without a title is refused
    When I create a task with no title
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Title is required"}
      """

  @task-validation-a-blank-title-is-refused
  Scenario: A blank title is refused
    When I create a task titled "   "
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Title is required"}
      """

  @task-validation-a-title-at-the-length-limit-is-accepted
  Scenario: A title at the length limit is accepted
    When I create a task with a title of 100 characters
    Then the response status is 201
    And the created task's title has 100 characters

  @task-validation-a-title-over-the-length-limit-is-refused
  Scenario: A title over the length limit is refused
    When I create a task with a title of 101 characters
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Title must be at most 100 characters"}
      """

  @task-validation-a-title-the-old-limit-allowed-is-now-refused
  Scenario: A title the old limit allowed is now refused
    When I create a task with a title of 200 characters
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Title must be at most 100 characters"}
      """
