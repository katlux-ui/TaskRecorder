<template lang="pug">
NuxtLayout
	KGrid(direction="column" align="stretch" flexChild=true)
		KGrid(justify="space-between" align="center")
			h2 Task Recorder
			KButton(type="primary" @click="addTaskModalRef.openModal()") Add Task
		
		KTabs
			KTabItem(title="Calendar" :isOpen="true")
				KPanel(title="Monthly View")
					KCalendar(
						view="month",
						:viewCount="1",
						:day="selectedDay",
						:monthSelectedDay="selectedDay",
						:dayClicked="dayClicked",
						:definedDays="definedDays",
						:markedDays="markedDays"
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
							:selectedRows="[]"
							:selectAll="false"
						)

		//- Modals
		KModal(ref="addTaskModalRef" closeOnOutsideClick)
			template(#header)
				h3 Add New Task
			template(#content)
				KGrid(direction="column" align="stretch" gap="0.8rem")
					KDatePicker(
						v-model:maskedModel="pickerValue",
						:dateSelected="updateSelectedDay",
						:calendarDay="selectedDay",
						:calendarDefinedDays="definedDays",
						format="YYYY-MM-DD"
					)
					KTextbox(v-model="newTaskLabel", placeholder="Task Title (e.g. Finish the project)")
					KTextarea(v-model="newTaskDescription", placeholder="Description (Some additional details...)")
					
					KGrid(direction="column" gap="0.3rem")
						label(style="font-size: 0.85rem; font-weight: 600") Recurrence Option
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
					KButton(@click="addTaskModalRef.closeModal()") Cancel
					KButton(type="primary" @click="addTaskAndClose") Save Task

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
				KGrid(justify="end")
					KButton(@click="taskDetailsModalRef.closeModal()") Close

		KModal(ref="multipleTasksModalRef" closeOnOutsideClick)
			template(#header)
				h3 Select an Event for {{ formatDate(selectedDay) }}
			template(#content)
				KGrid(direction="column" gap="0.5rem")
					KGrid(v-for="task in tasksForClickedDate" :key="task.label" justify="space-between" align="center")
						div
							h4(style="margin: 0") {{ task.label }}
							p(v-if="task.description" style="margin: 0.2rem 0 0 0; font-size: 0.85rem") {{ task.description }}
						KButton(size="small" type="primary" @click="selectTaskFromMultiple(task)") View Details
			template(#footer)
				KGrid(justify="end")
					KButton(@click="multipleTasksModalRef.closeModal()") Close
</template>

<script setup>
import { ref, shallowRef, computed, watch, onMounted } from 'vue'
import { CFlatClientDataProvider } from '@katlux/providers'

// 1. Define custom styled recurring days (e.g. Weekends)
const definedDays = [
  {
    date: {
      recurringRules: [{ unit: 'month', daysOfWeek: ['Sat', 'Sun'], unitOccuranceStartIndex: 0 }]
    },
    dayStyle: { isOffday: true, isUnderlined: true, isDisabled: true }
  }
]

// High performance generator for random events
const generateRandomEvents = (count = 1000000) => {
  const types = ['success', 'warning', 'error', 'info']
  const titles = ['Review project spec', 'Meeting with team', 'Deploy update', 'System backup', 'Code review', 'Database maintenance', 'Client sync', 'Bug triage']
  const results = new Array(count)
  
  for (let i = 0; i < count; i++) {
    const month = Math.floor(Math.random() * 12) + 1
    const day = Math.floor(Math.random() * 28) + 1
    const monthStr = String(month).padStart(2, '0')
    const dayStr = String(day).padStart(2, '0')
    const dateStr = `2026-${monthStr}-${dayStr}`
    
    results[i] = Object.freeze({
      id: i + 1,
      date: { startDate: dateStr, endDate: dateStr },
      startDate: dateStr,
      type: types[i % types.length],
      label: `${titles[i % titles.length]} #${i + 1}`,
      description: `Automatically generated event #${i + 1} for ${dateStr}`
    })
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

// Modals
const addTaskModalRef = ref(null)
const taskDetailsModalRef = ref(null)
const multipleTasksModalRef = ref(null)

const selectedTask = ref(null)
const tasksForClickedDate = ref([])

// Datatable Provider
const taskProvider = new CFlatClientDataProvider()
const searchQuery = ref('')

// Filter markedDays for Datatable without allocating duplicate objects
const updateProviderData = () => {
  const query = searchQuery.value ? searchQuery.value.trim().toLowerCase() : ''
  const items = markedDays.value || []
  
  if (!query) {
    taskProvider.setData(items)
    return
  }

  const matches = []
  for (let index = 0; index < items.length; index++) {
    const d = items[index]
    const label = d.label || ''
    const desc = d.description || ''
    
    if (label.toLowerCase().includes(query) || desc.toLowerCase().includes(query)) {
      matches.push(d)
    }
  }

  taskProvider.setData(matches)
}

watch([markedDays, searchQuery], () => {
  updateProviderData()
})

onMounted(() => {
  const isTest = typeof process !== 'undefined' && (process.env?.NODE_ENV === 'test' || process.env?.VITEST)
  const generated = generateRandomEvents(isTest ? 50 : 1000000)
  markedDays.value = Object.freeze([
    Object.freeze({
      id: 0,
      date: { recurringRules: [{ unit: 'year', daysOfYear: [{ month: 1, day: 30 }] }] },
      startDate: 'Recurring (year)',
      type: 'error',
      label: 'My Birthday',
      description: 'This is my birthday'
    }),
    ...generated
  ])
  updateProviderData()
})

const rowActions = [
  {
    label: 'View',
    icon: 'eye',
    action: (row) => {
      selectedTask.value = row
      taskDetailsModalRef.value.openModal()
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
  const items = markedDays.value || []
  const matches = []
  
  for (let i = 0; i < items.length; i++) {
    const d = items[i]
    if (d.date?.startDate === currentStr) {
      matches.push(d)
      continue
    }
    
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

const addTask = () => {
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

  markedDays.value = Object.freeze([
    ...markedDays.value,
    Object.freeze({
      id: markedDays.value.length,
      date: dateObj,
      startDate: startDateVal,
      type: 'success',
      label: newTaskLabel.value,
      description: newTaskDescription.value
    })
  ])
  
  newTaskLabel.value = ''
  newTaskDescription.value = ''
  recurrenceType.value = 'none'
}

const addTaskAndClose = () => {
  addTask()
  if (addTaskModalRef.value) {
    addTaskModalRef.value.closeModal()
  }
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
    multipleTasksModalRef.value?.openModal()
  }
}

const selectTaskFromMultiple = (task) => {
  selectedTask.value = task
  multipleTasksModalRef.value?.closeModal()
  taskDetailsModalRef.value?.openModal()
}
</script>
