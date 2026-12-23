Feature: Bulk complete

  @bulk-complete-several-tasks-are-completed-at-once
  Scenario: Several tasks are completed at once
    Given I created a task "Pack the tent"
    And I created a task "Pack the stove"
    When I complete the tasks "Pack the tent" and "Pack the stove" together
    Then the response status is 200
    And the task "Pack the tent" is completed
    And the task "Pack the stove" is completed

  @bulk-complete-an-unknown-id-completes-nothing
  Scenario: An unknown id completes nothing
    Given I created a task "Pack the maps"
    When I complete the task "Pack the maps" together with the unknown id "00000000-0000-4000-8000-000000000000"
    Then the response status is 404
    And the response body is the JSON:
      """
      {"error": "Task not found"}
      """
    And the task "Pack the maps" is not completed

  @bulk-complete-completing-no-tasks-is-refused
  Scenario: Completing no tasks is refused
    When I complete no tasks
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "No task ids given"}
      """

  @bulk-complete-a-completed-task-stays-completed
  Scenario: A completed task stays completed
    Given I created a completed task "Pack the boots"
    When I complete the tasks "Pack the boots" together
    Then the response status is 200
    And the task "Pack the boots" is completed
