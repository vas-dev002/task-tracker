Feature: Task status filter

  @task-status-filter-only-completed-tasks-are-listed
  Scenario: Only completed tasks are listed
    Given I created a completed task "File the taxes"
    And I created a task "File the expenses"
    When I list the completed tasks
    Then the list contains a task "File the taxes"
    And the list does not contain a task "File the expenses"
    And every listed task is completed

  @task-status-filter-only-open-tasks-are-listed
  Scenario: Only open tasks are listed
    Given I created a completed task "Wash the car"
    And I created a task "Wax the car"
    When I list the open tasks
    Then the list contains a task "Wax the car"
    And the list does not contain a task "Wash the car"
    And no listed task is completed

  @task-status-filter-an-unknown-status-is-refused
  Scenario: An unknown status is refused
    When I list the tasks with status "archived"
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Status must be completed or open"}
      """
