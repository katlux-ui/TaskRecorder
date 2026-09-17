import { ref, shallowRef, computed, watch, type Ref } from 'vue'
import { CFlatClientDataProvider, EDataFilterOperator } from '@katlux/providers'

// 1. Define custom styled recurring days (e.g. Weekends)
export const definedDays = [
  {
    date: {
      recurringRules: [{ unit: 'month', daysOfWeek: ['Sat', 'Sun'], unitOccuranceStartIndex: 0 }]
    },
    dayStyle: { isOffday: true, isUnderlined: true, isDisabled: true }
  }
]

// Day-task mapping for instant O(1) task lookup by date
const dayTaskMapping: Record<string, any[]> = {}
const dayTaskMap = dayTaskMapping
const recurringTasks: any[] = []
let isInternalUpdate = false

export const registerDayTask = (task: any, mapping: Record<string, any[]> = dayTaskMapping) => {
  if (task.date?.startDate) {
    const key = task.date.startDate
    if (!mapping[key]) {
      mapping[key] = [task]
    } else {
      mapping[key].push(task)
    }
  } else if (task.date?.recurringRules) {
    recurringTasks.push(task)
  }
}

export const rebuildDayTaskMap = (items: readonly any[] = markedDays.value || []) => {
  for (const key in dayTaskMapping) {
    delete dayTaskMapping[key]
  }
  recurringTasks.length = 0

  for (let i = 0; i < items.length; i++) {
    registerDayTask(items[i], dayTaskMapping)
  }
}

export const generateRandomEvents = (count = 1000000, mapping: Record<string, any[]> = dayTaskMapping) => {
  const types = ['success', 'warning', 'error', 'info']
  const titles = ['Review project spec', 'Meeting with team', 'Deploy update', 'System backup', 'Code review', 'Database maintenance', 'Client sync', 'Bug triage']
  const results = new Array(count)
  
  for (let i = 0; i < count; i++) {
    const month = Math.floor(Math.random() * 12) + 1
    const day = Math.floor(Math.random() * 28) + 1
    const monthStr = String(month).padStart(2, '0')
    const dayStr = String(day).padStart(2, '0')
    const dateStr = `2026-${monthStr}-${dayStr}`
    
    const event = Object.freeze({
      id: i + 1,
      date: { startDate: dateStr, endDate: dateStr },
      startDate: dateStr,
      day: dateStr,
      type: types[i % types.length],
      label: `${titles[i % titles.length]} #${i + 1}`,
      description: `Automatically generated event #${i + 1} for ${dateStr}`
    })

    results[i] = event

    if (mapping) {
      if (!mapping[dateStr]) {
        mapping[dateStr] = [event]
      } else {
        mapping[dateStr].push(event)
      }
    }
  }
  return results
}

// Global persistent state (survives preset switching and component remounts)
const markedDays = shallowRef<readonly any[]>([])
const selectedDay = ref(new Date(2026, 2, 28)) // March 28, 2026
selectedDay.value.setHours(0, 0, 0, 0)

const newTaskLabel = ref('')
const newTaskDescription = ref('')
const recurrenceType = ref('none')
const editingTask = ref<any>(null)
const isEditing = computed(() => editingTask.value !== null)

const tasksPendingDelete = ref<any[]>([])
const deleteConfirmationMessage = ref('')
const selectedTask = ref<any>(null)
const tasksForClickedDate = ref<any[]>([])

const taskProvider = new CFlatClientDataProvider()
const searchQuery = ref('')
const currentDateFilter = ref<string | null>(null)

// Two-way bound persistent component states
export const activeTab = ref<'calendar' | 'events'>('calendar')
export const isAddTaskModalOpen = ref(false)
export const isTaskDetailsModalOpen = ref(false)
export const isMultipleTasksModalOpen = ref(false)
export const isConfirmDeleteModalOpen = ref(false)
export const isDatePickerOpen = ref(false)
export const tableSelectedRows = ref<any[]>([])
export const tableSelectAll = ref(false)
export const tableCurrentPage = ref(1)
export const tablePageSize = ref(10)

let isInitialized = false

// Modal ref binding registry
interface ModalRefs {
  addTaskModalRef?: Ref<any>
  taskDetailsModalRef?: Ref<any>
  multipleTasksModalRef?: Ref<any>
  confirmDeleteModalRef?: Ref<any>
}
let activeModalRefs: ModalRefs = {}

