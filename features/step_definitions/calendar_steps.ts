import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from 'vitest'
import { TaskRecorderWorld } from '../support/world.js'

When('I click on the day {string} on the calendar', function (this: TaskRecorderWorld, dateStr: string) {
  const parts = dateStr.split('-')
  const clickedDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]))
  clickedDate.setHours(0, 0, 0, 0)
  if (this.wrapper) {
    this.wrapper.vm.dayClicked(clickedDate, null)
  }
})

Then('the task details modal should be displayed with title {string}', function (this: TaskRecorderWorld, expectedTitle: string) {
  const modalRef = this.wrapper?.vm.taskDetailsModalRef
  expect(modalRef?.isOpen).toBe(true)
  expect(this.wrapper?.vm.selectedTask?.label).toBe(expectedTitle)
})

Then('the multiple tasks modal should be displayed for date {string}', function (this: TaskRecorderWorld, dateStr: string) {
  const modalRef = this.wrapper?.vm.multipleTasksModalRef
  expect(modalRef?.isOpen).toBe(true)
})

Then('the modal should list {string} and {string}', function (this: TaskRecorderWorld, task1: string, task2: string) {
  const tasks = this.wrapper?.vm.tasksForClickedDate || []
  const titles = tasks.map((t: any) => t.label)
  expect(titles).toContain(task1)
  expect(titles).toContain(task2)
})
