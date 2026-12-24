Feature: Due before filter

  @due-before-filter-only-tasks-due-before-the-date-are-listed
  Scenario: Only tasks due before the date are listed
    Given I created a task "Book the dentist" due on "2027-05-20"
    And I created a task "Service the boiler" due on "2027-06-10"
    When I list the tasks due before "2027-06-01"
    Then the response status is 200
    And the list contains a task "Book the dentist"
    And the list does not contain a task "Service the boiler"

  @due-before-filter-an-impossible-date-is-refused
  Scenario: An impossible date is refused
    When I list the tasks due before "2027-02-30"
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Due before must be a real date in the form YYYY-MM-DD"}
      """

  @due-before-filter-tasks-without-a-due-date-are-left-out-even-when-nothing-else-matches
  Scenario: Tasks without a due date are left out, even when nothing else matches
    Given I created a task "Sort the old photos"
    When I list the tasks due before "2000-01-01"
    Then the response status is 200
    And the list is empty

  @due-before-filter-the-date-filter-works-together-with-the-status-filter
  Scenario: The date filter works together with the status filter
    Given I created a task "Renew the home insurance" due on "2027-05-06"
    And I created a completed task "Renew the car insurance" due on "2027-05-05"
    And I created a task "Renew the travel insurance" due on "2027-07-01"
    When I list the open tasks due before "2027-06-01"
    Then the response status is 200
    And the list contains a task "Renew the home insurance"
    And the list does not contain a task "Renew the car insurance"
    And the list does not contain a task "Renew the travel insurance"

  @due-before-filter-a-task-due-on-the-date-itself-is-not-listed
  Scenario: A task due on the date itself is not listed
    Given I created a task "Collect the parcel" due on "2027-06-01"
    And I created a task "Return the parcel" due on "2027-05-31"
    When I list the tasks due before "2027-06-01"
    Then the response status is 200
    And the list contains a task "Return the parcel"
    And the list does not contain a task "Collect the parcel"