// Set up provider filter
export const updateProviderFilter = () => {
  const isModalOpen = Boolean(currentDateFilter.value)
  const query = searchQuery.value ? searchQuery.value.trim() : ''

  const searchFilter = query
    ? {
        operator: EDataFilterOperator.Or,
        active: !isModalOpen,
        field: [
          { operator: EDataFilterOperator.In, field: { label: query }, active: !isModalOpen },
          { operator: EDataFilterOperator.In, field: { description: query }, active: !isModalOpen }
        ]
      }
    : null

  const dateFilter = isModalOpen
    ? {
        operator: EDataFilterOperator.In,
        active: true,
        field: { startDate: currentDateFilter.value }
      }
    : null

  if (!searchFilter && !dateFilter) {
    taskProvider.setFilter(null, true)
  } else if (searchFilter && !dateFilter) {
    taskProvider.setFilter(searchFilter, true)
  } else if (!searchFilter && dateFilter) {
    taskProvider.setFilter(dateFilter, true)
  } else {
    taskProvider.setFilter({
      operator: EDataFilterOperator.And,
      active: true,
      field: [searchFilter, dateFilter]
    }, true)
  }

  taskProvider.cancelPending()
  taskProvider.loadPageData()
}

export const updateProviderData = () => {
  taskProvider.setData((markedDays.value || []) as any[])
  updateProviderFilter()
}

// Watchers for persistent reactive state
watch(markedDays, (newVal) => {
  taskProvider.setData((newVal || []) as any[])
  updateProviderFilter()
  if (isInternalUpdate) {
    isInternalUpdate = false
    return
  }
  rebuildDayTaskMap(newVal)
})

watch(searchQuery, () => {
  updateProviderFilter()
})

watch(tableSelectedRows, (newRows) => {
  taskProvider.selectedRows = newRows || []
})

watch(tableSelectAll, (newAll) => {
  taskProvider.selectAll = newAll
})

watch(tableCurrentPage, (newPage) => {
  if (taskProvider.currentPage !== newPage) {
    taskProvider.setCurrentPage(newPage)
  }
})

watch(tablePageSize, (newSize) => {
  if (taskProvider.pageSize !== newSize) {
    taskProvider.setPageSize(newSize)
  }
})

export const formatDate = (date: Date | null | undefined): string => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const getTasksForDate = (targetDate: Date) => {
  const currentStr = formatDate(targetDate)
  const directMatches = dayTaskMapping[currentStr] || []
  
  if (recurringTasks.length === 0) {
    return directMatches
  }

  const matches = [...directMatches]
  for (let i = 0; i < recurringTasks.length; i++) {
    const d = recurringTasks[i]
    if (d.date?.recurringRules) {
      const rule = d.date.recurringRules[0]
      if (rule?.unit === 'year' && rule.daysOfYear && rule.daysOfYear.length > 0) {
        const birthday = rule.daysOfYear[0]
        const dateStr = `-${String(birthday.month).padStart(2, '0')}-${String(birthday.day).padStart(2, '0')}`
        if (currentStr.endsWith(dateStr)) matches.push(d)
      } else if (rule?.unit === 'month' && rule.daysOfMonth && rule.daysOfMonth.length > 0) {
        if (targetDate.getDate() === rule.daysOfMonth[0]) matches.push(d)
      }
    }
  }
  return matches
}

export const updateSelectedDay = (val: any) => {
  if (!val) return
  
  if (val && typeof val === 'object' && 'target' in val && val.target && 'value' in val.target) {
    val = val.target.value
  }
  
  let newDate: Date | null = null
  if (val instanceof Date) {
    newDate = new Date(val)
    newDate.setHours(0, 0, 0, 0)
  } else if (typeof val === 'string') {
    const parts = val.split('-')
    if (parts.length === 3) {
      newDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]))
      newDate.setHours(0, 0, 0, 0)
    }
  } else if (typeof val === 'number') {
    newDate = new Date(val)
    newDate.setHours(0, 0, 0, 0)
  }
  
  if (newDate && selectedDay.value.getTime() !== newDate.getTime()) {
    selectedDay.value = newDate
  }
}

export const pickerValue = computed({
  get: () => formatDate(selectedDay.value),
  set: (val: string) => updateSelectedDay(val)
})

export const confirmRemoveTask = (task: any) => {
  if (!task) return
  tasksPendingDelete.value = [task]
  deleteConfirmationMessage.value = `Are you sure you want to remove "${task.label}"?`
  isConfirmDeleteModalOpen.value = true
  activeModalRefs.confirmDeleteModalRef?.value?.openModal?.()
}

