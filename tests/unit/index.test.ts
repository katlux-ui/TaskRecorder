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

  it('has Edit action in rowActions only and preserves View action', () => {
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

    const viewAction = wrapper.vm.rowActions.find((a: any) => a.label === 'View')
    const editAction = wrapper.vm.rowActions.find((a: any) => a.label === 'Edit')
    const deleteAction = wrapper.vm.rowActions.find((a: any) => a.label === 'Delete')

    expect(viewAction).toBeDefined()
    expect(viewAction.icon).toBe('eye')
    expect(editAction).toBeDefined()
    expect(editAction.icon).toBe('edit')
    expect(deleteAction).toBeDefined()

    // Ensure bulkActions does NOT contain Edit
    const bulkEditAction = wrapper.vm.bulkActions.find((a: any) => a.label === 'Edit')
    expect(bulkEditAction).toBeUndefined()
  })

  it('opens upsert modal in edit mode and updates existing task', async () => {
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

    // Create a task first
    wrapper.vm.selectedDay = new Date(2026, 9, 10)
    wrapper.vm.newTaskLabel = 'Original Task Name'
    wrapper.vm.newTaskDescription = 'Original Description'
    wrapper.vm.recurrenceType = 'none'
    wrapper.vm.saveTask()

    const task = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Original Task Name')
    expect(task).toBeDefined()
    const originalId = task.id

    // Trigger Edit rowAction
    const editAction = wrapper.vm.rowActions.find((a: any) => a.label === 'Edit')
    expect(editAction).toBeDefined()
    editAction.action(task)

    // Check modal editing state
    expect(wrapper.vm.isEditing).toBe(true)
    expect(wrapper.vm.editingTask).toBe(task)
    expect(wrapper.vm.newTaskLabel).toBe('Original Task Name')
    expect(wrapper.vm.newTaskDescription).toBe('Original Description')

    // Modify task details
    wrapper.vm.newTaskLabel = 'Updated Task Name'
    wrapper.vm.newTaskDescription = 'Updated Description'
    wrapper.vm.selectedDay = new Date(2026, 9, 15)

    // Save and close
    wrapper.vm.saveTaskAndClose()

    expect(wrapper.vm.isEditing).toBe(false)
    expect(wrapper.vm.editingTask).toBeNull()

    // Find the updated task in markedDays
    const updated = (wrapper.vm.markedDays || []).find((t: any) => t.id === originalId)
    expect(updated).toBeDefined()
    expect(updated.label).toBe('Updated Task Name')
    expect(updated.description).toBe('Updated Description')
    expect(updated.startDate).toBe('2026-10-15')

    // Ensure dayTaskMapping was updated: old date removed, new date has the updated task
    const oldDayTasks = wrapper.vm.getTasksForDate(new Date(2026, 9, 10))
    expect(oldDayTasks.some((t: any) => t.id === originalId)).toBe(false)

    const newDayTasks = wrapper.vm.getTasksForDate(new Date(2026, 9, 15))
    expect(newDayTasks.some((t: any) => t.id === originalId)).toBe(true)
  })

  it('resets editing state when openAddTaskModal or closeAddTaskModal is called', () => {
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

    const sampleTask = { id: 999, label: 'Sample', description: 'Desc', startDate: '2026-03-28' }
    wrapper.vm.openEditTaskModal(sampleTask)
    expect(wrapper.vm.isEditing).toBe(true)
    expect(wrapper.vm.editingTask).toStrictEqual(sampleTask)

    // Calling openAddTaskModal resets to add mode
    wrapper.vm.openAddTaskModal()
    expect(wrapper.vm.isEditing).toBe(false)
    expect(wrapper.vm.editingTask).toBeNull()
    expect(wrapper.vm.newTaskLabel).toBe('')

    // Set edit again, then closeAddTaskModal
    wrapper.vm.openEditTaskModal(sampleTask)
    expect(wrapper.vm.isEditing).toBe(true)
    wrapper.vm.closeAddTaskModal()
    expect(wrapper.vm.isEditing).toBe(false)
    expect(wrapper.vm.editingTask).toBeNull()
  })

  it('provides definedDays to both main calendar and upsert modal datepicker', () => {
    const wrapper = mount(Index, {
      global: {
        stubs: {
          NuxtLayout: { template: '<div><slot /></div>' },
          KGrid: { template: '<div><slot /></div>' },
          KTabs: { template: '<div><slot /></div>' },
          KTabItem: { template: '<div><slot /></div>' },
          KPanel: { template: '<div><slot /></div>' },
          KCalendar: { name: 'KCalendar', props: ['definedDays', 'markedDays'], template: '<div class="k-calendar" />' },
          KTextbox: true,
          KDatatable: true,
          KModal: {
            template: '<div><slot name="header"/><slot name="content"/><slot name="footer"/></div>',
            methods: { openModal() {}, closeModal() {} }
          },
          KDatePicker: { name: 'KDatePicker', props: ['definedDays', 'calendarDefinedDays', 'markedDays', 'calendarMarkedDays'], template: '<div class="k-date-picker" />' },
          KTextarea: true,
          KButton: true
        }
      }
    })

    expect(wrapper.vm.definedDays).toBeDefined()
    expect(wrapper.vm.definedDays.length).toBeGreaterThan(0)

    const calendar = wrapper.findComponent({ name: 'KCalendar' })
    expect(calendar.props('definedDays')).toEqual(wrapper.vm.definedDays)

    const datePicker = wrapper.findComponent({ name: 'KDatePicker' })
    expect(datePicker.props('definedDays') || datePicker.props('calendarDefinedDays')).toEqual(wrapper.vm.definedDays)
  })

  it('persists store state across component unmount and remount (preset switch)', async () => {
    const stubs = {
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

    // First mount: user adds a task and changes date
    const wrapper1 = mount(Index, { global: { stubs } })
    wrapper1.vm.selectedDay = new Date(2026, 9, 25)
    wrapper1.vm.newTaskLabel = 'Preset Switch Persisted Task'
    wrapper1.vm.newTaskDescription = 'This task should survive preset switching'
    wrapper1.vm.recurrenceType = 'none'
    wrapper1.vm.saveTask()

    const createdTask = wrapper1.vm.markedDays.find((t: any) => t.label === 'Preset Switch Persisted Task')
    expect(createdTask).toBeDefined()

    // Simulate component unmount (e.g. preset switch or layout swap)
    wrapper1.unmount()

    // Second mount (new component instance mounted by Vue 3)
    const wrapper2 = mount(Index, { global: { stubs } })

    // Verify task, selected date, and store state are completely preserved
    const persistedTask = wrapper2.vm.markedDays.find((t: any) => t.label === 'Preset Switch Persisted Task')
    expect(persistedTask).toBeDefined()
    expect(persistedTask.description).toBe('This task should survive preset switching')

    const tasksForDate = wrapper2.vm.getTasksForDate(new Date(2026, 9, 25))
    expect(tasksForDate.some((t: any) => t.label === 'Preset Switch Persisted Task')).toBe(true)
  })

  it('persists activeTab, modal visibility, and table selection states across preset switch', async () => {
    const stubs = {
      NuxtLayout: { template: '<div><slot /></div>' },
      KGrid: { template: '<div><slot /></div>' },
      KTabs: { props: ['modelValue'], template: '<div><slot /></div>' },
      KTabItem: true,
      KPanel: true,
      KCalendar: { props: ['modelValue', 'day'], template: '<div><slot /></div>' },
      KTextbox: true,
      KDatatable: { props: ['selectedRows', 'selectAll', 'currentPage', 'pageSize'], template: '<div><slot /></div>' },
      KModal: {
        props: ['modelValue'],
        template: '<div><slot name="header"/><slot name="content"/><slot name="footer"/></div>',
        methods: { openModal() {}, closeModal() {} }
      },
      KDatePicker: true,
      KTextarea: true,
      KButton: true
    }

    const wrapper1 = mount(Index, { global: { stubs } })

    // User switches to Events tab
    wrapper1.vm.activeTab = 'events'
    expect(wrapper1.vm.activeTab).toBe('events')

    // User opens Add Task modal
    wrapper1.vm.openAddTaskModal()
    expect(wrapper1.vm.isAddTaskModalOpen).toBe(true)

    // User selects table rows and page
    const sampleRows = [{ id: 1, label: 'Task 1' }, { id: 2, label: 'Task 2' }]
    wrapper1.vm.tableSelectedRows = sampleRows
    wrapper1.vm.tableSelectAll = true
    wrapper1.vm.tableCurrentPage = 3
    wrapper1.vm.tablePageSize = 25

    // Unmount wrapper1 (simulating preset swap)
    wrapper1.unmount()

    // Mount wrapper2 (simulating new preset component tree mounted)
    const wrapper2 = mount(Index, { global: { stubs } })

    // Verify all two-way bound component states persisted in memory
    expect(wrapper2.vm.activeTab).toBe('events')
    expect(wrapper2.vm.isAddTaskModalOpen).toBe(true)
    expect(wrapper2.vm.tableSelectedRows).toEqual(sampleRows)
    expect(wrapper2.vm.tableSelectAll).toBe(true)
    expect(wrapper2.vm.tableCurrentPage).toBe(3)
    expect(wrapper2.vm.tablePageSize).toBe(25)

    // Clean up modal
    wrapper2.vm.closeAddTaskModal()
    expect(wrapper2.vm.isAddTaskModalOpen).toBe(false)
  })
})

