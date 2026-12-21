Feature: Due dates

  @due-dates-a-task-is-created-with-a-due-date
  Scenario: A task is created with a due date
    When I create a task "Submit the report" due on "2027-03-01"
    Then the response status is 201
    And the created task is due on "2027-03-01"

  @due-dates-a-task-created-without-a-due-date-has-none
  Scenario: A task created without a due date has none
    When I create a task titled "Tidy the desk"
    Then the response status is 201
    And the created task has no due date

  @due-dates-an-impossible-due-date-is-refused
  Scenario: An impossible due date is refused
    When I create a task "Plan the trip" due on "2027-02-30"
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Due date must be a real date in the form YYYY-MM-DD"}
      """
    And no task "Plan the trip" is listed

  @due-dates-a-listed-task-shows-its-due-date
  Scenario: A listed task shows its due date
    Given I created a task "Send the invoices" due on "2027-04-15"
    When I list the tasks
    Then the task "Send the invoices" in the list is due on "2027-04-15"
