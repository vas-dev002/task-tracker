Feature: Task sorting

  @task-sorting-tasks-sorted-by-title-ignore-case
  Scenario: Tasks sorted by title ignore case
    Given I created a task "sorting check: Banana"
    And I created a task "Sorting check: apple"
    When I list the tasks sorted by "title"
    Then the response status is 200
    And the task "Sorting check: apple" is listed before "sorting check: Banana"

  @task-sorting-tasks-sorted-by-due-date-put-the-earliest-first-and-undated-last
  Scenario: Tasks sorted by due date put the earliest first and undated last
    Given I created a task "Return the library books" due on "2027-06-01"
    And I created a task "Renew the library card" due on "2027-05-01"
    And I created a task "Donate the old books"
    When I list the tasks sorted by "dueDate"
    Then the response status is 200
    And the task "Renew the library card" is listed before "Return the library books"
    And the task "Return the library books" is listed before "Donate the old books"

  @task-sorting-an-unknown-sort-is-refused
  Scenario: An unknown sort is refused
    When I list the tasks sorted by "priority"
    Then the response status is 400
    And the response body is the JSON:
      """
      {"error": "Sort must be title or dueDate"}
      """
