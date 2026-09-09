Feature: Task Management
  As a user of Task Recorder
  I want to create, view, and manage my tasks
  So that I can keep track of my schedule and recurring events

  Background:
    Given the Task Recorder application is loaded

  Scenario: Creating a new single-day task
    Given I select the date "2026-03-28"
    When I click the "Add Task" button
    And I enter "Finish Project Specification" into the task title input
    And I enter "Complete the final draft of the spec document" into the task description input
    And I select recurrence option "none"
    And I click "Save Task"
    Then the task list should contain a task with title "Finish Project Specification" on date "2026-03-28"

  Scenario: Creating a yearly recurring task
    Given I select the date "2026-04-15"
    When I click the "Add Task" button
    And I enter "Team Anniversary" into the task title input
    And I select recurrence option "yearly"
    And I click "Save Task"
    Then the task list should contain a task with title "Team Anniversary" with yearly recurrence

  Scenario: Creating a monthly recurring task
    Given I select the date "2026-05-10"
    When I click the "Add Task" button
    And I enter "Pay Monthly Hosting Bill" into the task title input
    And I select recurrence option "monthly"
    And I click "Save Task"
    Then the task list should contain a task with title "Pay Monthly Hosting Bill" with monthly recurrence

  Scenario: Viewing task details from the list
    Given a task named "My Birthday" exists on date "2026-01-30"
    When I view details for task "My Birthday"
    Then the task details modal should be visible
    And the task details title should be "My Birthday"
    And the task details description should be "This is my birthday"
