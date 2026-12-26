Feature: Due on filter

  @due-on-filter-only-tasks-due-on-the-date-are-listed
  Scenario: Only tasks due on the date are listed
    Given I created a task "Book the ferry" due on "2029-03-15"
    And I created a task "Pack the ferry bags" due on "2029-03-14"
    And I created a task "Unpack the ferry bags" due on "2029-03-16"
    When I list the tasks due on "2029-03-15"
    Then the response status is 200
    And the list contains a task "Book the ferry"
    And the list does not contain a task "Pack the ferry bags"
    And the list does not contain a task "Unpack the ferry bags"

  @due-on-filter-a-task-without-a-due-date-is-not-listed
  Scenario: A task without a due date is not listed
    Given I created a task "Sort the ferry photos"
    And I created a task "Print the ferry photos" due on "2029-04-02"
    When I list the tasks due on "2029-04-02"
    Then the response status is 200
    And the list contains a task "Print the ferry photos"
    And the list does not contain a task "Sort the ferry photos"

  @due-on-filter-an-impossible-date-is-refused
  Scenario: An impossible date is refused
    When I list the tasks due on "2029-02-30"
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Due on must be a real date in the form YYYY-MM-DD"}
      """
