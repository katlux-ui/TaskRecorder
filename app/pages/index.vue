<template lang="pug">
NuxtLayout
	KGrid(direction="column" align="stretch" flexChild=true)
		KGrid(justify="space-between" align="center")
			h2 Task Recorder
			KButton(type="primary" @click="openAddTaskModal") Add Task
		
		KTabs
			KTabItem(title="Calendar" :isOpen="true")
				KGrid(direction="column" )
					KPanel.monthly-view(title="Monthly View")
						KCalendar(
							view="month",
							:viewCount="1",
							:day="selectedDay",
							:definedDays="definedDays",
							:markedDays="markedDays",
							@dayClicked="dayClicked",
							:dayClicked="dayClicked"
						)
			KTabItem(title="Events")
				KPanel(title="All Tasks")
					KGrid(direction="column" align="stretch")
						KTextbox(v-model="searchQuery" placeholder="Search tasks by name..." showClear)
						KDatatable(
							:dataProvider="taskProvider"
							:visibleFields="['label', 'description', 'startDate']"
							:columnHeaders="{'label': 'Title', 'description': 'Description', 'startDate': 'Date'}"
							:rowActions="rowActions"
							:bulkActions="bulkActions"
						)

		//- Modals
		KModal(ref="addTaskModalRef" closeOnOutsideClick @close="closeAddTaskModal")
			template(#header)
				h3 {{ isEditing ? 'Edit Task' : 'Add New Task' }}
			template(#content)
				KGrid(direction="column" align="stretch" gap="0.8rem")
					KGrid()
						KDatePicker(
							v-model:maskedModel="pickerValue",
							:dateSelected="updateSelectedDay",
							:calendarDay="selectedDay",
							:definedDays="definedDays",
							:calendarDefinedDays="definedDays",
							:markedDays="markedDays",
							:calendarMarkedDays="markedDays",
							format="YYYY-MM-DD"
						)
						KTextbox(v-model="newTaskLabel", :placeholder="isEditing ? 'Task Title' : 'Task Title (e.g. Finish the project)'")
					KTextarea(v-model="newTaskDescription", placeholder="Description (Some additional details...)")
					
					KGrid(direction="column" gap="0.3rem")
						label.form-label Recurrence Option
						KGrid(gap="0.5rem")
							KButton(
								size="small",
								:type="recurrenceType === 'none' ? 'primary' : 'default'",
								@click="recurrenceType = 'none'"
							) None (Single Day)
							KButton(
								size="small",
								:type="recurrenceType === 'yearly' ? 'primary' : 'default'",
								@click="recurrenceType = 'yearly'"
							) Yearly
							KButton(
								size="small",
								:type="recurrenceType === 'monthly' ? 'primary' : 'default'",
								@click="recurrenceType = 'monthly'"
							) Monthly
			template(#footer)
				KGrid(justify="end" gap="0.5rem")
					KButton(@click="closeAddTaskModal") Cancel
					KButton(type="primary" @click="saveTaskAndClose") {{ isEditing ? 'Update Task' : 'Save Task' }}

		KModal(ref="taskDetailsModalRef" closeOnOutsideClick)
			template(#header)
				h3 Task Details
			template(#content)
				KGrid(v-if="selectedTask" direction="column")
					h4 {{ selectedTask.label }}
					p(v-if="selectedTask.startDate")
						strong Date / Repeat: 
						| {{ selectedTask.startDate }}
					p(v-if="selectedTask.description")
						strong Description: 
						| {{ selectedTask.description }}
					p(v-else) No description provided.
			template(#footer)
				KGrid(justify="space-between" align="center")
					KButton(type="danger" @click="confirmRemoveFromDetails") Remove Task
					KButton(@click="taskDetailsModalRef.closeModal()") Close

		KModal(ref="multipleTasksModalRef" closeOnOutsideClick @close="closeMultipleTasksModal")
			template(#header)
				h3 Select an Event for {{ formatDate(selectedDay) }}
			template(#content)
				KDatatable(
					:dataProvider="taskProvider"
					:visibleFields="['label', 'description']"
					:columnHeaders="{'label': 'Title', 'description': 'Description'}"
					:rowActions="rowActions"
					:bulkActions="bulkActions"
				)
			template(#footer)
				KGrid(justify="end")
					KButton(@click="closeMultipleTasksModal") Close

		KModal(ref="confirmDeleteModalRef" closeOnOutsideClick)
			template(#header)
				h3 Confirm Removal
			template(#content)
				p {{ deleteConfirmationMessage }}
			template(#footer)
				KGrid(justify="end" gap="0.5rem")
					KButton(@click="confirmDeleteModalRef.closeModal()") Cancel
					KButton(type="danger" @click="executeRemove") Remove
</template>

<script setup>
import { ref, shallowRef, computed, watch, onMounted } from 'vue'
import { CFlatClientDataProvider, EDataFilterOperator } from '@katlux/providers'

// 1. Define custom styled recurring days (e.g. Weekends)
const definedDays = [
  {
    date: {
      recurringRules: [{ unit: 'month', daysOfWeek: ['Sat', 'Sun'], unitOccuranceStartIndex: 0 }]
    },
    dayStyle: { isOffday: true, isUnderlined: true, isDisabled: true }
  }
]

// Day-task mapping for instant O(1) task lookup by date
const dayTaskMapping = {}
const dayTaskMap = dayTaskMapping
const recurringTasks = []
let isInternalUpdate = false

const registerDayTask = (task, mapping = dayTaskMapping) => {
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

const rebuildDayTaskMap = (items = markedDays.value || []) => {
  for (const key in dayTaskMapping) {
    delete dayTaskMapping[key]
  }
  recurringTasks.length = 0

  for (let i = 0; i < items.length; i++) {
    registerDayTask(items[i], dayTaskMapping)
  }
}

// High performance generator for random events and day-task mapping
const generateRandomEvents = (count = 1000000, mapping = dayTaskMapping) => {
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

// Shallow ref for high performance
const markedDays = shallowRef([])

const selectedDay = ref(new Date(2026, 2, 28)) // March 28, 2026 (local time)
selectedDay.value.setHours(0, 0, 0, 0)
const newTaskLabel = ref('')
const newTaskDescription = ref('')
const recurrenceType = ref('none')
const editingTask = ref(null)
const isEditing = computed(() => editingTask.value !== null)

// Modals
const addTaskModalRef = ref(null)
const taskDetailsModalRef = ref(null)
const multipleTasksModalRef = ref(null)
const confirmDeleteModalRef = ref(null)

const tasksPendingDelete = ref([])
const deleteConfirmationMessage = ref('')

const selectedTask = ref(null)
const tasksForClickedDate = ref([])

// Datatable Provider
const taskProvider = new CFlatClientDataProvider()
const searchQuery = ref('')

const currentDateFilter = ref(null)

// Filter provider using structured IDataFilter according to Katlux architecture
const updateProviderFilter = () => {
  const isModalOpen = Boolean(currentDateFilter.value)
  const query = searchQuery.value ? searchQuery.value.trim() : ''

  // 1. Search text filter: deactivated when modal is open, activated when modal is closed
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

  // 2. Date filter: active when modal is open for a selected date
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

const closeMultipleTasksModal = () => {
  currentDateFilter.value = null
  taskProvider.selectedRows = []
  taskProvider.selectAll = false
  updateProviderFilter()
  multipleTasksModalRef.value?.closeModal()
}

const updateProviderData = () => {
  taskProvider.setData(markedDays.value || [])
  updateProviderFilter()
}

watch(markedDays, (newVal) => {
  taskProvider.setData(newVal || [])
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

watch(() => multipleTasksModalRef.value?.isOpen, (isOpen) => {
  if (!isOpen) {
    taskProvider.selectedRows = []
    taskProvider.selectAll = false
    if (currentDateFilter.value) {
      currentDateFilter.value = null
      updateProviderFilter()
    }
  }
})

onMounted(() => {
  const isTest = typeof process !== 'undefined' && (process.env?.NODE_ENV === 'test' || process.env?.VITEST)
  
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
})

const confirmRemoveTask = (task) => {
  if (!task) return
  tasksPendingDelete.value = [task]
  deleteConfirmationMessage.value = `Are you sure you want to remove "${task.label}"?`
  confirmDeleteModalRef.value?.openModal()
}

const confirmRemoveBulk = (rows) => {
  const items = Array.isArray(rows) ? rows : []
  if (items.length === 0) return
  tasksPendingDelete.value = items
  deleteConfirmationMessage.value = `Are you sure you want to remove ${items.length} selected task${items.length > 1 ? 's' : ''}?`
  confirmDeleteModalRef.value?.openModal()
}

const confirmRemoveFromDetails = () => {
  if (!selectedTask.value) return
  const task = selectedTask.value
  taskDetailsModalRef.value?.closeModal()
  confirmRemoveTask(task)
}

const executeRemove = () => {
  const toRemove = tasksPendingDelete.value || []
  if (toRemove.length === 0) {
    confirmDeleteModalRef.value?.closeModal()
    return
  }

  const idsToRemove = new Set(toRemove.map(t => t.id))
  
  // Filter markedDays
  const updated = (markedDays.value || []).filter(t => !idsToRemove.has(t.id))
  
  // Update dayTaskMapping for direct dates
  for (const t of toRemove) {
    const key = t.startDate || t.date?.startDate
    if (key && dayTaskMapping[key]) {
      dayTaskMapping[key] = dayTaskMapping[key].filter(item => !idsToRemove.has(item.id))
    }
  }

  // Also remove from recurringTasks if applicable
  for (let i = recurringTasks.length - 1; i >= 0; i--) {
    if (idsToRemove.has(recurringTasks[i].id)) {
      recurringTasks.splice(i, 1)
    }
  }

  isInternalUpdate = true
  markedDays.value = Object.freeze(updated)
  
  // Update modal tasks if open
  if (tasksForClickedDate.value.length > 0) {
    tasksForClickedDate.value = tasksForClickedDate.value.filter(t => !idsToRemove.has(t.id))
  }

  // Close details modal if the active task was removed
  if (selectedTask.value && idsToRemove.has(selectedTask.value.id)) {
    selectedTask.value = null
    taskDetailsModalRef.value?.closeModal()
  }

  // Reset editing state if the task being edited was removed
  if (editingTask.value && idsToRemove.has(editingTask.value.id)) {
    editingTask.value = null
    addTaskModalRef.value?.closeModal()
  }

  taskProvider.selectedRows = []
  taskProvider.selectAll = false
  tasksPendingDelete.value = []

  confirmDeleteModalRef.value?.closeModal()
}

const removeTask = (task, skipConfirm = false) => {
  if (!skipConfirm) {
    confirmRemoveTask(task)
  } else {
    tasksPendingDelete.value = [task]
    executeRemove()
  }
}

const removeTasks = (tasks, skipConfirm = false) => {
  if (!skipConfirm) {
    confirmRemoveBulk(tasks)
  } else {
    tasksPendingDelete.value = tasks
    executeRemove()
  }
}

const rowActions = [
  {
    label: 'View',
    icon: 'eye',
    action: (row) => {
      selectedTask.value = row
      taskDetailsModalRef.value?.openModal()
    }
  },
  {
    label: 'Edit',
    icon: 'edit',
    action: (row) => {
      openEditTaskModal(row)
    }
  },
  {
    label: 'Delete',
    icon: 'trash',
    type: 'danger',
    action: (row) => {
      confirmRemoveTask(row)
    }
  }
]

const bulkActions = [
  {
    label: 'Delete Selected',
    icon: 'trash',
    type: 'danger',
    action: (rows) => {
      confirmRemoveBulk(rows)
    }
  }
]

const formatDate = (date) => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getTasksForDate = (targetDate) => {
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

const pickerValue = computed({
  get: () => formatDate(selectedDay.value),
  set: (val) => updateSelectedDay(val)
})

const openAddTaskModal = () => {
  editingTask.value = null
  newTaskLabel.value = ''
  newTaskDescription.value = ''
  recurrenceType.value = 'none'
  addTaskModalRef.value?.openModal()
}

const openEditTaskModal = (task) => {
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

  addTaskModalRef.value?.openModal()
}

const closeAddTaskModal = () => {
  editingTask.value = null
  newTaskLabel.value = ''
  newTaskDescription.value = ''
  recurrenceType.value = 'none'
  addTaskModalRef.value?.closeModal()
}

const saveTask = () => {
  if (!newTaskLabel.value || newTaskLabel.value.trim() === '') return
  
  const dateStr = formatDate(selectedDay.value)
  let dateObj = { startDate: dateStr, endDate: dateStr }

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

    // Clean up old task from mapping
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

const saveTaskAndClose = () => {
  saveTask()
  if (addTaskModalRef.value) {
    addTaskModalRef.value.closeModal()
  }
}

const addTask = () => {
  saveTask()
}

const addTaskAndClose = () => {
  saveTaskAndClose()
}

watch(selectedDay, (newVal, oldVal) => {
  console.log(`selectedDay changed: ${oldVal} -> ${newVal}`)
})

const updateSelectedDay = (val) => {
  console.log('updateSelectedDay received:', val)
  if (!val) return
  
  if (val && typeof val === 'object' && 'target' in val && val.target && 'value' in val.target) {
    val = val.target.value
    console.log('updateSelectedDay: extracted value from event:', val)
  }
  
  let newDate = null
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
    console.log('updateSelectedDay: UPDATING selectedDay to', newDate.toDateString())
    selectedDay.value = newDate
  }
}

const dayClicked = (date, marked) => {
  console.log('dayClicked event:', date.toDateString())
  updateSelectedDay(date)

  const tasks = getTasksForDate(date)
  if (tasks.length === 1) {
    selectedTask.value = {
      ...tasks[0],
      startDate: tasks[0].date?.startDate || (tasks[0].date?.recurringRules ? `Recurring (${tasks[0].date.recurringRules[0]?.unit})` : formatDate(date))
    }
    taskDetailsModalRef.value?.openModal()
  } else if (tasks.length > 1) {
    tasksForClickedDate.value = tasks.map(t => ({
      ...t,
      startDate: t.date?.startDate || (t.date?.recurringRules ? `Recurring (${t.date.recurringRules[0]?.unit})` : formatDate(date))
    }))
    currentDateFilter.value = formatDate(date)
    updateProviderFilter()
    multipleTasksModalRef.value?.openModal()
  }
}

const selectTaskFromMultiple = (task) => {
  selectedTask.value = task
  closeMultipleTasksModal()
  taskDetailsModalRef.value?.openModal()
}
</script>

<style scoped>
.form-label {
  font-size: 0.85rem;
  font-weight: 600;
}
.monthly-view{
	width: auto;
}
</style>
