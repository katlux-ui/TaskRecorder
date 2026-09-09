Feature: Task Search and Filtering
  As a user with many scheduled events
  I want to search and filter tasks in the events table
  So that I can quickly find specific tasks by name or description

  Background:
    Given the Task Recorder application is loaded with sample tasks

  Scenario: Searching tasks by title match
    When I type "Birthday" into the search query input
    Then the task table should show 1 matching row
    And the displayed tasks should contain "My Birthday"

  Scenario: Searching tasks by non-existent term
    When I type "NonExistentTaskXYZ" into the search query input
    Then the task table should show 0 matching rows

  Scenario: Clearing search query restores task list
    Given I have searched for "Birthday"
    When I clear the search query input
    Then the task table should show all tasks
