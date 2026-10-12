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
						:visibleFields="['label', 'resource', 'personName', 'startDate', 'endDate', 'description']"
						:columnHeaders="{'label': 'Title', 'resource': 'Team', 'personName': 'Assigned Person', 'startDate': 'Start Date', 'endDate': 'End Date', 'description': 'Description'}"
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
						template(#cell-resource="{ row, value }")
							span.resource-badge(:class="'badge-' + (value || row.resource || 'dev').replace(' ', '-')") {{ getResourceDisplayName(value || row.resource) }}
						template(#cell-personName="{ row, value }")
							span.person-badge 👤 {{ value || row.personName || 'Unassigned' }}
			KTabItem(title="Gantt" value="gantt")
				KGrid(direction="column" align="stretch" gap="1rem")
					KPanel(title="Project Gantt Schedule")
						template(#header)
							KGrid.gantt-header-grid(justify="space-between" align="center")
								h3.gantt-panel-title Project Gantt Schedule
								KGrid(align="center" gap="0.5rem" wrap="wrap")
									KButton(size="small" type="default" @click="setGanttRange('prev')") ◀ Prev Month
									KButton(size="small" type="default" @click="setGanttRange('current')") March 2026
									KButton(size="small" type="default" @click="setGanttRange('next')") Next Month ▶
									KButton(size="small" type="default" @click="setGanttRange('year')") Full Year
									KButton(size="small" :type="ganttSnapTo === 'hour' ? 'primary' : 'default'" @click="ganttSnapTo = ganttSnapTo === 'hour' ? 'day' : 'hour'") ⏱️ Snap: {{ ganttSnapTo === 'hour' ? 'Hourly' : 'Daily' }}
									KButton(size="small" type="primary" @click="openAddTaskModal") Add Task
						KGrid(direction="column" gap="0.75rem")
							KGrid(justify="space-between" align="center")
								KGrid.gantt-legend(gap="1rem" align="center")
									span.legend-title Resource Types:
									.legend-item(v-for="team in availableTeams" :key="team.id")
										span.legend-dot(:class="'dot-' + team.id.replace(' ', '-')")
										span.legend-label {{ team.name }}
								span.gantt-nav-hint 💡 Tree Gantt: Click ▶ to expand | Hourly Snapping | Ctrl+Scroll to Zoom | Drag to Pan
							.gantt-container
								KGantt(
									:key="'gantt-' + ganttDataVersion"
									ref="ganttRef"
									:dataProvider="ganttResourceProvider"
									:columns="ganttColumns"
									v-model:startingPoint="ganttStartDate"
									v-model:endingPoint="ganttEndDate"
									:startDate="ganttStartDate"
									:endDate="ganttEndDate"
									:taskMapping="ganttTaskMapping"
									:treeColumnIndex="0"
									resourceTypeField="type"
									taskTypeField="type"
									:editable="true"
									:snapTo="ganttSnapTo"
									mode="date"
									:viewportHeight="480"
									:itemHeight="45"
									virtualScroll
									@task-click="handleTaskClick"
									@task-dblclick="handleTaskDblClick"
									@task-contextmenu="handleTaskRightClick"
									@task-rightclick="handleTaskRightClick"
									@update:task="handleGanttTaskUpdate"
								)
			KTabItem(v-if="isDataEncrypted" title="Raw Encrypted Data" value="encrypted")
				KGrid(direction="column" align="stretch")
					KGrid
						KTextbox(v-model="rawSearchQuery" placeholder="Search raw encrypted tasks..." showClear)
						KButton(type="primary" @click="openAddTaskModal") Add Task
					KDatatable(
						:dataProvider="rawEncryptedProvider"
						:visibleFields="['label', 'resource', 'personName', 'startDate', 'endDate', 'description']"
						:columnHeaders="{'label': 'Title', 'resource': 'Team', 'personName': 'Assigned Person', 'startDate': 'Start Date', 'endDate': 'End Date', 'description': 'Encrypted Ciphertext (Raw)'}"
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
						template(#cell-resource="{ row, value }")
							span.resource-badge(:class="'badge-' + (value || row.resource || 'dev').replace(' ', '-')") {{ getResourceDisplayName(value || row.resource) }}
						template(#cell-personName="{ row, value }")
							span.person-badge 👤 {{ value || row.personName || 'Unassigned' }}

		//- Modals
		KModal(ref="addTaskModalRef" v-model="isAddTaskModalOpen" :opened="isAddTaskModalOpen" :closeModal="closeAddTaskModal" closeOnOutsideClick @close="closeAddTaskModal")
			template(#header)
				h3 {{ isEditing ? 'Edit Task' : 'Add New Task' }}
					span.encrypted-title-badge(v-if="isDataEncrypted") 🔒 Encrypted
			template(#content)
				KGrid(direction="column" align="stretch" gap="0.8rem")
					KGrid
						KTextbox(v-model="newTaskLabel", :placeholder="isEditing ? 'Task Title' : 'Task Title (e.g. Finish the project)'")
					
					KGrid(direction="column" gap="0.3rem")
						label.form-label Schedule & Dates (1 to 30 days)
						KGrid(gap="0.5rem" align="center")
							div.date-column
								label.field-sublabel Start Date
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
							div.date-column
								label.field-sublabel End Date
								KDatePicker(
									v-model="endDatePickerValue",
									v-model:maskedModel="endDatePickerValue",
									v-model:day="selectedEndDay",
									v-model:isOpen="isEndDatePickerOpen",
									:dateSelected="updateSelectedEndDay",
									:calendarDay="selectedEndDay",
									format="YYYY-MM-DD"
								)
						KGrid.duration-section(direction="column" gap="0.2rem")
							label.field-sublabel Duration: {{ newTaskDuration }} day{{ newTaskDuration !== 1 ? 's' : '' }} (1 to 30 days)
							KSlider(
								v-model="newTaskDuration",
								:min="1",
								:max="30",
								:step="1",
								:label="`${newTaskDuration} days`"
							)

					KGrid(direction="column" gap="0.3rem")
						label.form-label Assigned Resource / Team
						KGrid(gap="0.5rem")
							KButton(
								v-for="team in availableTeams"
								:key="team.id"
								size="small"
								:type="newTaskResource === team.id ? 'primary' : 'default'"
								@click="newTaskResource = team.id"
							)
								span.team-dot(:class="'dot-' + team.id.replace(' ', '-')")
								span {{ team.name }}

					KGrid(direction="column" gap="0.3rem")
						label.form-label Assigned Person
						KGrid(gap="0.4rem" wrap)
							KButton(
								v-for="person in availablePersonsForSelectedTeam"
								:key="person.id"
								size="small"
								:type="newTaskPersonId === person.id ? 'primary' : 'default'"
								@click="newTaskPersonId = person.id; newTaskPersonName = person.name"
							)
								span 👤 {{ person.name }}
								span.person-status-badge(v-if="isPersonBusy(person.id)") (Busy)
						p.conflict-notice(v-if="selectedPersonConflict") ⚠️ {{ newTaskPersonName }} is busy during these dates. A free teammate will be assigned or scheduled to avoid overlap.

					KTextarea(v-model="newTaskDescription", placeholder="Description (Some additional details...)")
					
					KGrid(direction="column" gap="0.3rem")
						label.form-label Recurrence Option
						KGrid(gap="0.5rem")
							KButton(
								size="small",
								:type="recurrenceType === 'none' ? 'primary' : 'default'",
								@click="recurrenceType = 'none'"
							) None (Single Event)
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

		KModal(ref="taskDetailsModalRef" v-model="isTaskDetailsModalOpen" :opened="isTaskDetailsModalOpen" :closeModal="closeTaskDetailsModal" closeOnOutsideClick @close="closeTaskDetailsModal" :title="activeTask?.title || activeTask?.label || 'Task Details'")
			template(#header)
				h3 {{ activeTask?.title || activeTask?.label || 'Task Details' }}
			template(#content)
				KGrid(v-if="selectedTask || activeTask" direction="column" gap="0.4rem")
					p(v-if="selectedTask?.id || activeTask?.id")
						strong Task ID: 
						| \#{{ selectedTask?.id || activeTask?.id }}
					h4 {{ selectedTask?.label || activeTask?.label || activeTask?.title }}
					p(v-if="activeRow?.name")
						strong Resource: 
						| {{ activeRow.name }}
					p(v-if="selectedTask?.resource || selectedTask?.resourceName")
						strong Resource / Team: 
						span.resource-badge(:class="'badge-' + (selectedTask.resource || '').replace(' ', '-')") {{ getResourceDisplayName(selectedTask.resource) }}
					p(v-if="selectedTask?.personName")
						strong Assigned Person: 
						span.person-badge 👤 {{ selectedTask.personName }}
					p(v-if="selectedTask?.startDate")
						strong Start Date: 
						| {{ selectedTask.startDate }}
					p(v-if="selectedTask?.endDate")
						strong End Date: 
						| {{ selectedTask.endDate }}
					p(v-if="selectedTask?.duration")
						strong Duration: 
						| {{ selectedTask.duration }} day{{ selectedTask.duration !== 1 ? 's' : '' }}
					p(v-if="selectedTask?.isEncrypted")
						strong Encryption: 
						span 🔒 {{ selectedTask.encryptionAlg }} (Encrypted)
					p(v-if="selectedTask?.isEncrypted")
						strong Decrypted Plaintext: 
						| {{ selectedTaskDecryptedDescription }}
					p(v-else-if="selectedTask?.description")
						strong Description: 
						| {{ typeof selectedTask.description === 'string' ? selectedTask.description : selectedTaskDecryptedDescription }}
					p(v-if="selectedTask?.ciphertext")
						strong Raw Ciphertext: 
						span.ciphertext-preview {{ selectedTask.ciphertext }}
					p(v-else-if="!selectedTask?.description") No description provided.
			template(#footer)
				KGrid(justify="space-between" align="center")
					KButton(type="danger" @click="confirmRemoveFromDetails") Remove Task
					KButton(@click="closeTaskDetailsModal") Close

		//- Custom Context Menu for Gantt tasks
		KContextMenu(v-model:isOpen="isContextMenuOpen" :x="menuPos.x" :y="menuPos.y")
			.gantt-context-menu
				.context-menu-header(v-if="activeTask")
					span.context-menu-title {{ activeTask.label || activeTask.title || 'Task' }}
				.context-menu-items
					KButton(size="small" type="default" @click="handleContextViewDetails") 👁️ View Details
					KButton(size="small" type="default" @click="handleContextEditTask") ✏️ Edit Task
					KButton(size="small" type="danger" @click="handleContextDeleteTask") 🗑️ Delete Task

		KModal(ref="multipleTasksModalRef" v-model="isMultipleTasksModalOpen" :opened="isMultipleTasksModalOpen" :closeModal="closeMultipleTasksModal" closeOnOutsideClick @close="closeMultipleTasksModal")
			template(#header)
				h3 Select an Event for {{ formatDate(selectedDay) }}
			template(#content)
				KGrid(direction="column" align="stretch" gap="0.8rem")
					KGrid
						KTextbox(v-model="modalSearchQuery" placeholder="Search events for this date..." showClear)
					KDatatable(
						:dataProvider="taskProvider"
						:visibleFields="['label', 'resource', 'personName', 'endDate', 'description']"
						:columnHeaders="{'label': 'Title', 'resource': 'Team', 'personName': 'Assigned Person', 'endDate': 'End Date', 'description': 'Description'}"
						:rowActions="rowActions"
						:bulkActions="bulkActions"
						v-model:selectedRows="modalTableSelectedRows"
						v-model:selectAll="modalTableSelectAll"
						v-model:unselectedRows="modalTableUnselectedRows"
						selectAllScope="dataset"
						v-model:currentPage="modalTableCurrentPage"
						v-model:pageSize="modalTablePageSize"
						virtualScroll
						:itemHeight="40"
					)
						template(#cell-resource="{ row, value }")
							span.resource-badge(:class="'badge-' + (value || row.resource || 'dev').replace(' ', '-')") {{ getResourceDisplayName(value || row.resource) }}
						template(#cell-personName="{ row, value }")
							span.person-badge 👤 {{ value || row.personName || 'Unassigned' }}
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
const ganttRef = ref(null)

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
  modalTableSelectedRows,
  modalTableSelectAll,
  modalTableUnselectedRows,
  modalTableCurrentPage,
  modalTablePageSize,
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
  updateRawEncryptedFilter,
  TEAMS,
  availableTeams,
  newTaskDuration,
  newTaskEndDate,
  newTaskResource,
  selectedEndDay,
  isEndDatePickerOpen,
  endDatePickerValue,
  updateSelectedEndDay,
  ganttDataVersion,
  ganttResourceProvider,
  ganttColumns,
  ganttStartDate,
  ganttEndDate,
  ganttSnapTo,
  ganttTaskMapping,
  updateGanttData,
  handleGanttTaskUpdate,
  setGanttRange,
  getDurationInDays,
  addDaysToDate,
  parseDateString,
  activePersons,
  availablePersonsForSelectedTeam,
  newTaskPersonId,
  newTaskPersonName,
  ensurePersonsForCount,
  addCustomPerson,
  resetPersons,
  getScaledPeopleCount,
  BASE_PERSONS,
  hasTaskOverlap,
  getConflictingTask,
  findAvailablePersonInTeam,
  ensureAvailablePersonInTeam,
  findNextAvailableSlot,
  isPersonBusy,
  selectedPersonConflict,
  selectedGanttTask,
  activeTask,
  activeRow,
  isContextMenuOpen,
  menuPos,
  isGanttContextMenuOpen,
  ganttContextMenuPos,
  handleTaskClick,
  handleTaskDblClick,
  handleTaskRightClick,
  handleGanttTaskClick,
  handleGanttTaskDblClick,
  handleGanttTaskContextMenu,
  handleContextViewDetails,
  handleContextEditTask,
  handleContextDeleteTask
} = store

const getResourceDisplayName = (res) => {
  const found = availableTeams.find(t => t.id === res)
  return found ? found.name : (res || 'Developers')
}

watch([isMultipleTasksModalOpen, () => multipleTasksModalRef.value?.isOpen], ([isOpenStore, isOpenRef]) => {
  const isOpen = Boolean(isOpenStore || isOpenRef)
  if (!isOpen) {
    modalTableSelectedRows.value = []
    modalTableSelectAll.value = false
    modalTableUnselectedRows.value = []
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
.monthly-view {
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
.gantt-container {
  width: 100%;
  height: 500px;
  min-height: 450px;
}
.gantt-panel-title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
}
.gantt-legend {
  padding: 0.4rem 0.8rem;
  background: var(--surface-secondary, rgba(0, 0, 0, 0.03));
  border-radius: var(--border-radius-md, 6px);
  margin-bottom: 0.5rem;
}
.legend-title {
  font-size: 0.82rem;
  font-weight: 600;
}
.legend-item {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}
.legend-dot, .team-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  margin-right: 4px;
}
.legend-label {
  font-size: 0.8rem;
  color: var(--font-color-secondary, #666);
}
.field-sublabel {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--font-color-secondary, #555);
  margin-bottom: 0.2rem;
  display: block;
}
.resource-badge {
  display: inline-block;
  padding: 2px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 12px;
  line-height: 1.3;
}
.badge-devops {
  background-color: rgba(59, 130, 246, 0.15);
  color: var(--color-primary, #3b82f6);
  border: 1px solid rgba(59, 130, 246, 0.3);
}
.badge-developers {
  background-color: rgba(16, 185, 129, 0.15);
  color: var(--color-success, #10b981);
  border: 1px solid rgba(16, 185, 129, 0.3);
}
.badge-qa {
  background-color: rgba(245, 158, 11, 0.15);
  color: var(--color-warning, #d97706);
  border: 1px solid rgba(245, 158, 11, 0.3);
}
.badge-db-admins {
  background-color: rgba(239, 68, 68, 0.15);
  color: var(--color-danger, #ef4444);
  border: 1px solid rgba(239, 68, 68, 0.3);
}
.dot-devops {
  background-color: var(--color-primary, #3b82f6);
}
.dot-developers {
  background-color: var(--color-success, #10b981);
}
.dot-qa {
  background-color: var(--color-warning, #f59e0b);
}
.dot-db-admins {
  background-color: var(--color-danger, #ef4444);
}
.person-badge {
  display: inline-block;
  padding: 2px 8px;
  font-size: 0.75rem;
  font-weight: 500;
  border-radius: var(--border-radius-sm, 4px);
  background: var(--surface-tertiary, rgba(0, 0, 0, 0.05));
  color: var(--font-color, inherit);
  border: 1px solid var(--border-color, rgba(0, 0, 0, 0.1));
}
.encrypted-title-badge {
  margin-left: 0.5rem;
  font-size: 0.85rem;
  color: var(--color-primary, #3b82f6);
  font-weight: normal;
}
.date-column {
  flex: 1;
}
.duration-section {
  margin-top: 0.25rem;
}
.ciphertext-preview {
  word-break: break-all;
  font-family: monospace;
  font-size: 0.85rem;
}
.gantt-nav-hint {
  font-size: 0.8rem;
  color: var(--font-color-secondary, #666);
}
.conflict-notice {
  font-size: 0.78rem;
  color: var(--color-warning, #d97706);
  margin: 0.2rem 0 0 0;
  line-height: 1.3;
}
.person-status-badge {
  font-size: 0.7rem;
  color: var(--color-warning, #d97706);
  margin-left: 0.25rem;
  font-weight: normal;
}
.gantt-context-menu {
  display: flex;
  flex-direction: column;
  padding: 0.5rem;
  min-width: 160px;
  gap: 0.4rem;
}
.context-menu-header {
  padding: 0.25rem 0.5rem;
  border-bottom: 1px solid var(--border-color, rgba(0, 0, 0, 0.1));
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--font-color-secondary, #666);
}
.context-menu-title {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.context-menu-items {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
</style>
