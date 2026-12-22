Feature: Rename a task

  @rename-a-task-a-renamed-task-shows-its-new-title
  Scenario: A renamed task shows its new title
    Given the task list holds these tasks:
      | title        | completed |
      | Draft agenda | no        |
    When I visit the task screen
    And I rename the task "Draft agenda" to "Write the meeting agenda"
    Then the task table shows "Write the meeting agenda"
    And the task table does not show "Draft agenda"

  @rename-a-task-a-blank-title-is-refused
  Scenario: A blank title is refused
    Given the task list holds these tasks:
      | title        | completed |
      | Draft agenda | no        |
    When I visit the task screen
    And I rename the task "Draft agenda" to "   "
    Then the screen says "Please enter a task title"
    And the task table shows "Draft agenda"

  @rename-a-task-cancelling-a-rename-keeps-the-old-title
  Scenario: Cancelling a rename keeps the old title
    Given the task list holds these tasks:
      | title        | completed |
      | Draft agenda | no        |
    When I visit the task screen
    And I start renaming the task "Draft agenda" to "Something else" and cancel
    Then the task table shows "Draft agenda"
    And the task table does not show "Something else"
