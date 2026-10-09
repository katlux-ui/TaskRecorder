<template lang="pug">
NuxtLayout
	KGrid(direction="column" align="stretch" flexChild=true)
		h1.task-recorder-heading.sr-only Task Recorder
		KTabs(:key="currentPresetKey" v-model="activeTab")
			KTabItem(title="Calendar" value="calendar")
				KGrid(direction="column" )
					KPanel.monthly-view(title="Monthly View")
						KCalendar(
							v-model="selectedDay",
							v-model:selectedDay="selectedDay",
							view="month",
							:viewCount="1",
							:day="selectedDay",
							:definedDays="definedDays",
							:markedDays="calendarMarkedDays",
							@dayClicked="dayClicked",
							:dayClicked="dayClicked"
						)
			KTabItem(title="Events" value="events")
				KGrid(direction="column" align="stretch")
					KGrid
						KTextbox(v-model="searchQuery" placeholder="Search tasks by name..." showClear)
						KButton(type="primary" @click="openAddTaskModal") Add Task
					KDatatable(
						:dataProvider="taskProvider"
						:visibleFields="['label', 'description', 'startDate']"
						:columnHeaders="{'label': 'Title', 'description': 'Description', 'startDate': 'Date'}"
						:rowActions="rowActions"
						:bulkActions="bulkActions"
						v-model:selectedRows="tableSelectedRows"
						v-model:selectAll="tableSelectAll"
						v-model:unselectedRows="tableUnselectedRows"
						selectAllScope="dataset"
						v-model:currentPage="tableCurrentPage"
						v-model:pageSize="tablePageSize"
						virtualScroll
						:itemHeight="40"
					)
			KTabItem(v-if="isDataEncrypted" title="Raw Encrypted Data" value="encrypted")
				KGrid(direction="column" align="stretch")
					KGrid
						KTextbox(v-model="rawSearchQuery" placeholder="Search raw encrypted tasks..." showClear)
						KButton(type="primary" @click="openAddTaskModal") Add Task
					KDatatable(
						:dataProvider="rawEncryptedProvider"
						:visibleFields="['label', 'description', 'startDate']"
						:columnHeaders="{'label': 'Title', 'description': 'Encrypted Ciphertext (Raw)', 'startDate': 'Date'}"
						:rowActions="rowActions"
						:bulkActions="bulkActions"
						v-model:selectedRows="rawTableSelectedRows"
						v-model:selectAll="rawTableSelectAll"
						v-model:unselectedRows="rawTableUnselectedRows"
						selectAllScope="dataset"
						v-model:currentPage="rawTableCurrentPage"
						v-model:pageSize="rawTablePageSize"
						virtualScroll
						:itemHeight="40"
					)

		//- Modals
		KModal(ref="addTaskModalRef" v-model="isAddTaskModalOpen" :opened="isAddTaskModalOpen" :closeModal="closeAddTaskModal" closeOnOutsideClick @close="closeAddTaskModal")
			template(#header)
				h3 {{ isEditing ? 'Edit Task' : 'Add New Task' }}
					span(v-if="isDataEncrypted" style="margin-left: 0.5rem; font-size: 0.85rem; color: var(--color-primary, #3b82f6); font-weight: normal;") 🔒 Encrypted
			template(#content)
				KGrid(direction="column" align="stretch" gap="0.8rem")
					KGrid()
						KDatePicker(
							v-model="pickerValue",
							v-model:maskedModel="pickerValue",
							v-model:day="selectedDay",
							v-model:isOpen="isDatePickerOpen",
							:dateSelected="updateSelectedDay",
							:calendarDay="selectedDay",
							:definedDays="definedDays",
							:calendarDefinedDays="definedDays",
							:markedDays="calendarMarkedDays",
							:calendarMarkedDays="calendarMarkedDays",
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

		KModal(ref="taskDetailsModalRef" v-model="isTaskDetailsModalOpen" :opened="isTaskDetailsModalOpen" :closeModal="closeTaskDetailsModal" closeOnOutsideClick @close="closeTaskDetailsModal")
			template(#header)
				h3 Task Details
			template(#content)
				KGrid(v-if="selectedTask" direction="column" gap="0.4rem")
					h4 {{ selectedTask.label }}
					p(v-if="selectedTask.startDate")
						strong Date / Repeat: 
						| {{ selectedTask.startDate }}
					p(v-if="selectedTask.isEncrypted")
						strong Encryption: 
						span 🔒 {{ selectedTask.encryptionAlg }} (Encrypted)
					p(v-if="selectedTask.isEncrypted")
						strong Decrypted Plaintext: 
						| {{ selectedTaskDecryptedDescription }}
					p(v-else-if="selectedTask.description")
						strong Description: 
						| {{ typeof selectedTask.description === 'string' ? selectedTask.description : selectedTaskDecryptedDescription }}
					p(v-if="selectedTask.ciphertext")
						strong Raw Ciphertext: 
						span(style="word-break: break-all; font-family: monospace; font-size: 0.85rem;") {{ selectedTask.ciphertext }}
					p(v-else-if="!selectedTask.description") No description provided.
			template(#footer)
				KGrid(justify="space-between" align="center")
					KButton(type="danger" @click="confirmRemoveFromDetails") Remove Task
					KButton(@click="closeTaskDetailsModal") Close

		KModal(ref="multipleTasksModalRef" v-model="isMultipleTasksModalOpen" :opened="isMultipleTasksModalOpen" :closeModal="closeMultipleTasksModal" closeOnOutsideClick @close="closeMultipleTasksModal")
			template(#header)
				h3 Select an Event for {{ formatDate(selectedDay) }}
			template(#content)
				KGrid(direction="column" align="stretch" gap="0.8rem")
					KGrid
						KTextbox(v-model="modalSearchQuery" placeholder="Search events for this date..." showClear)
					KDatatable(
						:dataProvider="taskProvider"
						:visibleFields="['label', 'description']"
						:columnHeaders="{'label': 'Title', 'description': 'Description'}"
						:rowActions="rowActions"
						:bulkActions="bulkActions"
						v-model:selectedRows="tableSelectedRows"
						v-model:selectAll="tableSelectAll"
						v-model:unselectedRows="tableUnselectedRows"
						selectAllScope="dataset"
						v-model:currentPage="tableCurrentPage"
						v-model:pageSize="tablePageSize"
						virtualScroll
						:itemHeight="40"
					)
						template(#cell-description="{ row, value }")
							span {{ typeof value === 'string' ? value : (value?.ciphertext || row.ciphertext || value) }}
			template(#footer)
				KGrid(justify="end")
					KButton(@click="closeMultipleTasksModal") Close

		KModal(ref="confirmDeleteModalRef" v-model="isConfirmDeleteModalOpen" :opened="isConfirmDeleteModalOpen" :closeModal="closeConfirmDeleteModal" closeOnOutsideClick @close="closeConfirmDeleteModal")
			template(#header)
				h3 Confirm Removal
			template(#content)
				p {{ deleteConfirmationMessage }}
			template(#footer)
				KGrid(justify="end" gap="0.5rem")
					KButton(@click="closeConfirmDeleteModal") Cancel
					KButton(type="danger" @click="executeRemove") Remove
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useTaskStore } from '../composables/useTaskStore'

let appConfig = null
try {
  if (typeof useAppConfig === 'function') {
    appConfig = useAppConfig()
  }
} catch {}
const currentPresetKey = computed(() => {
  return appConfig?.katluxToolkit?.activePreset ? JSON.stringify(appConfig.katluxToolkit.activePreset) : 'default'
})

const store = useTaskStore()

// Local modal template refs
const addTaskModalRef = ref(null)
const taskDetailsModalRef = ref(null)
const multipleTasksModalRef = ref(null)
const confirmDeleteModalRef = ref(null)

store.bindModalRefs({
  addTaskModalRef,
  taskDetailsModalRef,
  multipleTasksModalRef,
  confirmDeleteModalRef
})

// Destructure reactive state and methods from store for template and tests
const {
  definedDays,
  dayTaskMapping,
  dayTaskMap,
  recurringTasks,
  markedDays,
  calendarMarkedDays,
  selectedDay,
  newTaskLabel,
  newTaskDescription,
  recurrenceType,
  editingTask,
  isEditing,
  tasksPendingDelete,
  isBulkDeleteSelectAll,
  bulkDeleteExcludedRows,
  bulkDeleteFilter,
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
  tableUnselectedRows,
  tableCurrentPage,
  tablePageSize,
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
  selectTaskFromMultiple,
  isDataEncrypted,
  encryptionConfig,
  activeEncryptionProvider,
  decryptTask,
  selectedTaskDecryptedDescription,
  generateRecords,
  rawEncryptedProvider,
  rawSearchQuery,
  rawTableSelectedRows,
  rawTableSelectAll,
  rawTableUnselectedRows,
  rawTableCurrentPage,
  rawTablePageSize,
  modalSearchQuery,
  updateRawEncryptedFilter
} = store


watch([isMultipleTasksModalOpen, () => multipleTasksModalRef.value?.isOpen], ([isOpenStore, isOpenRef]) => {
  const isOpen = Boolean(isOpenStore || isOpenRef)
  if (!isOpen) {
    taskProvider.selectedRows = []
    taskProvider.selectAll = false
    tableSelectedRows.value = []
    tableSelectAll.value = false
    tableUnselectedRows.value = []
    if (currentDateFilter.value) {
      currentDateFilter.value = null
      updateProviderFilter()
    }
  }
})

onMounted(() => {
  initData()
})
</script>

<style scoped>
.form-label {
  font-size: 0.85rem;
  font-weight: 600;
}
.monthly-view{
	width: auto;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
</style>
