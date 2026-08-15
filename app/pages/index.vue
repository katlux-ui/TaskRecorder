<template lang="pug">
NuxtLayout
	KGrid(align="stretch" flexChild=true)
		//- Left side: Task Entry Form
		KPanel(title="Add New Task")
			KGrid(direction="column" align="stretch")
				KDatePicker(
				v-model:maskedModel="pickerValue",
				:dateSelected="updateSelectedDay",
				:calendarDay="selectedDay",
				:calendarDefinedDays="definedDays",
				format="YYYY-MM-DD"
				)
				KTextbox(v-model="newTaskLabel", placeholder="Task Title (e.g. Finish the project)")
				KTextarea(v-model="newTaskDescription", placeholder="Description (Some additional details...)")
				KButton(type="primary", size="medium" @click="addTask") Add Task
		//- Right side: Calendar & Events
		KGrid(align="stretch" flexChild=true)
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
			//- Bottom section: List of Events for the selected day
			KPanel(title="Tasks for Today")
				div(v-if="filteredTasks.length === 0")
					p No tasks for the selected date.
				KGrid(v-else direction="column")
					KGrid(v-for="task in filteredTasks" :key="task.label")
						KGrid(direction="column")
							h3 {{ task.label }}
							p {{ task.description }}
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// 1. Define custom styled recurring days (e.g. Weekends)
const definedDays = [
  {
    date: {
      //startDate: '2025-01-01',
      //endDate: '2025-12-31',
      recurringRules: [{ unit: 'month', daysOfWeek: ['Sat', 'Sun'], unitOccuranceStartIndex: 0 }]
    },
    dayStyle: { isOffday: true, isUnderlined: true, isDisabled: true }
  }
]

// 2. Highlight specific events or dates
const markedDays = ref([
  {
    date: { recurringRules: [{ unit: 'year', daysOfYear: [{ month: 1, day: 30 }] }] },
    type: 'error',
    label: 'My Birthday',
    description: 'This is my birthday'
  }
])

const selectedDay = ref(new Date(2026, 2, 28)) // March 28, 2026 (local time)
selectedDay.value.setHours(0, 0, 0, 0)
const newTaskLabel = ref('')
const newTaskDescription = ref('')

const formatDate = (date) => {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const pickerValue = computed({
  get: () => formatDate(selectedDay.value),
  set: (val) => updateSelectedDay(val)
})

const filteredTasks = computed(() => {
  const currentStr = formatDate(selectedDay.value)
  return markedDays.value.filter(d => {
    // 1. Direct date match
    if (d.date.startDate === currentStr) return true
    
    // 2. Recurring year match (Birthdays etc)
    if (d.date.recurringRules && d.date.recurringRules[0].unit === 'year') {
      const rule = d.date.recurringRules[0]
      if (rule.daysOfYear && rule.daysOfYear.length > 0) {
        const birthday = rule.daysOfYear[0]
        const birthdayStr = `-${String(birthday.month).padStart(2, '0')}-${String(birthday.day).padStart(2, '0')}`
        return currentStr.endsWith(birthdayStr)
      }
    }
    
    return false
  })
})

const addTask = () => {
  if (!newTaskLabel.value || newTaskLabel.value.trim() === '') return
  
  // Keep a small delay to ensure any very-last-millisecond events are processed
  setTimeout(() => {
    const dateStr = formatDate(selectedDay.value)
    console.log('addTask: Final recording date is', dateStr)
    
    markedDays.value = [
      ...markedDays.value,
      {
        date: { startDate: dateStr, endDate: dateStr },
        type: 'success',
        label: newTaskLabel.value,
        description: newTaskDescription.value
      }
    ]
    
    newTaskLabel.value = ''
    newTaskDescription.value = ''
  }, 100)
}

watch(selectedDay, (newVal, oldVal) => {
  console.log(`selectedDay changed: ${oldVal} -> ${newVal}`)
})

const updateSelectedDay = (val) => {
  console.log('updateSelectedDay received:', val)
  if (!val) return
  
  // If val is an Event object, extract the value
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
}
</script>
