import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Index from '../../app/pages/index.vue'

describe('Index Page', () => {
  it('renders the task recorder title', () => {
    // Mount with global stubs for Katlux components used in index.vue
    const wrapper = mount(Index, {
      global: {
        stubs: {
          NuxtLayout: { template: '<div><slot /></div>' },
          KGrid: { template: '<div><slot /></div>' },
          KTabs: true,
          KTabItem: true,
          KPanel: true,
          KCalendar: true,
          KTextbox: true,
          KDatatable: true,
          KModal: true,
          KDatePicker: true,
          KTextarea: true,
          KButton: true
        }
      }
    })
    
    // Check if the title text exists
    expect(wrapper.text()).toContain('Task Recorder')
  })

  it('retrieves tasks for a date using day-task mapping', async () => {
    const wrapper = mount(Index, {
      global: {
        stubs: {
          NuxtLayout: { template: '<div><slot /></div>' },
          KGrid: { template: '<div><slot /></div>' },
          KTabs: true,
          KTabItem: true,
          KPanel: true,
          KCalendar: true,
          KTextbox: true,
          KDatatable: true,
          KModal: true,
          KDatePicker: true,
          KTextarea: true,
          KButton: true
        }
      }
    })

    // Test recurring birthday on 2026-01-30
    const birthdayTasks = wrapper.vm.getTasksForDate(new Date(2026, 0, 30))
    expect(birthdayTasks.some((t: any) => t.label === 'My Birthday')).toBe(true)

    // Add a single-day task and verify day-task mapping retrieval
    wrapper.vm.selectedDay = new Date(2026, 4, 12)
    wrapper.vm.newTaskLabel = 'Doctor Appointment'
    wrapper.vm.newTaskDescription = 'Annual checkup'
    wrapper.vm.recurrenceType = 'none'
    wrapper.vm.addTask()

    const foundTasks = wrapper.vm.getTasksForDate(new Date(2026, 4, 12))
    expect(foundTasks.some((t: any) => t.label === 'Doctor Appointment')).toBe(true)
  })

  it('confirms and removes a task via rowAction and execution', async () => {
    const wrapper = mount(Index, {
      global: {
        stubs: {
          NuxtLayout: { template: '<div><slot /></div>' },
          KGrid: { template: '<div><slot /></div>' },
          KTabs: true,
          KTabItem: true,
          KPanel: true,
          KCalendar: true,
          KTextbox: true,
          KDatatable: true,
          KModal: {
            template: '<div><slot name="header"/><slot name="content"/><slot name="footer"/></div>',
            methods: { openModal() {}, closeModal() {} }
          },
          KDatePicker: true,
          KTextarea: true,
          KButton: true
        }
      }
    })

    // Add a task to remove
    wrapper.vm.selectedDay = new Date(2026, 6, 20)
    wrapper.vm.newTaskLabel = 'Task to Delete'
    wrapper.vm.newTaskDescription = 'Will be deleted'
    wrapper.vm.recurrenceType = 'none'
    wrapper.vm.addTask()

    const task = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Task to Delete')
    expect(task).toBeDefined()

    // Trigger row action delete
    const deleteAction = wrapper.vm.rowActions.find((a: any) => a.label === 'Delete')
    expect(deleteAction).toBeDefined()
    deleteAction.action(task)

    expect(wrapper.vm.tasksPendingDelete).toContainEqual(task)
    expect(wrapper.vm.deleteConfirmationMessage).toContain('Task to Delete')

    // Execute remove
    wrapper.vm.executeRemove()

    const remaining = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Task to Delete')
    expect(remaining).toBeUndefined()
    const tasksForDate = wrapper.vm.getTasksForDate(new Date(2026, 6, 20))
    expect(tasksForDate.some((t: any) => t.label === 'Task to Delete')).toBe(false)
  })

  it('confirms and removes multiple tasks via bulkActions', async () => {
    const wrapper = mount(Index, {
      global: {
        stubs: {
          NuxtLayout: { template: '<div><slot /></div>' },
          KGrid: { template: '<div><slot /></div>' },
          KTabs: true,
          KTabItem: true,
          KPanel: true,
          KCalendar: true,
          KTextbox: true,
          KDatatable: true,
          KModal: {
            template: '<div><slot name="header"/><slot name="content"/><slot name="footer"/></div>',
            methods: { openModal() {}, closeModal() {} }
          },
          KDatePicker: true,
          KTextarea: true,
          KButton: true
        }
      }
    })

    wrapper.vm.selectedDay = new Date(2026, 7, 10)
    wrapper.vm.newTaskLabel = 'Bulk 1'
    wrapper.vm.addTask()
    wrapper.vm.newTaskLabel = 'Bulk 2'
    wrapper.vm.addTask()

    const bulk1 = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Bulk 1')
    const bulk2 = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Bulk 2')
    expect(bulk1).toBeDefined()
    expect(bulk2).toBeDefined()

    const bulkDeleteAction = wrapper.vm.bulkActions.find((a: any) => a.label === 'Delete Selected')
    expect(bulkDeleteAction).toBeDefined()
    bulkDeleteAction.action([bulk1, bulk2])

    expect(wrapper.vm.tasksPendingDelete.length).toBe(2)
    expect(wrapper.vm.deleteConfirmationMessage).toContain('2 selected tasks')

    wrapper.vm.executeRemove()

    expect((wrapper.vm.markedDays || []).find((t: any) => t.label === 'Bulk 1')).toBeUndefined()
    expect((wrapper.vm.markedDays || []).find((t: any) => t.label === 'Bulk 2')).toBeUndefined()
  })

  it('removes a task from task details modal', async () => {
    const wrapper = mount(Index, {
      global: {
        stubs: {
          NuxtLayout: { template: '<div><slot /></div>' },
          KGrid: { template: '<div><slot /></div>' },
          KTabs: true,
          KTabItem: true,
          KPanel: true,
          KCalendar: true,
          KTextbox: true,
          KDatatable: true,
          KModal: {
            template: '<div><slot name="header"/><slot name="content"/><slot name="footer"/></div>',
            methods: { openModal() {}, closeModal() {} }
          },
          KDatePicker: true,
          KTextarea: true,
          KButton: true
        }
      }
    })

    wrapper.vm.selectedDay = new Date(2026, 8, 5)
    wrapper.vm.newTaskLabel = 'Details Remove Task'
    wrapper.vm.addTask()

    const task = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Details Remove Task')
    wrapper.vm.selectedTask = task

    wrapper.vm.confirmRemoveFromDetails()
    expect(wrapper.vm.tasksPendingDelete).toContainEqual(task)

    wrapper.vm.executeRemove()
    expect((wrapper.vm.markedDays || []).find((t: any) => t.label === 'Details Remove Task')).toBeUndefined()
  })

  it('deactivates search filter when modal is open and reactivates it when closed', async () => {
    const wrapper = mount(Index, {
      global: {
        stubs: {
          NuxtLayout: { template: '<div><slot /></div>' },
          KGrid: { template: '<div><slot /></div>' },
          KTabs: true,
          KTabItem: true,
          KPanel: true,
          KCalendar: true,
          KTextbox: true,
          KDatatable: true,
          KModal: {
            template: '<div><slot name="header"/><slot name="content"/><slot name="footer"/></div>',
            methods: { openModal() {}, closeModal() {} }
          },
          KDatePicker: true,
          KTextarea: true,
          KButton: true
        }
      }
    })

    // Set a search query while modal is closed
    wrapper.vm.searchQuery = 'Project'
    await wrapper.vm.$nextTick()

    // Filter should have active search filter
    let filter = wrapper.vm.taskProvider.filter
    expect(filter).toBeDefined()
    expect(filter.active).toBe(true)

    // Open modal by selecting a date
    wrapper.vm.currentDateFilter = '2026-06-15'
    wrapper.vm.updateProviderFilter()

    filter = wrapper.vm.taskProvider.filter
    expect(filter).toBeDefined()
    // In composite filter, search filter is deactivated (active: false), date filter is active (active: true)
    const searchPart = filter.field.find((f: any) => f.field && Array.isArray(f.field))
    const datePart = filter.field.find((f: any) => f.field?.startDate)
    expect(searchPart.active).toBe(false)
    expect(datePart.active).toBe(true)

    // Close modal
    wrapper.vm.closeMultipleTasksModal()
    await wrapper.vm.$nextTick()

    // Date filter removed, search filter reactivated
    filter = wrapper.vm.taskProvider.filter
    expect(filter).toBeDefined()
    expect(filter.active).toBe(true)
    expect(wrapper.vm.currentDateFilter).toBeNull()
  })
})
