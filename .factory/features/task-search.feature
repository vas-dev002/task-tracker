Feature: Task search

  @task-search-a-search-finds-tasks-by-part-of-the-title-ignoring-case
  Scenario: A search finds tasks by part of the title, ignoring case
    Given I created a task "Renew the passport"
    And I created a task "Buy stamps"
    When I search the tasks for "PASSPORT"
    Then the response status is 200
    And the list contains a task "Renew the passport"
    And the list does not contain a task "Buy stamps"

  @task-search-a-search-nothing-matches-returns-an-empty-list
  Scenario: A search nothing matches returns an empty list
    When I search the tasks for "no task title has this text 7f3c"
    Then the response status is 200
    And the list is empty

  @task-search-an-empty-search-lists-every-task
  Scenario: An empty search lists every task
    When I search the tasks for ""
    Then the response status is 200
    And the list contains a task "Initial Task"
