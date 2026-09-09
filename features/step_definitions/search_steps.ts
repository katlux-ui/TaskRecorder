import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from 'vitest'
import { TaskRecorderWorld } from '../support/world.js'

Given('the Task Recorder application is loaded with sample tasks', async function (this: TaskRecorderWorld) {
  await this.initApp()
})

When('I type {string} into the search query input', function (this: TaskRecorderWorld, query: string) {
  if (this.wrapper) {
    this.wrapper.vm.searchQuery = query
  }
})

Then('the task table should show {int} matching row', function (this: TaskRecorderWorld, expectedCount: number) {
  const provider = this.wrapper?.vm.taskProvider
  const items = provider?.filteredData?.value ?? provider?.filteredData ?? []
  expect(items.length).toBe(expectedCount)
})

Then('the task table should show {int} matching rows', function (this: TaskRecorderWorld, expectedCount: number) {
  const provider = this.wrapper?.vm.taskProvider
  const items = provider?.filteredData?.value ?? provider?.filteredData ?? []
  expect(items.length).toBe(expectedCount)
})

Then('the displayed tasks should contain {string}', function (this: TaskRecorderWorld, title: string) {
  const provider = this.wrapper?.vm.taskProvider
  const items = provider?.filteredData?.value ?? provider?.filteredData ?? []
  const found = items.some((item: any) => item.label === title)
  expect(found).toBe(true)
})

Given('I have searched for {string}', function (this: TaskRecorderWorld, query: string) {
  if (this.wrapper) {
    this.wrapper.vm.searchQuery = query
  }
})

When('I clear the search query input', function (this: TaskRecorderWorld) {
  if (this.wrapper) {
    this.wrapper.vm.searchQuery = ''
  }
})

Then('the task table should show all tasks', function (this: TaskRecorderWorld) {
  const provider = this.wrapper?.vm.taskProvider
  const items = provider?.filteredData?.value ?? provider?.filteredData ?? []
  const totalMarked = this.wrapper?.vm.markedDays?.length || 0
  expect(items.length).toBe(totalMarked)
})
