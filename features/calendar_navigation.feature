Feature: Calendar Navigation and Day Selection
  As a user interacting with the calendar
  I want to select dates and inspect scheduled tasks on specific days
  So that I can visualize my schedule effectively

  Background:
    Given the Task Recorder application is loaded

  Scenario: Clicking a day with a single task opens details modal
    Given a task named "Single Day Task" exists on date "2026-03-28"
    When I click on the day "2026-03-28" on the calendar
    Then the task details modal should be displayed with title "Single Day Task"

  Scenario: Clicking a day with multiple tasks opens multiple tasks modal
    Given a task named "Task Alpha" exists on date "2026-06-15"
    And a task named "Task Beta" exists on date "2026-06-15" as well
    When I click on the day "2026-06-15" on the calendar
    Then the multiple tasks modal should be displayed for date "2026-06-15"
    And the modal should list "Task Alpha" and "Task Beta"
