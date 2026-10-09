import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { ref } from 'vue'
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



