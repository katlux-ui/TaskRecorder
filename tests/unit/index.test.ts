import { describe, it, expect } from 'vitest'
import { mount, config } from '@vue/test-utils'
import { ref } from 'vue'
import Index from '../../app/pages/index.vue'

config.global.stubs = {
  ...config.global.stubs,
  KGantt: true,
  KSlider: true,
  KContextMenu: true
}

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

  it('confirms and removes records efficiently using selectAll flag and unselected rows', async () => {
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

    const targetDate = new Date(2026, 4, 20)
    const targetDateStr = wrapper.vm.formatDate(targetDate)
    wrapper.vm.markedDays = (wrapper.vm.markedDays || []).filter((t: any) => (t.startDate || t.date?.startDate) !== targetDateStr)
    await wrapper.vm.$nextTick()

    wrapper.vm.selectedDay = targetDate
    wrapper.vm.newTaskLabel = 'Keep Me Excluded'
    await wrapper.vm.addTask()
    wrapper.vm.newTaskLabel = 'Delete Me 1'
    await wrapper.vm.addTask()
    wrapper.vm.newTaskLabel = 'Delete Me 2'
    await wrapper.vm.addTask()

    const keepTask = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Keep Me Excluded')
    const delete1 = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Delete Me 1')
    const delete2 = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Delete Me 2')
    expect(keepTask).toBeDefined()
    expect(delete1).toBeDefined()
    expect(delete2).toBeDefined()

    // Simulate opening the modal for targetDate
    wrapper.vm.dayClicked(targetDate)
    expect(wrapper.vm.currentDateFilter).toBe(wrapper.vm.formatDate(targetDate))

    const bulkDeleteAction = wrapper.vm.bulkActions.find((a: any) => a.label === 'Delete Selected')
    expect(bulkDeleteAction).toBeDefined()

    // Trigger bulk action with selectAll = true and keepTask in unselectedRows
    bulkDeleteAction.action({ unselectedRows: [keepTask] }, true)

    // Should indicate 2 items to delete without populating huge array in tasksPendingDelete
    expect(wrapper.vm.tasksPendingDelete.length).toBe(0)
    expect(wrapper.vm.isBulkDeleteSelectAll).toBe(true)
    expect(wrapper.vm.deleteConfirmationMessage).toContain('2 selected tasks')

    // Execute remove
    wrapper.vm.executeRemove()

    // Verify delete1 and delete2 were removed, while keepTask remained
    const remainingLabels = (wrapper.vm.markedDays || []).map((t: any) => t.label)
    expect(remainingLabels).toContain('Keep Me Excluded')
    expect(remainingLabels).not.toContain('Delete Me 1')
    expect(remainingLabels).not.toContain('Delete Me 2')

    // Modal state reset
    expect(wrapper.vm.isBulkDeleteSelectAll).toBe(false)
    wrapper.vm.closeMultipleTasksModal()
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

  it('supports search and virtual scrolling on the calendar modal datatable', async () => {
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
          KDatatable: {
            props: ['virtualScroll', 'itemHeight', 'dataProvider', 'selectAllScope'],
            template: '<div class="stub-datatable" :data-virtual="virtualScroll" :data-height="itemHeight" :data-scope="selectAllScope"></div>'
          },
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

    const targetDate = new Date(2026, 8, 15)
    wrapper.vm.selectedDay = targetDate
    wrapper.vm.newTaskLabel = 'Meeting Alpha'
    wrapper.vm.newTaskDescription = 'Discussion Alpha'
    wrapper.vm.recurrenceType = 'none'
    await wrapper.vm.addTask()

    wrapper.vm.newTaskLabel = 'Meeting Beta'
    wrapper.vm.newTaskDescription = 'Discussion Beta'
    wrapper.vm.recurrenceType = 'none'
    await wrapper.vm.addTask()

    wrapper.vm.dayClicked(targetDate)
    expect(wrapper.vm.isMultipleTasksModalOpen).toBe(true)

    const datatables = wrapper.findAll('.stub-datatable')
    expect(datatables.length).toBeGreaterThan(0)
    for (const dt of datatables) {
      expect(dt.attributes('data-virtual')).toBeDefined()
      expect(dt.attributes('data-scope')).toBe('dataset')
    }

    // Verify modal search filters records
    wrapper.vm.modalSearchQuery = 'Alpha'
    await wrapper.vm.$nextTick()

    const filter = wrapper.vm.taskProvider.filter
    expect(filter).toBeDefined()
    const modalSearchPart = filter.field?.find((f: any) => f.field?.label === 'Alpha' || (Array.isArray(f.field) && f.field.some((sf: any) => sf.field?.label === 'Alpha')))
    expect(modalSearchPart).toBeDefined()
    expect(modalSearchPart.active).toBe(true)

    // Closing modal resets modalSearchQuery
    wrapper.vm.closeMultipleTasksModal()
    expect(wrapper.vm.modalSearchQuery).toBe('')
    expect(wrapper.vm.isMultipleTasksModalOpen).toBe(false)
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
      KDatatable: { props: ['selectedRows', 'selectAll', 'unselectedRows', 'selectAllScope', 'currentPage', 'pageSize'], template: '<div><slot /></div>' },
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
    const sampleUnselected = [{ id: 3, label: 'Task 3' }]
    wrapper1.vm.tableSelectedRows = sampleRows
    wrapper1.vm.tableSelectAll = true
    wrapper1.vm.tableUnselectedRows = sampleUnselected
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
    expect(wrapper2.vm.tableUnselectedRows).toEqual(sampleUnselected)
    expect(wrapper2.vm.tableCurrentPage).toBe(3)
    expect(wrapper2.vm.tablePageSize).toBe(25)

    // Clean up modal
    wrapper2.vm.closeAddTaskModal()
    expect(wrapper2.vm.isAddTaskModalOpen).toBe(false)
  })

  it('generates encrypted events and decrypts them via Katlux encryption provider', async () => {
    const stubs = {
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

    const wrapper = mount(Index, { global: { stubs } })
    await wrapper.vm.generateRecords(20, {
      dataencrypted: true,
      algorithm: 'AES-GCM',
      key: 'test-encryption-key-unit-test-2026'
    })

    expect(wrapper.vm.isDataEncrypted).toBe(true)
    expect(wrapper.vm.encryptionConfig.algorithm).toBe('AES-GCM')
    expect(wrapper.vm.markedDays.length).toBe(21) // 1 birthday + 20 generated

    const encryptedTask = wrapper.vm.markedDays.find((t: any) => t.isEncrypted)
    expect(encryptedTask).toBeDefined()
    expect(encryptedTask.encryptedPayload).toBeDefined()
    expect(encryptedTask.encryptedPayload.__encrypted).toBe(true)
    expect(encryptedTask.encryptedPayload.alg).toBe('AES-GCM')
    // Off-screen row in markedDays holds encrypted envelope without plaintext
    expect(encryptedTask.description.__encrypted).toBe(true)

    // Test decryptTask helper
    const decrypted = await wrapper.vm.decryptTask(encryptedTask)
    expect(typeof decrypted).toBe('string')
    expect(decrypted.length).toBeGreaterThan(0)

    // Test that the data provider automatically decrypts page data on the fly
    await wrapper.vm.taskProvider.loadPageData()
    expect(wrapper.vm.taskProvider.pageData.length).toBeGreaterThan(0)
    const pageItem = wrapper.vm.taskProvider.pageData.find((t: any) => t.id === encryptedTask.id)
    if (pageItem) {
      expect(pageItem.description).toBe(decrypted)
    }

    // When encryption is cleared, dataprovider exposes raw ciphertext on the fly
    wrapper.vm.taskProvider.clearEncryption()
    await wrapper.vm.taskProvider.loadPageData()
    const rawPageItem = wrapper.vm.taskProvider.pageData.find((t: any) => t.id === encryptedTask.id)
    if (rawPageItem) {
      expect(rawPageItem.description).toBe(encryptedTask.encryptedPayload.ciphertext)
    }

    // When encryption is set again, dataprovider exposes decrypted plaintext on the fly
    wrapper.vm.taskProvider.setEncryption({
      enabled: true,
      algorithm: 'AES-GCM',
      key: 'test-encryption-key-unit-test-2026',
      fields: ['description']
    })
    await wrapper.vm.taskProvider.loadPageData()
    const rePageItem = wrapper.vm.taskProvider.pageData.find((t: any) => t.id === encryptedTask.id)
    if (rePageItem) {
      expect(rePageItem.description).toBe(decrypted)
    }
  })

  it('provides rawEncryptedProvider without decryption parameters to validate raw ciphertext data', async () => {
    const stubs = {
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

    const wrapper = mount(Index, { global: { stubs } })
    await wrapper.vm.generateRecords(25, {
      dataencrypted: true,
      algorithm: 'AES-GCM',
      key: 'test-raw-validation-key-2026'
    })

    expect(wrapper.vm.isDataEncrypted).toBe(true)

    // rawEncryptedProvider should have items without decryption parameters
    const rawData = wrapper.vm.rawEncryptedProvider.allData
    expect(rawData).toBeDefined()
    expect(rawData.length).toBe(26) // 1 birthday + 25 generated
    expect((wrapper.vm.rawEncryptedProvider as any).encryption).toBeUndefined()

    // Find an encrypted task in rawEncryptedProvider
    const rawTask = rawData.find((t: any) => t.isEncrypted)
    expect(rawTask).toBeDefined()
    expect(rawTask.encryptedPayload).toBeDefined()
    expect(rawTask.encryptedPayload.ciphertext).toBeDefined()

    // Raw encrypted data provider shows the raw ciphertext as description
    expect(rawTask.description).toBe(rawTask.encryptedPayload.ciphertext)
    expect(rawTask.ciphertext).toBe(rawTask.encryptedPayload.ciphertext)
    expect(rawTask.resource).toBeDefined()
    expect(rawTask.personName).toBeDefined()

    // Side-by-side verification: taskProvider has encryption enabled and exposes decrypted text
    expect(wrapper.vm.taskProvider.encryption?.enabled).toBe(true)
    const decryptedTask = wrapper.vm.markedDays.find((t: any) => t.id === rawTask.id)
    const decryptedText = await wrapper.vm.decryptTask(decryptedTask)
    expect(typeof decryptedText).toBe('string')
    expect(decryptedText.length).toBeGreaterThan(0)
    await wrapper.vm.taskProvider.loadPageData()
    const pageItem = wrapper.vm.taskProvider.pageData.find((t: any) => t.id === rawTask.id)
    if (pageItem) {
      expect(pageItem.description).toBe(decryptedText)
    }

    // Search query on raw provider
    wrapper.vm.rawSearchQuery = 'Confidential'
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.rawEncryptedProvider.filter).toBeDefined()
    expect(wrapper.vm.rawEncryptedProvider.filter.active).toBe(true)

    wrapper.vm.rawSearchQuery = ''
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.rawEncryptedProvider.filter).toBeNull()

    // When regenerating unencrypted data, raw provider is cleared and activeTab resets if on encrypted tab
    wrapper.vm.activeTab = 'encrypted'
    await wrapper.vm.generateRecords(10, { dataencrypted: false })
    expect(wrapper.vm.isDataEncrypted).toBe(false)
    expect(wrapper.vm.rawEncryptedProvider.allData.length).toBe(0)
    expect(wrapper.vm.activeTab).toBe('events')
  })

  it('encrypts the birthday task and manually added tasks when encryption is enabled', async () => {
    const stubs = {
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

    const wrapper = mount(Index, { global: { stubs } })
    await wrapper.vm.generateRecords(5, {
      dataencrypted: true,
      algorithm: 'AES-GCM',
      key: 'birthday-manual-test-key-2026'
    })

    expect(wrapper.vm.isDataEncrypted).toBe(true)

    // 1. Verify Birthday task is encrypted
    const birthdayTask = wrapper.vm.markedDays.find((t: any) => t.id === 0 || t.label === 'My Birthday')
    expect(birthdayTask).toBeDefined()
    expect(birthdayTask.isEncrypted).toBe(true)
    expect(birthdayTask.encryptedPayload).toBeDefined()
    expect(birthdayTask.encryptedPayload.__encrypted).toBe(true)
    expect(await wrapper.vm.decryptTask(birthdayTask)).toBe('This is my birthday')

    // Birthday task in rawEncryptedProvider displays raw ciphertext
    const rawBirthday = wrapper.vm.rawEncryptedProvider.allData.find((t: any) => t.id === 0 || t.label === 'My Birthday')
    expect(rawBirthday).toBeDefined()
    expect(rawBirthday.description).toBe(birthdayTask.encryptedPayload.ciphertext)
    expect(rawBirthday.resource).toBe('developers')
    expect(rawBirthday.personName).toBe('Sarah Chen')

    // 2. Verify manually added task is encrypted
    wrapper.vm.selectedDay = new Date(2026, 9, 15)
    wrapper.vm.newTaskLabel = 'Top Secret Meeting'
    wrapper.vm.newTaskDescription = 'Discussion of classified project alpha'
    wrapper.vm.recurrenceType = 'none'
    await wrapper.vm.addTask()

    const manualTask = wrapper.vm.markedDays.find((t: any) => t.label === 'Top Secret Meeting')
    expect(manualTask).toBeDefined()
    expect(manualTask.isEncrypted).toBe(true)
    expect(manualTask.encryptedPayload).toBeDefined()
    expect(manualTask.encryptedPayload.__encrypted).toBe(true)
    expect(await wrapper.vm.decryptTask(manualTask)).toBe('Discussion of classified project alpha')

    // Manually added task in rawEncryptedProvider displays raw ciphertext
    const rawManualTask = wrapper.vm.rawEncryptedProvider.allData.find((t: any) => t.label === 'Top Secret Meeting')
    expect(rawManualTask).toBeDefined()
    expect(rawManualTask.description).toBe(manualTask.encryptedPayload.ciphertext)

    // Verify task is retrieved via getTasksForDate
    const dateTasks = wrapper.vm.getTasksForDate(new Date(2026, 9, 15))
    expect(dateTasks.some((t: any) => t.label === 'Top Secret Meeting')).toBe(true)
  })

  it('generates records with NODE-CRYPTO encryption and validates ciphertext and decryption', async () => {
    const stubs = {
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

    const wrapper = mount(Index, { global: { stubs } })
    await wrapper.vm.generateRecords(10, {
      dataencrypted: true,
      algorithm: 'NODE-CRYPTO',
      key: 'katlux-default-test-key-2026'
    })

    expect(wrapper.vm.isDataEncrypted).toBe(true)
    expect(wrapper.vm.encryptionConfig.algorithm).toBe('NODE-CRYPTO')
    expect(wrapper.vm.markedDays.length).toBe(11) // 1 birthday + 10 generated

    const encryptedTask = wrapper.vm.markedDays.find((t: any) => t.isEncrypted)
    expect(encryptedTask).toBeDefined()
    expect(encryptedTask.encryptedPayload).toBeDefined()
    expect(encryptedTask.encryptedPayload.__encrypted).toBe(true)
    expect(encryptedTask.encryptedPayload.alg).toBe('AES-GCM')
    const decryptedNodeCrypto = await wrapper.vm.decryptTask(encryptedTask)
    expect(typeof decryptedNodeCrypto).toBe('string')
    expect(decryptedNodeCrypto.length).toBeGreaterThan(0)

    await wrapper.vm.taskProvider.loadPageData()
    expect(wrapper.vm.taskProvider.pageData.length).toBeGreaterThan(0)
    const pageItemNode = wrapper.vm.taskProvider.pageData.find((t: any) => t.id === encryptedTask.id)
    if (pageItemNode) {
      expect(pageItemNode.description).toBe(decryptedNodeCrypto)
    }

    const rawTask = wrapper.vm.rawEncryptedProvider.allData.find((t: any) => t.isEncrypted)
    expect(rawTask).toBeDefined()
    expect(rawTask.description).toBe(rawTask.encryptedPayload.ciphertext)
  })

  it('generates large encrypted records via setDataChunked without UI freezing or re-encryption overhead', async () => {
    const stubs = {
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

    const wrapper = mount(Index, { global: { stubs } })
    wrapper.vm.searchQuery = ''
    await wrapper.vm.generateRecords(500, {
      dataencrypted: true,
      algorithm: 'AES-GCM',
      key: 'test-chunked-encryption-key-2026'
    })

    const { isGenerating, generationProgress } = await import('../../app/composables/useTaskStore')
    expect(wrapper.vm.taskProvider.allData.length).toBe(501)
    expect(wrapper.vm.taskProvider.rowCount).toBe(501)
    expect(wrapper.vm.taskProvider.encryption?.enabled).toBe(true)
    expect(wrapper.vm.rawEncryptedProvider.rowCount).toBe(501)
    expect(isGenerating.value).toBe(false)
    expect(generationProgress.value).toBe(100)
  })

  it('creates tasks with endDate and validates duration is between 1 to 30 days', async () => {
    const stubs = {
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
      KButton: true,
      KSlider: true,
      KGantt: true
    }
    const wrapper = mount(Index, { global: { stubs } })

    // Verify initial random events have endDate and duration within 1-30 days
    const events = wrapper.vm.markedDays || []
    expect(events.length).toBeGreaterThan(0)
    for (const ev of events.slice(0, 20)) {
      if (ev.startDate && ev.startDate !== 'Recurring (year)' && ev.startDate !== 'Recurring (month)') {
        expect(ev.endDate).toBeDefined()
        const duration = wrapper.vm.getDurationInDays(ev.startDate, ev.endDate)
        expect(duration).toBeGreaterThanOrEqual(1)
        expect(duration).toBeLessThanOrEqual(30)
      }
    }

    // Create a new task with explicit duration
    wrapper.vm.selectedDay = new Date(2026, 2, 10)
    wrapper.vm.newTaskLabel = '15 Day Migration Task'
    wrapper.vm.newTaskDuration = 15
    wrapper.vm.newTaskResource = 'devops'
    await wrapper.vm.addTask()

    const task = (wrapper.vm.markedDays || []).find((t: any) => t.label === '15 Day Migration Task')
    expect(task).toBeDefined()
    expect(task.startDate).toBe('2026-03-10')
    expect(task.endDate).toBe('2026-03-25')
    expect(task.duration).toBe(15)
    expect(task.resource).toBe('devops')

    // Test duration clamping if user attempts to exceed 30 days
    wrapper.vm.selectedDay = new Date(2026, 2, 1)
    wrapper.vm.newTaskLabel = 'Clamped 45 Day Task'
    wrapper.vm.newTaskDuration = 45
    wrapper.vm.newTaskEndDate = '2026-04-15'
    await wrapper.vm.addTask()

    const clampedTask = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Clamped 45 Day Task')
    expect(clampedTask).toBeDefined()
    expect(clampedTask.duration).toBe(30)
    expect(clampedTask.endDate).toBe('2026-03-31')
  })

  it('assigns tasks to teams (devops, developers, qa, db admins) as resources', async () => {
    const stubs = {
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
      KButton: true,
      KSlider: true,
      KGantt: true
    }
    const wrapper = mount(Index, { global: { stubs } })

    const teamIds = ['devops', 'developers', 'qa', 'db admins']
    expect(wrapper.vm.availableTeams.map((t: any) => t.id)).toEqual(teamIds)

    for (const team of teamIds) {
      wrapper.vm.selectedDay = new Date(2026, 3, 1)
      wrapper.vm.newTaskLabel = `Task for ${team}`
      wrapper.vm.newTaskResource = team
      wrapper.vm.newTaskDuration = 5
      await wrapper.vm.addTask()

      const created = (wrapper.vm.markedDays || []).find((t: any) => t.label === `Task for ${team}`)
      expect(created).toBeDefined()
      expect(created.resource).toBe(team)
    }
  })

  it('configures Gantt chart data provider with resources and tasks', async () => {
    const stubs = {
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
      KButton: true,
      KSlider: true,
      KGantt: true
    }
    const wrapper = mount(Index, { global: { stubs } })

    expect(wrapper.vm.ganttResourceProvider).toBeDefined()
    const allRows = wrapper.vm.ganttResourceProvider.allData
    
    // Check root team rows (4 teams with parentId: null)
    const teamRows = allRows.filter((r: any) => r.type === 'team')
    expect(teamRows.length).toBe(4)
    expect(teamRows.map((r: any) => r.id)).toEqual(['devops', 'developers', 'qa', 'db admins'])
    expect(teamRows.every((r: any) => r.parentId === null)).toBe(true)

    // Check child person rows (persons nested under teams with parentId matching team.id)
    const personRows = allRows.filter((r: any) => r.type === 'person')
    expect(personRows.length).toBeGreaterThanOrEqual(8)
    expect(personRows.every((r: any) => r.parentId !== null)).toBe(true)

    for (const row of personRows) {
      expect(Array.isArray(row.tasks)).toBe(true)
    }

    expect(wrapper.vm.ganttColumns).toEqual([
      { field: 'name', header: 'Resource / Team', width: '220px' }
    ])
    expect(wrapper.vm.ganttTaskMapping).toEqual({
      tasksField: 'tasks',
      startDate: 'startDate',
      endDate: 'endDate',
      title: 'label',
      color: 'color',
      taskTypeField: 'type'
    })
    expect(wrapper.vm.ganttSnapTo).toBe('hour')
  })

  it('updates task dates and resource from Gantt chart interactions via handleGanttTaskUpdate', async () => {
    const stubs = {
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
      KButton: true,
      KSlider: true,
      KGantt: true
    }
    const wrapper = mount(Index, { global: { stubs } })

    wrapper.vm.selectedDay = new Date(2026, 2, 1)
    wrapper.vm.newTaskLabel = 'Gantt Interactive Task'
    wrapper.vm.newTaskResource = 'developers'
    wrapper.vm.newTaskDuration = 4
    await wrapper.vm.addTask()

    const task = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Gantt Interactive Task')
    expect(task).toBeDefined()

    const devPerson = wrapper.vm.ganttResourceProvider.allData.find((r: any) => r.parentId === 'developers')
    const qaPerson = wrapper.vm.ganttResourceProvider.allData.find((r: any) => r.parentId === 'qa')

    // Ensure qaPerson is free during March 5-15 window for this test
    wrapper.vm.markedDays = (wrapper.vm.markedDays || []).filter((t: any) => t.personId !== qaPerson.id || t.startDate > '2026-03-15' || t.endDate < '2026-03-05')

    wrapper.vm.handleGanttTaskUpdate({
      task: {
        ...task,
        startDate: '2026-03-05',
        endDate: '2026-03-15'
      },
      sourceRow: devPerson,
      targetRow: qaPerson
    })

    const updatedTask = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Gantt Interactive Task')
    expect(updatedTask).toBeDefined()
    expect(updatedTask.startDate).toBe('2026-03-05')
    expect(updatedTask.endDate).toBe('2026-03-15')
    expect(updatedTask.duration).toBe(10)
    expect(updatedTask.resource).toBe('qa')
    expect(updatedTask.personId).toBe(qaPerson.id)
    expect(updatedTask.personName).toBe(qaPerson.name)

    const qaTasks = wrapper.vm.ganttResourceProvider.allData.find((r: any) => r.id === qaPerson.id)?.tasks || []
    expect(qaTasks.some((t: any) => t.id === task.id)).toBe(true)

    wrapper.vm.setGanttRange('current')
    expect(wrapper.vm.ganttStartDate).toBe('2026-03-01')
    expect(wrapper.vm.ganttEndDate).toBe('2026-03-31')

    wrapper.vm.setGanttRange('year')
    expect(wrapper.vm.ganttStartDate).toBe('2026-01-01')
    expect(wrapper.vm.ganttEndDate).toBe('2026-12-31')
  })

  it('scales person count dynamically when task count increases', async () => {
    const stubs = {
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
      KButton: true,
      KSlider: true,
      KGantt: true
    }
    const wrapper = mount(Index, { global: { stubs } })

    wrapper.vm.resetPersons()
    const initialPeopleCount = wrapper.vm.activePersons.length
    expect(initialPeopleCount).toBe(9)

    // Scale people for 200 tasks (scales to 28)
    wrapper.vm.ensurePersonsForCount(200)
    expect(wrapper.vm.activePersons.length).toBe(28)

    // Scale people for 5000 tasks (scales to 100 max)
    wrapper.vm.ensurePersonsForCount(5000)
    expect(wrapper.vm.activePersons.length).toBe(100)

    // Tree Gantt data provider reflects all scaled persons under their teams
    wrapper.vm.updateGanttData()
    const allRows = wrapper.vm.ganttResourceProvider.allData
    const personRows = allRows.filter((r: any) => r.type === 'person')
    expect(personRows.length).toBe(100)
    expect(personRows.every((r: any) => r.parentId !== null)).toBe(true)
  })

  it('guarantees no overlapping tasks per resource so one resource does one task at a time', async () => {
    const stubs = {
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
      KButton: true,
      KSlider: true,
      KGantt: true
    }
    const wrapper = mount(Index, { global: { stubs } })

    // 1. Validate that generated events have strictly zero overlap per person
    const generatedEvents = wrapper.vm.generateRandomEvents(80, {})
    const eventsByPerson: Record<string, any[]> = {}
    for (const evt of generatedEvents) {
      if (!eventsByPerson[evt.personId]) eventsByPerson[evt.personId] = []
      eventsByPerson[evt.personId].push(evt)
    }

    for (const personId in eventsByPerson) {
      const personEvts = eventsByPerson[personId].sort((a: any, b: any) => a.startDate.localeCompare(b.startDate))
      for (let i = 1; i < personEvts.length; i++) {
        const prev = personEvts[i - 1]
        const curr = personEvts[i]
        // Next task must start strictly after previous task ends (zero overlap)
        expect(curr.startDate > prev.endDate).toBe(true)
      }
    }

    // 2. Validate hasTaskOverlap detection
    const testPerson = wrapper.vm.activePersons[0].id
    wrapper.vm.markedDays = [
      {
        id: 9999,
        personId: testPerson,
        startDate: '2026-06-01',
        endDate: '2026-06-10',
        duration: 9
      }
    ]

    // Overlapping ranges
    expect(wrapper.vm.hasTaskOverlap(testPerson, '2026-06-05', '2026-06-15')).toBe(true)
    expect(wrapper.vm.hasTaskOverlap(testPerson, '2026-05-25', '2026-06-02')).toBe(true)
    expect(wrapper.vm.hasTaskOverlap(testPerson, '2026-06-01', '2026-06-10')).toBe(true)
    // Non-overlapping ranges
    expect(wrapper.vm.hasTaskOverlap(testPerson, '2026-06-11', '2026-06-20')).toBe(false)
    expect(wrapper.vm.hasTaskOverlap(testPerson, '2026-05-10', '2026-05-31')).toBe(false)

    // 3. Adding tasks on the same date automatically distributes them to different free team members
    wrapper.vm.selectedDay = new Date(2026, 8, 15) // Sept 15, 2026
    wrapper.vm.newTaskResource = 'developers'
    wrapper.vm.newTaskLabel = 'Task Dev A'
    await wrapper.vm.addTask()
    const taskA = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Task Dev A')

    wrapper.vm.newTaskLabel = 'Task Dev B'
    await wrapper.vm.addTask()
    const taskB = (wrapper.vm.markedDays || []).find((t: any) => t.label === 'Task Dev B')

    expect(taskA).toBeDefined()
    expect(taskB).toBeDefined()
    // Different developers assigned so each resource only does one task at a time
    expect(taskA.personId).not.toBe(taskB.personId)
    expect(wrapper.vm.hasTaskOverlap(taskA.personId, taskA.startDate, taskA.endDate, taskA.id)).toBe(false)
    expect(wrapper.vm.hasTaskOverlap(taskB.personId, taskB.startDate, taskB.endDate, taskB.id)).toBe(false)

    // 4. Gantt drag resolves overlap by moving to the next available slot
    const freeSlot = wrapper.vm.findNextAvailableSlot(testPerson, '2026-06-05', 5)
    expect(freeSlot.startDate > '2026-06-10').toBe(true)
  })

  it('shows task details when clicking a task on Gantt chart', async () => {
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
      KButton: true,
      KSlider: true,
      KGantt: true
    }
    const wrapper = mount(Index, { global: { stubs } })

    const sampleTask = {
      id: 5555,
      label: 'Gantt Clicked Task',
      startDate: '2026-04-10',
      endDate: '2026-04-20',
      duration: 10,
      resource: 'developers',
      personId: 'person-dev-1',
      personName: 'Sarah Chen',
      description: 'Clicked from gantt chart'
    }

    const sampleRow = {
      id: 'person-dev-1',
      name: 'Sarah Chen',
      type: 'developers',
      isLeaf: true
    }

    // 1. Test @task-click payload: { task, row }
    wrapper.vm.isTaskDetailsModalOpen = false
    wrapper.vm.handleTaskClick({ task: sampleTask, row: sampleRow })

    expect(wrapper.vm.isTaskDetailsModalOpen).toBe(true)
    expect(wrapper.vm.activeTask).toBeDefined()
    expect(wrapper.vm.activeTask.id).toBe(5555)
    expect(wrapper.vm.activeRow).toBeDefined()
    expect(wrapper.vm.activeRow.name).toBe('Sarah Chen')
    expect(wrapper.vm.selectedTask).toBeDefined()
    expect(wrapper.vm.selectedTask.label).toBe('Gantt Clicked Task')
    expect(wrapper.vm.selectedTask.startDate).toBe('2026-04-10')
    expect(wrapper.vm.selectedTask.endDate).toBe('2026-04-20')
    expect(wrapper.vm.selectedTask.personName).toBe('Sarah Chen')

    // 2. Test backwards compatibility: handleGanttTaskClick(sampleTask)
    wrapper.vm.isTaskDetailsModalOpen = false
    wrapper.vm.handleGanttTaskClick(sampleTask)
    expect(wrapper.vm.isTaskDetailsModalOpen).toBe(true)

    // 3. Test @task-dblclick payload: { task, row } opens edit task modal
    wrapper.vm.isAddTaskModalOpen = false
    wrapper.vm.handleTaskDblClick({ task: sampleTask, row: sampleRow })
    expect(wrapper.vm.isAddTaskModalOpen).toBe(true)
    expect(wrapper.vm.isEditing).toBe(true)
    expect(wrapper.vm.newTaskLabel).toBe('Gantt Clicked Task')
    wrapper.vm.closeAddTaskModal()

    // 4. Test @task-contextmenu payload: { event, task, row, clientX, clientY }
    let defaultPrevented = false
    const mockEvent = {
      preventDefault: () => { defaultPrevented = true }
    }
    wrapper.vm.isContextMenuOpen = false
    wrapper.vm.handleTaskRightClick({
      event: mockEvent,
      task: sampleTask,
      row: sampleRow,
      clientX: 250,
      clientY: 400
    })

    expect(defaultPrevented).toBe(true)
    expect(wrapper.vm.isContextMenuOpen).toBe(true)
    expect(wrapper.vm.menuPos).toEqual({ x: 250, y: 400 })
    expect(wrapper.vm.activeTask.id).toBe(5555)
    expect(wrapper.vm.activeRow.name).toBe('Sarah Chen')

    // Test context menu actions
    // View Details action
    wrapper.vm.isTaskDetailsModalOpen = false
    wrapper.vm.handleContextViewDetails()
    expect(wrapper.vm.isContextMenuOpen).toBe(false)
    expect(wrapper.vm.isTaskDetailsModalOpen).toBe(true)

    // Edit Task action
    wrapper.vm.isContextMenuOpen = true
    wrapper.vm.handleContextEditTask()
    expect(wrapper.vm.isContextMenuOpen).toBe(false)
    expect(wrapper.vm.isAddTaskModalOpen).toBe(true)
    expect(wrapper.vm.isEditing).toBe(true)
    wrapper.vm.closeAddTaskModal()

    // Delete Task action
    wrapper.vm.isContextMenuOpen = true
    wrapper.vm.handleContextDeleteTask()
    expect(wrapper.vm.isContextMenuOpen).toBe(false)
    expect(wrapper.vm.isConfirmDeleteModalOpen).toBe(true)
    wrapper.vm.closeConfirmDeleteModal()

    // 5. Also verify setting selectedGanttTask triggers details modal
    wrapper.vm.isTaskDetailsModalOpen = false
    wrapper.vm.selectedGanttTask = sampleTask
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.isTaskDetailsModalOpen).toBe(true)
  })

  it('synchronizes Gantt chart when removing events from the datatable', async () => {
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
      KButton: true,
      KSlider: true,
      KGantt: true
    }
    const wrapper = mount(Index, { global: { stubs } })

    // Populate data if needed and update Gantt
    wrapper.vm.generateRandomEvents(20, {})
    wrapper.vm.updateGanttData()
    const initialGanttRows = wrapper.vm.ganttResourceProvider.allData.value || wrapper.vm.ganttResourceProvider.allData
    const initialTasksCount = initialGanttRows.reduce((acc: number, r: any) => acc + (r.tasks?.length || 0), 0)
    expect(initialTasksCount).toBeGreaterThan(0)

    // Select all tasks and trigger bulk delete from datatable
    const allTasks = [...(wrapper.vm.markedDays || [])]
    expect(allTasks.length).toBeGreaterThan(0)

    wrapper.vm.confirmRemoveBulk(allTasks, true, null)
    expect(wrapper.vm.isConfirmDeleteModalOpen).toBe(true)
    wrapper.vm.executeRemove()

    // Marked days are deleted
    expect(wrapper.vm.markedDays.length).toBe(0)

    // Gantt chart is automatically refreshed and has zero tasks
    expect(wrapper.vm.ganttDataVersion).toBeGreaterThan(0)
    const updatedGanttRows = wrapper.vm.ganttResourceProvider.allData.value || wrapper.vm.ganttResourceProvider.allData
    const updatedTasksCount = updatedGanttRows.reduce((acc: number, r: any) => acc + (r.tasks?.length || 0), 0)
    expect(updatedTasksCount).toBe(0)
  })
})

