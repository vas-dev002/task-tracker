Feature: Title rules when changing a task

  @title-rules-when-changing-a-task-a-blank-title-is-refused-and-the-task-keeps-its-title
  Scenario: A blank title is refused and the task keeps its title
    Given I created a task "Water the balcony plants"
    When I change the title of the task "Water the balcony plants" to "   "
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Title is required"}
      """
    And the task I created still has the title "Water the balcony plants"

  @title-rules-when-changing-a-task-a-title-over-the-length-limit-is-refused-and-the-task-keeps-its-title
  Scenario: A title over the length limit is refused and the task keeps its title
    Given I created a task "Sweep the garden path"
    When I change the title of the task "Sweep the garden path" to a title of 101 characters
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Title must be at most 100 characters"}
      """
    And the task I created still has the title "Sweep the garden path"

  @title-rules-when-changing-a-task-a-title-at-the-length-limit-is-accepted
  Scenario: A title at the length limit is accepted
    Given I created a task "Trim the front hedge"
    When I change the title of the task "Trim the front hedge" to a title of 100 characters
    Then the response status is 200
    And the task I created now has the title of 100 characters

  @title-rules-when-changing-a-task-a-task-can-be-completed-without-giving-a-title
  Scenario: A task can be completed without giving a title
    Given I created a task "Refill the bird feeder"
    When I mark the task "Refill the bird feeder" as completed without giving a title
    Then the response status is 200
    And the task "Refill the bird feeder" is completed
