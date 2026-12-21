Feature: Missing tasks

  @missing-tasks-an-unknown-task-id-is-not-found
  Scenario: An unknown task id is not found
    When I request the task with id "00000000-0000-4000-8000-000000000000"
    Then the response status is 404
    And the response body is the JSON:
      """
      {"error": "Task not found"}
      """

  @missing-tasks-a-known-task-is-still-returned-by-its-id
  Scenario: A known task is still returned by its id
    Given a task "Plan the sprint" was stored through the API
    When I request that task by its id
    Then the response status is 200
    And the returned task has the title "Plan the sprint"

  @missing-tasks-the-task-screen-says-when-there-are-no-tasks
  Scenario: The task screen says when there are no tasks
    Given the task list is empty
    When I visit the task screen
    Then the screen says "No tasks yet"
