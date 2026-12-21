Feature: Tasks API

  @tasks-api-list-the-stored-tasks
  Scenario: List the stored tasks
    When I list the tasks
    Then the list contains a task "Initial Task"

  @tasks-api-a-created-task-is-listed
  Scenario: A created task is listed
    Given I created a task "Write the release notes"
    When I list the tasks
    Then the list contains a task "Write the release notes"
    And the task "Write the release notes" is not completed