export const confirmRemoveBulk = (rows: any) => {
  const items = Array.isArray(rows) ? rows : []
  if (items.length === 0) return
  tasksPendingDelete.value = items
  deleteConfirmationMessage.value = `Are you sure you want to remove ${items.length} selected task${items.length > 1 ? 's' : ''}?`
  isConfirmDeleteModalOpen.value = true
  activeModalRefs.confirmDeleteModalRef?.value?.openModal?.()
}

export const confirmRemoveFromDetails = () => {
  if (!selectedTask.value) return
  confirmRemoveTask(selectedTask.value)
}

export const closeTaskDetailsModal = () => {
  isTaskDetailsModalOpen.value = false
  activeModalRefs.taskDetailsModalRef?.value?.closeModal?.()
}

export const closeConfirmDeleteModal = () => {
  tasksPendingDelete.value = []
  isConfirmDeleteModalOpen.value = false
  activeModalRefs.confirmDeleteModalRef?.value?.closeModal?.()
}

export const executeRemove = () => {
  if (tasksPendingDelete.value.length === 0) return

  const idsToRemove = new Set(tasksPendingDelete.value.map(t => t.id))
  const updated: any[] = []

  const current = markedDays.value || []
  for (let i = 0; i < current.length; i++) {
    const task = current[i]
    if (!idsToRemove.has(task.id)) {
      updated.push(task)
    } else {
      const dateKey = task.startDate || task.date?.startDate
      if (dateKey && dayTaskMapping[dateKey]) {
        dayTaskMapping[dateKey] = dayTaskMapping[dateKey].filter(t => t.id !== task.id)
      }
      for (let j = recurringTasks.length - 1; j >= 0; j--) {
        if (recurringTasks[j].id === task.id) {
          recurringTasks.splice(j, 1)
        }
      }
    }
  }

  isInternalUpdate = true
  markedDays.value = Object.freeze(updated)
  
  if (tasksForClickedDate.value.length > 0) {
    tasksForClickedDate.value = tasksForClickedDate.value.filter(t => !idsToRemove.has(t.id))
  }

  if (selectedTask.value && idsToRemove.has(selectedTask.value.id)) {
    selectedTask.value = null
    isTaskDetailsModalOpen.value = false
    activeModalRefs.taskDetailsModalRef?.value?.closeModal?.()
  }

  if (editingTask.value && idsToRemove.has(editingTask.value.id)) {
    editingTask.value = null
    isAddTaskModalOpen.value = false
    activeModalRefs.addTaskModalRef?.value?.closeModal?.()
  }

  taskProvider.selectedRows = []
  taskProvider.selectAll = false
  tableSelectedRows.value = []
  tableSelectAll.value = false
  tasksPendingDelete.value = []

  isConfirmDeleteModalOpen.value = false
  activeModalRefs.confirmDeleteModalRef?.value?.closeModal?.()
}

export const removeTask = (task: any, skipConfirm = false) => {
  if (!skipConfirm) {
    confirmRemoveTask(task)
  } else {
    tasksPendingDelete.value = [task]
    executeRemove()
  }
}

export const removeTasks = (tasks: any[], skipConfirm = false) => {
  if (!skipConfirm) {
    confirmRemoveBulk(tasks)
  } else {
    tasksPendingDelete.value = tasks
    executeRemove()
  }
}

export const rowActions = [
  {
    label: 'View',
    icon: 'eye',
    action: (row: any) => {
      selectedTask.value = row
      isTaskDetailsModalOpen.value = true
      activeModalRefs.taskDetailsModalRef?.value?.openModal?.()
    }
  },
  {
    label: 'Edit',
    icon: 'edit',
    action: (row: any) => {
      openEditTaskModal(row)
    }
  },
  {
    label: 'Delete',
    icon: 'trash',
    type: 'danger',
    action: (row: any) => {
      confirmRemoveTask(row)
    }
  }
]

export const bulkActions = [
  {
    label: 'Delete Selected',
    icon: 'trash',
    type: 'danger',
    action: (rows: any) => {
      confirmRemoveBulk(rows)
    }
  }
]

