Feature: Clear completed

  @clear-completed-clearing-removes-the-completed-tasks-and-keeps-the-open-ones
  Scenario: Clearing removes the completed tasks and keeps the open ones
    Given the task list holds these tasks:
      | title         | completed |
      | Pay the rent  | yes       |
      | Call the bank | no        |
    When I visit the task screen
    And I clear the completed tasks
    Then the task table shows "Call the bank"
    And the task table does not show "Pay the rent"

  @clear-completed-with-no-completed-task-there-is-nothing-to-clear
  Scenario: With no completed task there is nothing to clear
    Given the task list holds these tasks:
      | title         | completed |
      | Call the bank | no        |
    When I visit the task screen
    Then I cannot clear the completed tasks

  @clear-completed-clearing-when-every-task-is-completed-empties-the-list
  Scenario: Clearing when every task is completed empties the list
    Given the task list holds these tasks:
      | title          | completed |
      | Pay the rent   | yes       |
      | Book the train | yes       |
    When I visit the task screen
    And I clear the completed tasks
    Then the screen says "No tasks yet"
