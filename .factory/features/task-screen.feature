Feature: Task screen

  @task-screen-a-task-created-through-the-api-shows-on-the-screen
  Scenario: A task created through the API shows on the screen
    Given a task "Book the venue" was created through the API
    When I open the task screen
    Then the task table shows "Book the venue"
