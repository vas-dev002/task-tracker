Feature: Task summary

  @task-summary-the-summary-counts-the-completed-tasks
  Scenario: The summary counts the completed tasks
    Given the task list holds these tasks:
      | title        | completed |
      | Pay rent     | yes       |
      | Call mum     | no        |
      | Water plants | yes       |
    When I visit the task screen
    Then the screen says "2 of 3 tasks completed"

  @task-summary-the-summary-of-a-single-task-says-task
  Scenario: The summary of a single task says task
    Given the task list holds these tasks:
      | title    | completed |
      | Call mum | no        |
    When I visit the task screen
    Then the screen says "0 of 1 task completed"

  @task-summary-an-empty-list-has-no-summary
  Scenario: An empty list has no summary
    Given the task list is empty
    When I visit the task screen
    Then the screen says "No tasks yet"
    And the screen shows no completion summary

  @task-summary-more-than-ten-tasks-show-on-one-page
  Scenario: More than ten tasks show on one page
    Given the task list holds 12 open tasks named "Task 1" to "Task 12"
    When I visit the task screen
    Then the task table shows "Task 12"
    And the screen says "0 of 12 tasks completed"
