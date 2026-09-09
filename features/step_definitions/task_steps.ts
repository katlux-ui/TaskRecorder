import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from 'vitest'
import { TaskRecorderWorld } from '../support/world.js'

Given('the Task Recorder application is loaded', async function (this: TaskRecorderWorld) {
  await this.initApp()
})

Given('I select the date {string}', function (this: TaskRecorderWorld, dateStr: string) {
  const parts = dateStr.split('-')
  const newDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]))
  newDate.setHours(0, 0, 0, 0)
  this.wrapper?.vm.updateSelectedDay(newDate)
})

When('I click the "Add Task" button', function (this: TaskRecorderWorld) {
  const modalRef = this.wrapper?.vm.addTaskModalRef
  if (modalRef) {
    modalRef.openModal()
  }
})

When('I enter {string} into the task title input', function (this: TaskRecorderWorld, title: string) {
  if (this.wrapper) {
    this.wrapper.vm.newTaskLabel = title
  }
})

When('I enter {string} into the task description input', function (this: TaskRecorderWorld, description: string) {
  if (this.wrapper) {
    this.wrapper.vm.newTaskDescription = description
  }
})

When('I select recurrence option {string}', function (this: TaskRecorderWorld, recurrence: string) {
  if (this.wrapper) {
    this.wrapper.vm.recurrenceType = recurrence
  }
})

When('I click "Save Task"', function (this: TaskRecorderWorld) {
  if (this.wrapper) {
    this.wrapper.vm.addTaskAndClose()
  }
})

Then('the task list should contain a task with title {string} on date {string}', function (this: TaskRecorderWorld, title: string, expectedDate: string) {
  const markedDays = this.wrapper?.vm.markedDays || []
  const found = markedDays.find((t: any) => t.label === title && t.date?.startDate === expectedDate)
  expect(found).toBeDefined()
})

Then('the task list should contain a task with title {string} with yearly recurrence', function (this: TaskRecorderWorld, title: string) {
  const markedDays = this.wrapper?.vm.markedDays || []
  const found = markedDays.find((t: any) => t.label === title && t.date?.recurringRules?.[0]?.unit === 'year')
  expect(found).toBeDefined()
})

Then('the task list should contain a task with title {string} with monthly recurrence', function (this: TaskRecorderWorld, title: string) {
  const markedDays = this.wrapper?.vm.markedDays || []
  const found = markedDays.find((t: any) => t.label === title && t.date?.recurringRules?.[0]?.unit === 'month')
  expect(found).toBeDefined()
})

Given('a task named {string} exists on date {string}', function (this: TaskRecorderWorld, title: string, dateStr: string) {
  if (this.wrapper) {
    const existing = (this.wrapper.vm.markedDays || []).filter((t: any) => t.label !== title && t.date?.startDate !== dateStr)
    const updated = [
      {
        date: { startDate: dateStr, endDate: dateStr },
        type: 'info',
        label: title,
        description: title === 'My Birthday' ? 'This is my birthday' : `Task description for ${title}`
      },
      ...existing
    ]
    this.wrapper.vm.markedDays = Object.freeze(updated)
  }
})

Given('a task named {string} exists on date {string} as well', function (this: TaskRecorderWorld, title: string, dateStr: string) {
  if (this.wrapper) {
    const existing = Array.from(this.wrapper.vm.markedDays || [])
    const updated = [
      {
        date: { startDate: dateStr, endDate: dateStr },
        type: 'info',
        label: title,
        description: `Task description for ${title}`
      },
      ...existing
    ]
    this.wrapper.vm.markedDays = Object.freeze(updated)
  }
})

When('I view details for task {string}', function (this: TaskRecorderWorld, title: string) {
  if (this.wrapper) {
    const markedDays = this.wrapper.vm.markedDays || []
    const task = markedDays.find((t: any) => t.label === title)
    if (task) {
      this.wrapper.vm.selectedTask = task
      this.wrapper.vm.taskDetailsModalRef?.openModal()
    }
  }
})

Then('the task details modal should be visible', function (this: TaskRecorderWorld) {
  const modalRef = this.wrapper?.vm.taskDetailsModalRef
  expect(modalRef?.isOpen).toBe(true)
})

Then('the task details title should be {string}', function (this: TaskRecorderWorld, expectedTitle: string) {
  const selected = this.wrapper?.vm.selectedTask
  expect(selected?.label).toBe(expectedTitle)
})

Then('the task details description should be {string}', function (this: TaskRecorderWorld, expectedDescription: string) {
  const selected = this.wrapper?.vm.selectedTask
  expect(selected?.description).toBe(expectedDescription)
})