export const openEditTaskModal = (task: any) => {
  if (!task) return
  editingTask.value = task
  newTaskLabel.value = task.label || ''
  newTaskDescription.value = task.description || ''

  if (task.date?.recurringRules && task.date.recurringRules.length > 0) {
    const rule = task.date.recurringRules[0]
    if (rule.unit === 'year') {
      recurrenceType.value = 'yearly'
      if (rule.daysOfYear && rule.daysOfYear.length > 0) {
        const d = rule.daysOfYear[0]
        const yr = selectedDay.value ? selectedDay.value.getFullYear() : 2026
        const newDate = new Date(yr, d.month - 1, d.day)
        newDate.setHours(0, 0, 0, 0)
        selectedDay.value = newDate
      }
    } else if (rule.unit === 'month') {
      recurrenceType.value = 'monthly'
      if (rule.daysOfMonth && rule.daysOfMonth.length > 0) {
        const d = rule.daysOfMonth[0]
        const yr = selectedDay.value ? selectedDay.value.getFullYear() : 2026
        const mo = selectedDay.value ? selectedDay.value.getMonth() : 0
        const newDate = new Date(yr, mo, d)
        newDate.setHours(0, 0, 0, 0)
        selectedDay.value = newDate
      }
    } else {
      recurrenceType.value = 'none'
    }
  } else {
    recurrenceType.value = 'none'
    const dateStr = task.date?.startDate || task.startDate
    if (dateStr && typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      updateSelectedDay(dateStr)
    }
  }

  isAddTaskModalOpen.value = true
  activeModalRefs.addTaskModalRef?.value?.openModal?.()
}

export const openAddTaskModal = () => {
  editingTask.value = null
  newTaskLabel.value = ''
  newTaskDescription.value = ''
  recurrenceType.value = 'none'
  isAddTaskModalOpen.value = true
  activeModalRefs.addTaskModalRef?.value?.openModal?.()
}

export const closeAddTaskModal = () => {
  editingTask.value = null
  newTaskLabel.value = ''
  newTaskDescription.value = ''
  recurrenceType.value = 'none'
  isAddTaskModalOpen.value = false
  activeModalRefs.addTaskModalRef?.value?.closeModal?.()
}

export const saveTask = () => {
  if (!newTaskLabel.value || newTaskLabel.value.trim() === '') return
  
  const dateStr = formatDate(selectedDay.value)
  let dateObj: any = { startDate: dateStr, endDate: dateStr }

  if (recurrenceType.value === 'yearly') {
    dateObj = {
      recurringRules: [
        {
          unit: 'year',
          daysOfYear: [{ month: selectedDay.value.getMonth() + 1, day: selectedDay.value.getDate() }]
        }
      ]
    }
  } else if (recurrenceType.value === 'monthly') {
    dateObj = {
      recurringRules: [
        {
          unit: 'month',
          daysOfMonth: [selectedDay.value.getDate()]
        }
      ]
    }
  }

  const startDateVal = dateObj.startDate || (recurrenceType.value === 'yearly' ? 'Recurring (year)' : 'Recurring (month)')

  if (editingTask.value) {
    const oldTask = editingTask.value
    const updatedTask = Object.freeze({
      ...oldTask,
      date: dateObj,
      startDate: startDateVal,
      label: newTaskLabel.value.trim(),
      description: newTaskDescription.value
    })

    const oldKey = oldTask.startDate || oldTask.date?.startDate
    if (oldKey && dayTaskMapping[oldKey]) {
      dayTaskMapping[oldKey] = dayTaskMapping[oldKey].filter(t => t.id !== oldTask.id)
    }
    for (let i = recurringTasks.length - 1; i >= 0; i--) {
      if (recurringTasks[i].id === oldTask.id) {
        recurringTasks.splice(i, 1)
      }
    }

    registerDayTask(updatedTask, dayTaskMapping)

    isInternalUpdate = true
    markedDays.value = Object.freeze(markedDays.value.map(t => t.id === oldTask.id ? updatedTask : t))

    if (selectedTask.value && selectedTask.value.id === oldTask.id) {
      selectedTask.value = updatedTask
    }

    if (tasksForClickedDate.value.length > 0) {
      tasksForClickedDate.value = tasksForClickedDate.value.map(t => t.id === oldTask.id ? updatedTask : t)
    }

    editingTask.value = null
  } else {
    const newTask = Object.freeze({
      id: Date.now() + Math.floor(Math.random() * 1000),
      date: dateObj,
      startDate: startDateVal,
      type: 'success',
      label: newTaskLabel.value.trim(),
      description: newTaskDescription.value
    })

    registerDayTask(newTask, dayTaskMapping)

    isInternalUpdate = true
    markedDays.value = Object.freeze([
      ...markedDays.value,
      newTask
    ])
  }
  
  newTaskLabel.value = ''
  newTaskDescription.value = ''
  recurrenceType.value = 'none'
}

export const saveTaskAndClose = () => {
  saveTask()
  isAddTaskModalOpen.value = false
  activeModalRefs.addTaskModalRef?.value?.closeModal?.()
}

