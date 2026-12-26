Feature: Due after filter

  @due-after-filter-only-tasks-due-after-the-date-are-listed
  Scenario: Only tasks due after the date are listed
    Given I created a task "Paint the garden fence" due on "2028-06-10"
    And I created a task "Clean the gutters" due on "2028-05-20"
    When I list the tasks due after "2028-06-01"
    Then the response status is 200
    And the list contains a task "Paint the garden fence"
    And the list does not contain a task "Clean the gutters"

  @due-after-filter-a-task-due-on-the-date-itself-is-not-listed
  Scenario: A task due on the date itself is not listed
    Given I created a task "Order the firewood" due on "2028-06-01"
    And I created a task "Stack the firewood" due on "2028-06-02"
    When I list the tasks due after "2028-06-01"
    Then the response status is 200
    And the list contains a task "Stack the firewood"
    And the list does not contain a task "Order the firewood"

  @due-after-filter-a-task-without-a-due-date-is-not-listed
  Scenario: A task without a due date is not listed
    Given I created a task "Label the storage boxes"
    And I created a task "Empty the storage unit" due on "2028-07-15"
    When I list the tasks due after "2028-06-01"
    Then the response status is 200
    And the list contains a task "Empty the storage unit"
    And the list does not contain a task "Label the storage boxes"

  @due-after-filter-an-impossible-date-is-refused
  Scenario: An impossible date is refused
    When I list the tasks due after "2028-02-30"
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Due after must be a real date in the form YYYY-MM-DD"}
      """

  @due-after-filter-both-date-filters-together-list-the-tasks-due-between-the-dates
  Scenario: Both date filters together list the tasks due between the dates
    Given I created a task "Air the winter coats" due on "2028-08-05"
    And I created a task "Mend the winter coats" due on "2028-08-15"
    And I created a task "Sell the winter coats" due on "2028-08-25"
    When I list the tasks due after "2028-08-10" and before "2028-08-20"
    Then the response status is 200
    And the list contains a task "Mend the winter coats"
    And the list does not contain a task "Air the winter coats"
    And the list does not contain a task "Sell the winter coats"

  @due-after-filter-without-the-filter-tasks-with-and-without-a-due-date-are-listed
  Scenario: Without the filter tasks with and without a due date are listed
    Given I created a task "Oil the front gate" due on "2028-09-01"
    And I created a task "Test the smoke alarm"
    When I list the tasks without a date filter
    Then the response status is 200
    And the list contains a task "Oil the front gate"
    And the list contains a task "Test the smoke alarm"