describe('Default Layout & Generate Modal', () => {
  it('opens and closes generate modal via button and actions', async () => {
    const { vi } = await import('vitest')
    vi.stubGlobal('useAppConfig', () => ({
      katluxToolkit: {
        presetList: [{ name: 'Default', value: 'default' }],
        activePreset: 'default'
      }
    }))
    vi.stubGlobal('useNuxtApp', () => ({
      $presetResolver: { setActivePreset: () => {} }
    }))
    vi.stubGlobal('useCookie', () => ref('default'))

    const DefaultLayout = (await import('../../app/layouts/default.vue')).default

    const wrapper = mount(DefaultLayout, {
      global: {
        stubs: {
          NuxtLink: { template: '<a><slot /></a>' },
          KLayout: { template: '<div><slot name="header"/><slot name="main"/></div>' },
          KGrid: { template: '<div><slot /></div>' },
          KButton: {
            props: ['type', 'disabled'],
            template: '<button :disabled="disabled" @click="$emit(\'click\')"><slot /></button>'
          },
          KCombobox: true,
          KSlider: true,
          KCheckbox: true,
          KTextbox: true,
          KModal: {
            props: ['opened', 'modelValue'],
            template: '<div class="stub-modal" v-if="opened || modelValue"><slot name="header"/><slot name="content"/><slot name="footer"/></div>',
            methods: { openModal() {}, closeModal() {} }
          }
        }
      }
    })

    const vm = wrapper.vm as any
    expect(vm.isGenerateModalOpen).toBe(false)
    const generateBtn = wrapper.findAll('button').find(b => b.text().includes('Generate'))
    expect(generateBtn).toBeDefined()
    await generateBtn!.trigger('click')
    expect(vm.isGenerateModalOpen).toBe(true)

    vm.closeGenerateModal()
    expect(vm.isGenerateModalOpen).toBe(false)
  })
})

describe('About Page', () => {
  it('renders about page content with katlux.dev and repository links', async () => {
    const AboutPage = (await import('../../app/pages/about.vue')).default

    const wrapper = mount(AboutPage, {
      global: {
        stubs: {
          NuxtLayout: { template: '<div><slot /></div>' },
          NuxtLink: { template: '<a><slot /></a>' },
          KGrid: { template: '<div><slot /></div>' },
          KPanel: {
            props: ['title'],
            template: '<div class="k-panel"><div class="panel-title" v-if="title">{{ title }}</div><slot /></div>'
          }
        }
      }
    })

    const text = wrapper.text()
    expect(text).toContain('About TaskRecorder')
    expect(text).toContain('This application is generated to test and demonstrate capabilities of Katlux on katlux.dev')

    const links = wrapper.findAll('a')
    const hrefs = links.map(l => l.attributes('href'))
    expect(hrefs).toContain('https://katlux.dev')
    expect(hrefs).toContain('https://github.com/katlux-ui/TaskRecorder')
  })
})