export const addTask = () => {
  saveTask()
}

export const addTaskAndClose = () => {
  saveTaskAndClose()
}

export const closeMultipleTasksModal = () => {
  currentDateFilter.value = null
  taskProvider.selectedRows = []
  taskProvider.selectAll = false
  tableSelectedRows.value = []
  tableSelectAll.value = false
  updateProviderFilter()
  isMultipleTasksModalOpen.value = false
  activeModalRefs.multipleTasksModalRef?.value?.closeModal?.()
}

export const dayClicked = (date: Date, _marked?: any) => {
  updateSelectedDay(date)

  const tasks = getTasksForDate(date)
  if (tasks.length === 1) {
    selectedTask.value = {
      ...tasks[0],
      startDate: tasks[0].date?.startDate || (tasks[0].date?.recurringRules ? `Recurring (${tasks[0].date.recurringRules[0]?.unit})` : formatDate(date))
    }
    isTaskDetailsModalOpen.value = true
    activeModalRefs.taskDetailsModalRef?.value?.openModal?.()
  } else if (tasks.length > 1) {
    tasksForClickedDate.value = tasks.map(t => ({
      ...t,
      startDate: t.date?.startDate || (t.date?.recurringRules ? `Recurring (${t.date.recurringRules[0]?.unit})` : formatDate(date))
    }))
    currentDateFilter.value = formatDate(date)
    updateProviderFilter()
    isMultipleTasksModalOpen.value = true
    activeModalRefs.multipleTasksModalRef?.value?.openModal?.()
  }
}

export const selectTaskFromMultiple = (task: any) => {
  selectedTask.value = task
  closeMultipleTasksModal()
  isTaskDetailsModalOpen.value = true
  activeModalRefs.taskDetailsModalRef?.value?.openModal?.()
}

export const initData = (forceReset = false) => {
  if (isInitialized && !forceReset) {
    return
  }
  const isTest = typeof process !== 'undefined' && (process.env?.NODE_ENV === 'test' || process.env?.VITEST)

  for (const key in dayTaskMapping) {
    delete dayTaskMapping[key]
  }
  recurringTasks.length = 0

  const birthday = Object.freeze({
    id: 0,
    date: { recurringRules: [{ unit: 'year', daysOfYear: [{ month: 1, day: 30 }] }] },
    startDate: 'Recurring (year)',
    type: 'error',
    label: 'My Birthday',
    description: 'This is my birthday'
  })
  registerDayTask(birthday, dayTaskMapping)

  const generated = generateRandomEvents(isTest ? 50 : 1000000, dayTaskMapping)

  isInternalUpdate = true
  markedDays.value = Object.freeze([
    birthday,
    ...generated
  ])
  updateProviderData()
  isInitialized = true
}

export function useTaskStore() {
  const bindModalRefs = (refs: ModalRefs) => {
    activeModalRefs = { ...activeModalRefs, ...refs }
  }

  return {
    definedDays,
    dayTaskMapping,
    dayTaskMap,
    recurringTasks,
    markedDays,
    selectedDay,
    newTaskLabel,
    newTaskDescription,
    recurrenceType,
    editingTask,
    isEditing,
    tasksPendingDelete,
    deleteConfirmationMessage,
    selectedTask,
    tasksForClickedDate,
    taskProvider,
    searchQuery,
    currentDateFilter,
    pickerValue,
    activeTab,
    isAddTaskModalOpen,
    isTaskDetailsModalOpen,
    isMultipleTasksModalOpen,
    isConfirmDeleteModalOpen,
    isDatePickerOpen,
    tableSelectedRows,
    tableSelectAll,
    tableCurrentPage,
    tablePageSize,
    bindModalRefs,
    initData,
    registerDayTask,
    rebuildDayTaskMap,
    generateRandomEvents,
    updateProviderFilter,
    updateProviderData,
    formatDate,
    getTasksForDate,
    updateSelectedDay,
    confirmRemoveTask,
    confirmRemoveBulk,
    confirmRemoveFromDetails,
    closeTaskDetailsModal,
    closeConfirmDeleteModal,
    executeRemove,
    removeTask,
    removeTasks,
    rowActions,
    bulkActions,
    openEditTaskModal,
    openAddTaskModal,
    closeAddTaskModal,
    saveTask,
    saveTaskAndClose,
    addTask,
    addTaskAndClose,
    closeMultipleTasksModal,
    dayClicked,
    selectTaskFromMultiple
  }
}
