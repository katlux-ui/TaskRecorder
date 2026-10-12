import { Buffer } from 'buffer'
if (typeof globalThis !== 'undefined' && !(globalThis as any).Buffer) {
	; (globalThis as any).Buffer = Buffer
}
if (typeof window !== 'undefined' && !(window as any).Buffer) {
	; (window as any).Buffer = Buffer
}

import { ref, shallowRef, computed, watch, type Ref } from 'vue'
import {
	CFlatClientDataProvider,
	CTreeClientDataProvider,
	EDataFilterOperator,
	createEncryptionProvider,
	type IProviderEncryptionOptions
} from '@katlux/providers'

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

export const calendarMarkedDays = shallowRef<readonly any[]>([])
let rawEncryptedItems: any[] = []

export const buildCalendarMarkedDays = (): any[] => {
	const result: any[] = [...recurringTasks]
	for (const dateKey in dayTaskMapping) {
		const tasks = dayTaskMapping[dateKey]
		if (tasks && tasks.length > 0) {
			result.push(tasks[0])
		}
	}
	return result
}

export const rebuildDayTaskMap = (items: readonly any[] = markedDays.value || []) => {
	for (const key in dayTaskMapping) {
		delete dayTaskMapping[key]
	}
	recurringTasks.length = 0

	for (let i = 0; i < items.length; i++) {
		registerDayTask(items[i], dayTaskMapping)
	}
	calendarMarkedDays.value = Object.freeze(buildCalendarMarkedDays())
}

export type TTaskResource = 'devops' | 'developers' | 'qa' | 'db admins'

export interface IResourceInfo {
	id: TTaskResource
	name: string
	color: string
}

export const TEAMS: IResourceInfo[] = [
	{ id: 'devops', name: 'DevOps', color: 'var(--color-primary, #3b82f6)' },
	{ id: 'developers', name: 'Developers', color: 'var(--color-success, #10b981)' },
	{ id: 'qa', name: 'QA', color: 'var(--color-warning, #f59e0b)' },
	{ id: 'db admins', name: 'DB Admins', color: 'var(--color-danger, #ef4444)' }
]
export const availableTeams = TEAMS

export interface IPerson {
	id: string
	name: string
	parentId: TTaskResource
	resourceType: TTaskResource
	role: string
}

export const FIRST_NAMES = [
	'Alex', 'Sarah', 'David', 'Elena', 'Lucas', 'Maya', 'Liam', 'Priya',
	'Carlos', 'Zoe', 'Marcus', 'Emma', 'Oliver', 'Sophia', 'Noah', 'Ava',
	'Ethan', 'Isabella', 'Mason', 'Mia', 'James', 'Harper', 'Benjamin', 'Evelyn',
	'Daniel', 'Abigail', 'Logan', 'Emily', 'Alexander', 'Elizabeth', 'Jack', 'Chloe'
]

export const LAST_NAMES = [
	'Rivera', 'Chen', 'Kim', 'Rostova', 'Silva', 'Patel', "O'Connor", 'Sharma',
	'Gomez', 'Miller', 'Vance', 'Watson', 'Bennett', 'Kowalski', 'Tanaka', 'Muller',
	'Dupont', 'Santos', 'Johansson', 'Nakamura', 'Novak', 'Alvarez', 'Fischer', 'Rossi'
]

export const BASE_PERSONS: IPerson[] = [
	{ id: 'person-devops-1', name: 'Alex Rivera', parentId: 'devops', resourceType: 'devops', role: 'DevOps Lead' },
	{ id: 'person-devops-2', name: 'Marcus Vance', parentId: 'devops', resourceType: 'devops', role: 'SRE Specialist' },
	{ id: 'person-dev-1', name: 'Sarah Chen', parentId: 'developers', resourceType: 'developers', role: 'Senior Engineer' },
	{ id: 'person-dev-2', name: 'Lucas Silva', parentId: 'developers', resourceType: 'developers', role: 'Full Stack Dev' },
	{ id: 'person-dev-3', name: 'Maya Patel', parentId: 'developers', resourceType: 'developers', role: 'Frontend Engineer' },
	{ id: 'person-qa-1', name: 'David Kim', parentId: 'qa', resourceType: 'qa', role: 'QA Lead' },
	{ id: 'person-qa-2', name: 'Priya Sharma', parentId: 'qa', resourceType: 'qa', role: 'Test Automation' },
	{ id: 'person-db-1', name: 'Elena Rostova', parentId: 'db admins', resourceType: 'db admins', role: 'Principal DBA' },
	{ id: 'person-db-2', name: 'Carlos Gomez', parentId: 'db admins', resourceType: 'db admins', role: 'Database Engineer' }
]

export const activePersons = ref<IPerson[]>([...BASE_PERSONS])

export const resetPersons = () => {
	activePersons.value = [...BASE_PERSONS]
	return activePersons.value
}

export const getScaledPeopleCount = (taskCount: number): number => {
	if (taskCount <= 10) return BASE_PERSONS.length
	if (taskCount <= 50) return 16
	if (taskCount <= 200) return 28
	if (taskCount <= 1000) return 40
	return Math.min(100, Math.max(9, Math.round(Math.sqrt(taskCount) * 1.5)))
}

export const ensurePersonsForCount = (taskCount: number): IPerson[] => {
	const targetCount = getScaledPeopleCount(taskCount)
	if (activePersons.value.length >= targetCount) {
		return activePersons.value
	}
	const teamIds: TTaskResource[] = ['devops', 'developers', 'qa', 'db admins']
	const roles: Record<TTaskResource, string[]> = {
		devops: ['Cloud Architect', 'DevOps Specialist', 'Infrastructure Engineer', 'SRE'],
		developers: ['Backend Dev', 'Frontend Dev', 'Fullstack Engineer', 'Mobile Dev', 'Core Engineer'],
		qa: ['QA Engineer', 'Automation Lead', 'Performance Tester', 'Security Tester'],
		'db admins': ['Database Architect', 'DBA Specialist', 'Data Reliability Engineer', 'Performance DBA']
	}

	const existing = [...activePersons.value]
	let nextIdx = existing.length + 1
	while (existing.length < targetCount) {
		const teamId = teamIds[existing.length % teamIds.length]
		const fn = FIRST_NAMES[(existing.length * 3 + 7) % FIRST_NAMES.length]
		const ln = LAST_NAMES[(existing.length * 5 + 11) % LAST_NAMES.length]
		const roleList = roles[teamId]
		const role = roleList[existing.length % roleList.length]
		existing.push({
			id: `person-${teamId.replace(' ', '-')}-${nextIdx}`,
			name: `${fn} ${ln}`,
			parentId: teamId,
			resourceType: teamId,
			role
		})
		nextIdx++
	}
	activePersons.value = existing
	return existing
}

export const addCustomPerson = (name: string, team: TTaskResource = 'developers'): IPerson => {
	const trimmed = name.trim()
	if (!trimmed) {
		return activePersons.value[0]
	}
	const existing = activePersons.value.find(p => p.name.toLowerCase() === trimmed.toLowerCase())
	if (existing) {
		return existing
	}
	const newPerson: IPerson = {
		id: `person-${team.replace(' ', '-')}-${Date.now()}`,
		name: trimmed,
		parentId: team,
		resourceType: team,
		role: 'Specialist'
	}
	activePersons.value.push(newPerson)
	return newPerson
}

export const parseDateString = (str: string): Date | null => {
	if (!str) return null
	const parts = str.split('-')
	if (parts.length === 3) {
		const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]))
		d.setHours(0, 0, 0, 0)
		return d
	}
	return null
}

export const addDaysToDate = (startDate: Date | string, days: number): string => {
	const d = typeof startDate === 'string' ? parseDateString(startDate) : new Date(startDate)
	if (!d) return ''
	d.setDate(d.getDate() + days)
	return formatDate(d)
}

export const getDurationInDays = (startDate: Date | string, endDate: Date | string): number => {
	const s = typeof startDate === 'string' ? parseDateString(startDate) : new Date(startDate)
	const e = typeof endDate === 'string' ? parseDateString(endDate) : new Date(endDate)
	if (!s || !e) return 1
	const diffMs = e.getTime() - s.getTime()
	const days = Math.round(diffMs / (24 * 60 * 60 * 1000))
	return Math.max(1, Math.min(30, days || 1))
}

export const generateRandomEvents = (count = 1000000, mapping: Record<string, any[]> = dayTaskMapping) => {
	const types = ['success', 'warning', 'error', 'info']
	const titles = ['Review project spec', 'Meeting with team', 'Deploy update', 'System backup', 'Code review', 'Database maintenance', 'Client sync', 'Bug triage']
	const results = new Array(count)

	const people = ensurePersonsForCount(count)

	// Sequential non-overlapping timeline tracking per person
	const personNextMs = new Array(people.length)
	for (let p = 0; p < people.length; p++) {
		const person = people[p]
		if (person.id === 'person-dev-1') {
			// Sarah Chen has the birthday task Jan 30 - Feb 5, 2026
			personNextMs[p] = new Date(2026, 1, 6).getTime()
		} else {
			// Stagger start dates across January 2026
			const staggerDay = 2 + (p % 25)
			personNextMs[p] = new Date(2026, 0, staggerDay).getTime()
		}
	}

	for (let i = 0; i < count; i++) {
		const pIdx = i % people.length
		const person = people[pIdx]
		const resource = person.parentId
		const resourceObj = TEAMS.find(t => t.id === resource) || TEAMS[1]

		const durationDays = (i % 30) + 1
		const startMs = personNextMs[pIdx]
		const endMs = startMs + durationDays * 86400000

		// Advance cursor: 1 day after end date + small gap (0..2 days)
		const gapDays = (i % 3)
		personNextMs[pIdx] = endMs + (1 + gapDays) * 86400000

		const startD = new Date(startMs)
		const endD = new Date(endMs)
		const dateStr = formatDate(startD)
		const endDateStr = formatDate(endD)

		const event = Object.freeze({
			id: i + 1,
			date: { startDate: dateStr, endDate: endDateStr },
			startDate: dateStr,
			endDate: endDateStr,
			duration: durationDays,
			resource,
			resourceName: resourceObj.name,
			personId: person.id,
			personName: person.name,
			color: resourceObj.color,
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
export const newTaskDuration = ref(7)
export const newTaskEndDate = ref('2026-04-04')
export const newTaskResource = ref<TTaskResource>('developers')
export const newTaskPersonId = ref('person-dev-1')
export const newTaskPersonName = ref('Sarah Chen')

export const availablePersonsForSelectedTeam = computed(() => {
	const team = newTaskResource.value || 'developers'
	return activePersons.value.filter(p => p.parentId === team)
})

export const selectedEndDay = ref(new Date(2026, 3, 4))
export const isEndDatePickerOpen = ref(false)

const editingTask = ref<any>(null)
const isEditing = computed(() => editingTask.value !== null)

const tasksPendingDelete = ref<any[]>([])
export const isBulkDeleteSelectAll = ref(false)
export const bulkDeleteExcludedRows = ref<any[]>([])
export const bulkDeleteFilter = ref<any>(null)
const deleteConfirmationMessage = ref('')
const selectedTask = ref<any>(null)
const tasksForClickedDate = ref<any[]>([])

export const hasTaskOverlap = (
	personId: string,
	startDateStr: string,
	endDateStr: string,
	excludeTaskId?: any
): boolean => {
	if (!personId || !startDateStr || !endDateStr) return false
	const allTasks = (markedDays.value || []) as any[]
	for (let i = 0; i < allTasks.length; i++) {
		const t = allTasks[i]
		if (!t || (excludeTaskId !== undefined && t.id === excludeTaskId)) continue
		if (t.personId !== personId) continue

		const tStart = t.startDate && !t.startDate.startsWith('Recurring')
			? t.startDate
			: (t.date?.startDate || '2026-01-30')
		const tEnd = t.endDate || (t.date?.endDate) || addDaysToDate(tStart, t.duration || 7)

		if (startDateStr < tEnd && tStart < endDateStr) {
			return true
		}
	}
	return false
}

export const getConflictingTask = (
	personId: string,
	startDateStr: string,
	endDateStr: string,
	excludeTaskId?: any
): any | null => {
	if (!personId || !startDateStr || !endDateStr) return null
	const allTasks = (markedDays.value || []) as any[]
	for (let i = 0; i < allTasks.length; i++) {
		const t = allTasks[i]
		if (!t || (excludeTaskId !== undefined && t.id === excludeTaskId)) continue
		if (t.personId !== personId) continue

		const tStart = t.startDate && !t.startDate.startsWith('Recurring')
			? t.startDate
			: (t.date?.startDate || '2026-01-30')
		const tEnd = t.endDate || (t.date?.endDate) || addDaysToDate(tStart, t.duration || 7)

		if (startDateStr < tEnd && tStart < endDateStr) {
			return t
		}
	}
	return null
}

export const findAvailablePersonInTeam = (
	teamId: TTaskResource,
	startDateStr: string,
	endDateStr: string,
	excludeTaskId?: any
): IPerson | null => {
	const teamPersons = activePersons.value.filter(p => p.parentId === teamId)
	for (let i = 0; i < teamPersons.length; i++) {
		const person = teamPersons[i]
		if (!hasTaskOverlap(person.id, startDateStr, endDateStr, excludeTaskId)) {
			return person
		}
	}
	return null
}

export const ensureAvailablePersonInTeam = (
	teamId: TTaskResource,
	startDateStr: string,
	endDateStr: string,
	excludeTaskId?: any
): IPerson => {
	const freePerson = findAvailablePersonInTeam(teamId, startDateStr, endDateStr, excludeTaskId)
	if (freePerson) return freePerson

	// Scale people count dynamically by adding a new team member
	const newPersonIndex = activePersons.value.length + 1
	const fn = FIRST_NAMES[(newPersonIndex * 3 + 7) % FIRST_NAMES.length]
	const ln = LAST_NAMES[(newPersonIndex * 5 + 11) % LAST_NAMES.length]
	const roles: Record<TTaskResource, string[]> = {
		devops: ['Cloud Architect', 'DevOps Specialist', 'Infrastructure Engineer', 'SRE'],
		developers: ['Backend Dev', 'Frontend Dev', 'Fullstack Engineer', 'Mobile Dev', 'Core Engineer'],
		qa: ['QA Engineer', 'Automation Lead', 'Performance Tester', 'Security Tester'],
		'db admins': ['Database Architect', 'DBA Specialist', 'Data Reliability Engineer', 'Performance DBA']
	}
	const roleList = roles[teamId] || ['Engineer']
	const role = roleList[newPersonIndex % roleList.length]
	const createdPerson: IPerson = {
		id: `person-${teamId.replace(' ', '-')}-${newPersonIndex}`,
		name: `${fn} ${ln}`,
		parentId: teamId,
		resourceType: teamId,
		role
	}
	activePersons.value = [...activePersons.value, createdPerson]
	return createdPerson
}

export const findNextAvailableSlot = (
	personId: string,
	desiredStartDate: string,
	durationDays: number,
	excludeTaskId?: any
): { startDate: string; endDate: string } => {
	let currentStart = desiredStartDate
	let currentEnd = addDaysToDate(currentStart, durationDays)
	let conflict = getConflictingTask(personId, currentStart, currentEnd, excludeTaskId)
	let attempts = 0

	while (conflict && attempts < 100) {
		const conflictEnd = conflict.endDate || (conflict.date?.endDate) || addDaysToDate(conflict.startDate, conflict.duration || 7)
		currentStart = addDaysToDate(conflictEnd, 1)
		currentEnd = addDaysToDate(currentStart, durationDays)
		conflict = getConflictingTask(personId, currentStart, currentEnd, excludeTaskId)
		attempts++
	}

	return { startDate: currentStart, endDate: currentEnd }
}

export const isPersonBusy = (personId: string, startDate?: string, endDate?: string): boolean => {
	const startStr = startDate || formatDate(selectedDay.value)
	const endStr = endDate || newTaskEndDate.value || addDaysToDate(startStr, newTaskDuration.value)
	return hasTaskOverlap(personId, startStr, endStr, editingTask.value?.id)
}

export const selectedPersonConflict = computed(() => {
	if (!newTaskPersonId.value) return null
	const startStr = formatDate(selectedDay.value)
	const endStr = newTaskEndDate.value || addDaysToDate(startStr, newTaskDuration.value)
	return getConflictingTask(newTaskPersonId.value, startStr, endStr, editingTask.value?.id)
})


export const taskProvider = new CFlatClientDataProvider()
export const rawEncryptedProvider = new CFlatClientDataProvider()
export const ganttDataVersion = ref(0)
export const ganttResourceProvider = new CTreeClientDataProvider({
	idKey: 'id',
	parentKey: 'parentId',
	expandedByDefault: true,
	pageSize: 0
})
export const ganttColumns = [
	{ field: 'name', header: 'Resource / Team', width: '220px' }
]
export const ganttStartDate = ref('2026-01-01')
export const ganttEndDate = ref('2026-12-31')
export const ganttSnapTo = ref<'hour' | 'day'>('hour')
export const ganttTaskMapping = {
	tasksField: 'tasks',
	startDate: 'startDate',
	endDate: 'endDate',
	title: 'label',
	color: 'color',
	taskTypeField: 'type'
}

const searchQuery = ref('')
const currentDateFilter = ref<string | null>(null)
export const modalSearchQuery = ref('')
export const rawSearchQuery = ref('')
export const rawTableCurrentPage = ref(1)
export const rawTablePageSize = ref(10)
export const rawTableSelectedRows = ref<any[]>([])
export const rawTableSelectAll = ref(false)
export const rawTableUnselectedRows = ref<any[]>([])

// Two-way bound persistent component states
export const activeTab = ref<'calendar' | 'events' | 'gantt' | 'encrypted'>('calendar')
export const isAddTaskModalOpen = ref(false)
export const isTaskDetailsModalOpen = ref(false)
export const isMultipleTasksModalOpen = ref(false)
export const isConfirmDeleteModalOpen = ref(false)
export const isDatePickerOpen = ref(false)
export const tableSelectedRows = ref<any[]>([])
export const tableSelectAll = ref(false)
export const tableUnselectedRows = ref<any[]>([])
export const tableCurrentPage = ref(1)
export const tablePageSize = ref(10)

export const modalTableSelectedRows = ref<any[]>([])
export const modalTableSelectAll = ref(false)
export const modalTableUnselectedRows = ref<any[]>([])
export const modalTableCurrentPage = ref(1)
export const modalTablePageSize = ref(10)

export interface IEncryptionConfig {
	enabled: boolean
	algorithm: string
	key: string
}

export const isDataEncrypted = ref(false)
export const isGenerating = ref(false)
export const generationProgress = ref(0)
export const generationStatus = ref('')
export const encryptionConfig = ref<IEncryptionConfig>({
	enabled: false,
	algorithm: 'AES-GCM',
	key: 'katlux-default-test-key-2026'
})
export const activeEncryptionProvider = shallowRef<any>(null)

export const selectedTaskDecryptedDescription = ref('')

export const EncryptedTaskPrototype = {
	get ciphertext() {
		return (this as any)._ciphertext || (this as any).encryptedPayload?.ciphertext || (this as any).description?.ciphertext || ''
	},
	set ciphertext(val: string) {
		(this as any)._ciphertext = val
	}
}

export const RawEncryptedTaskPrototype = {
	get ciphertext() {
		return (this as any)._ciphertext || (this as any).description || (this as any).encryptedPayload?.ciphertext || ''
	},
	set ciphertext(val: string) {
		(this as any)._ciphertext = val
	}
}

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
	const modalQuery = modalSearchQuery.value ? modalSearchQuery.value.trim() : ''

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

	const modalSearchFilter = (isModalOpen && modalQuery)
		? {
			operator: EDataFilterOperator.Or,
			active: true,
			field: [
				{ operator: EDataFilterOperator.In, field: { label: modalQuery }, active: true },
				{ operator: EDataFilterOperator.In, field: { description: modalQuery }, active: true }
			]
		}
		: null

	const filterParts: any[] = []
	if (searchFilter) filterParts.push(searchFilter)
	if (dateFilter) filterParts.push(dateFilter)
	if (modalSearchFilter) filterParts.push(modalSearchFilter)

	if (filterParts.length === 0) {
		taskProvider.setFilter(null, true)
	} else if (filterParts.length === 1) {
		taskProvider.setFilter(filterParts[0], true)
	} else {
		taskProvider.setFilter({
			operator: EDataFilterOperator.And,
			active: true,
			field: filterParts
		}, true)
	}

	taskProvider.cancelPending()
	taskProvider.loadPageData()
}

// Set up raw encrypted provider filter (without decryption parameters)
export const updateRawEncryptedFilter = () => {
	const query = rawSearchQuery.value ? rawSearchQuery.value.trim() : ''

	const searchFilter = query
		? {
			operator: EDataFilterOperator.Or,
			active: true,
			field: [
				{ operator: EDataFilterOperator.In, field: { label: query }, active: true },
				{ operator: EDataFilterOperator.In, field: { description: query }, active: true }
			]
		}
		: null

	if (!searchFilter) {
		rawEncryptedProvider.setFilter(null, true)
	} else {
		rawEncryptedProvider.setFilter(searchFilter, true)
	}

	rawEncryptedProvider.cancelPending()
	rawEncryptedProvider.loadPageData()
}

export const updateGanttData = () => {
	const allItems = (markedDays.value || []) as any[]
	ensurePersonsForCount(allItems.length)

	const personTasks: Record<string, any[]> = {}
	for (const p of activePersons.value) {
		personTasks[p.id] = []
	}
	const maxTasksPerResource = 300

	for (let i = 0; i < allItems.length; i++) {
		const item = allItems[i]
		if (!item) continue
		const res: TTaskResource = (item.resource || 'developers') as TTaskResource

		let pId = item.personId
		if (!pId || !personTasks[pId]) {
			const teamPerson = activePersons.value.find(p => p.parentId === res) || activePersons.value[0]
			pId = teamPerson ? teamPerson.id : activePersons.value[0].id
		}

		if (personTasks[pId] && personTasks[pId].length >= maxTasksPerResource) continue

		const startStr = item.startDate && item.startDate !== 'Recurring (year)' && item.startDate !== 'Recurring (month)'
			? item.startDate
			: (item.date?.startDate || '2026-01-30')
		const endStr = item.endDate || (item.date?.endDate) || addDaysToDate(startStr, item.duration || 7)

		const taskItem = {
			...item,
			id: item.id,
			title: item.label,
			label: item.label,
			startDate: startStr,
			endDate: endStr,
			color: item.color || (TEAMS.find(t => t.id === res)?.color || 'var(--color-primary, #3b82f6)'),
			resource: res,
			personId: pId,
			type: res
		}

		if (personTasks[pId]) {
			personTasks[pId].push(taskItem)
		}
	}

	// 1. Root Rows: Resource Types (Teams) with parentId: null
	const teamRows = TEAMS.map(team => ({
		id: team.id,
		name: team.name,
		type: 'team',
		resource: team.id,
		resourceType: team.id,
		color: team.color,
		parentId: null,
		tasks: []
	}))

	// 2. Child Rows: Persons with parentId matching their team.id
	const personRows = activePersons.value.map(person => {
		const teamObj = TEAMS.find(t => t.id === person.parentId) || TEAMS[1]
		const pTasks = (personTasks[person.id] || []).sort((a, b) => a.startDate.localeCompare(b.startDate))
		return {
			id: person.id,
			name: person.name,
			type: 'person',
			role: person.role,
			resource: person.parentId,
			resourceType: person.resourceType,
			parentId: person.parentId,
			color: teamObj.color,
			tasks: pTasks
		}
	})

	const allTreeRows = [...teamRows, ...personRows]
	ganttResourceProvider.setData(allTreeRows)
	ganttDataVersion.value++
}

export const setGanttRange = (range: 'prev' | 'current' | 'next' | 'year') => {
	if (range === 'prev') {
		ganttStartDate.value = '2026-02-01'
		ganttEndDate.value = '2026-02-28'
	} else if (range === 'current') {
		ganttStartDate.value = '2026-03-01'
		ganttEndDate.value = '2026-03-31'
	} else if (range === 'next') {
		ganttStartDate.value = '2026-04-01'
		ganttEndDate.value = '2026-04-30'
	} else if (range === 'year') {
		ganttStartDate.value = '2026-01-01'
		ganttEndDate.value = '2026-12-31'
	}
}

export const handleGanttTaskUpdate = (payload: { task: any; sourceRow: any; targetRow?: any }) => {
	if (!payload || !payload.task) return
	const { task, targetRow } = payload

	let startStr = ''
	if (typeof task.startDate === 'number') {
		startStr = formatDate(new Date(task.startDate))
	} else if (typeof task.startDate === 'string') {
		startStr = task.startDate.includes('T') ? formatDate(new Date(task.startDate)) : task.startDate
	}

	let endStr = ''
	if (typeof task.endDate === 'number') {
		endStr = formatDate(new Date(task.endDate))
	} else if (typeof task.endDate === 'string') {
		endStr = task.endDate.includes('T') ? formatDate(new Date(task.endDate)) : task.endDate
	}

	if (!startStr) startStr = '2026-03-01'
	let duration = getDurationInDays(startStr, endStr)
	if (duration < 1) {
		duration = 1
		endStr = addDaysToDate(startStr, 1)
	} else if (duration > 30) {
		duration = 30
		endStr = addDaysToDate(startStr, 30)
	}

	let newPersonId = task.personId
	let newPersonName = task.personName
	let newResource: TTaskResource = (task.resource || 'developers') as TTaskResource

	if (targetRow) {
		if (targetRow.parentId) {
			// Dropped onto a Person row
			newPersonId = targetRow.id
			newPersonName = targetRow.name
			newResource = targetRow.parentId as TTaskResource
		} else if (TEAMS.some(t => t.id === targetRow.id)) {
			// Dropped onto a Team root row
			newResource = targetRow.id as TTaskResource
			const freePerson = findAvailablePersonInTeam(newResource, startStr, endStr, task.id)
			if (freePerson) {
				newPersonId = freePerson.id
				newPersonName = freePerson.name
			} else {
				const teamPerson = activePersons.value.find(p => p.parentId === newResource) || activePersons.value[0]
				if (teamPerson) {
					newPersonId = teamPerson.id
					newPersonName = teamPerson.name
				}
			}
		}
	}

	// Resolve overlap: If target person already has another task during [startStr, endStr], snap to next available slot
	if (hasTaskOverlap(newPersonId, startStr, endStr, task.id)) {
		const freeSlot = findNextAvailableSlot(newPersonId, startStr, duration, task.id)
		startStr = freeSlot.startDate
		endStr = freeSlot.endDate
	}

	const resourceObj = TEAMS.find(t => t.id === newResource) || TEAMS[1]

	const current = (markedDays.value || []) as any[]
	const idx = current.findIndex(t => t.id === task.id)
	if (idx !== -1) {
		const oldTask = current[idx]
		const updatedTask = Object.freeze({
			...oldTask,
			startDate: startStr,
			endDate: endStr,
			duration,
			resource: newResource,
			resourceName: resourceObj.name,
			personId: newPersonId,
			personName: newPersonName,
			color: resourceObj.color,
			date: {
				...(oldTask.date || {}),
				startDate: startStr,
				endDate: endStr
			}
		})

		const oldKey = oldTask.startDate || oldTask.date?.startDate
		if (oldKey && dayTaskMapping[oldKey]) {
			dayTaskMapping[oldKey] = dayTaskMapping[oldKey].filter(t => t.id !== oldTask.id)
			if (dayTaskMapping[oldKey].length === 0) {
				delete dayTaskMapping[oldKey]
			}
		}
		registerDayTask(updatedTask, dayTaskMapping)

		const updated = [...current]
		updated[idx] = updatedTask

		isInternalUpdate = true
		markedDays.value = updated
		taskProvider.setData(updated)
		calendarMarkedDays.value = Object.freeze(buildCalendarMarkedDays())
		updateGanttData()
	}
}

export const selectedGanttTask = ref<any>(null)
export const activeTask = ref<any>(null)
export const activeRow = ref<any>(null)
export const isContextMenuOpen = ref(false)
export const menuPos = ref({ x: 0, y: 0 })
export const isGanttContextMenuOpen = isContextMenuOpen
export const ganttContextMenuPos = menuPos

export const handleTaskClick = (payload: any) => {
	if (!payload) return
	const taskItem = payload.task !== undefined ? payload.task : payload
	const rowItem = payload.row || null
	activeTask.value = taskItem
	activeRow.value = rowItem

	if (taskItem) {
		selectedTask.value = {
			...taskItem,
			resource: taskItem.resource || rowItem?.type || rowItem?.team,
			personName: taskItem.personName || (rowItem?.isLeaf ? rowItem?.name : undefined),
			startDate: taskItem.startDate && !String(taskItem.startDate).startsWith('Recurring')
				? taskItem.startDate
				: (taskItem.date?.startDate || '2026-03-01'),
			endDate: taskItem.endDate || taskItem.date?.endDate,
			duration: taskItem.duration || getDurationInDays(taskItem.startDate, taskItem.endDate)
		}
	}
	isTaskDetailsModalOpen.value = true
	activeModalRefs.taskDetailsModalRef?.value?.openModal?.()
}
export const handleGanttTaskClick = handleTaskClick

export const handleTaskDblClick = (payload: any) => {
	if (!payload) return
	const taskItem = payload.task !== undefined ? payload.task : payload
	const rowItem = payload.row || null
	activeTask.value = taskItem
	activeRow.value = rowItem

	if (taskItem) {
		openEditTaskModal({
			...taskItem,
			resource: taskItem.resource || rowItem?.type || rowItem?.team,
			personName: taskItem.personName || (rowItem?.isLeaf ? rowItem?.name : undefined)
		})
	}
}
export const handleGanttTaskDblClick = handleTaskDblClick

export const handleTaskRightClick = (payload: any) => {
	if (!payload) return
	const { event, task, row, ctrlKey, shiftKey, clientX, clientY } = payload
	event?.preventDefault?.()
	const taskItem = task !== undefined ? task : payload
	const rowItem = row || null
	activeTask.value = taskItem
	activeRow.value = rowItem

	if (taskItem) {
		selectedTask.value = {
			...taskItem,
			resource: taskItem.resource || rowItem?.type || rowItem?.team,
			personName: taskItem.personName || (rowItem?.isLeaf ? rowItem?.name : undefined),
			startDate: taskItem.startDate && !String(taskItem.startDate).startsWith('Recurring')
				? taskItem.startDate
				: (taskItem.date?.startDate || '2026-03-01'),
			endDate: taskItem.endDate || taskItem.date?.endDate,
			duration: taskItem.duration || getDurationInDays(taskItem.startDate, taskItem.endDate)
		}
	}

	if (ctrlKey || shiftKey) {
		// Modifier-specific action (e.g. multi-select or quick inspect)
		console.log('Modifier right click', { ctrlKey, shiftKey })
		return
	}

	// Position and open custom context menu
	menuPos.value = {
		x: typeof clientX === 'number' ? clientX : (event?.clientX || 0),
		y: typeof clientY === 'number' ? clientY : (event?.clientY || 0)
	}
	isContextMenuOpen.value = true
}
export const handleGanttTaskContextMenu = handleTaskRightClick

export const handleContextViewDetails = () => {
	isContextMenuOpen.value = false
	isTaskDetailsModalOpen.value = true
	activeModalRefs.taskDetailsModalRef?.value?.openModal?.()
}

export const handleContextEditTask = () => {
	isContextMenuOpen.value = false
	if (activeTask.value) {
		openEditTaskModal(activeTask.value)
	}
}

export const handleContextDeleteTask = () => {
	isContextMenuOpen.value = false
	if (activeTask.value) {
		confirmRemoveTask(activeTask.value)
	}
}

watch(selectedGanttTask, (val) => {
	if (val) {
		handleTaskClick({ task: val })
	}
})

export const updateProviderData = () => {
	const allItems = (markedDays.value || []) as any[]
	taskProvider.setData(allItems)
	calendarMarkedDays.value = Object.freeze(buildCalendarMarkedDays())
	if (isDataEncrypted.value && encryptionConfig.value.enabled) {
		taskProvider.setEncryption({
			enabled: true,
			algorithm: encryptionConfig.value.algorithm,
			key: encryptionConfig.value.key,
			fields: ['description']
		})
		if (rawEncryptedItems.length === 0 || allItems.length <= 50000) {
			rawEncryptedItems = allItems.map(item => {
				if (item.encryptedPayload?.ciphertext) {
					const raw = {
						...item,
						description: item.encryptedPayload.ciphertext,
						ciphertext: item.encryptedPayload.ciphertext
					}
					Object.setPrototypeOf(raw, RawEncryptedTaskPrototype)
					return raw
				}
				return item
			})
		}
		rawEncryptedProvider.setData(rawEncryptedItems)
	} else {
		rawEncryptedItems = []
		rawEncryptedProvider.setData([])
	}
	updateProviderFilter()
	updateRawEncryptedFilter()
	updateGanttData()
}

// Watchers for persistent reactive state
watch(markedDays, (newVal) => {
	if (isInternalUpdate) {
		isInternalUpdate = false
		return
	}
	const allItems = (newVal || []) as any[]
	rebuildDayTaskMap(allItems)
	taskProvider.setData(allItems)
	if (isDataEncrypted.value && encryptionConfig.value.enabled) {
		if (rawEncryptedItems.length === 0 || allItems.length <= 50000) {
			rawEncryptedItems = allItems.map(item => {
				if (item.encryptedPayload?.ciphertext) {
					const raw = {
						...item,
						description: item.encryptedPayload.ciphertext,
						ciphertext: item.encryptedPayload.ciphertext
					}
					Object.setPrototypeOf(raw, RawEncryptedTaskPrototype)
					return raw
				}
				return item
			})
		}
		rawEncryptedProvider.setData(rawEncryptedItems)
	} else {
		rawEncryptedItems = []
		rawEncryptedProvider.setData([])
	}
	updateProviderFilter()
	updateRawEncryptedFilter()
	updateGanttData()
})

watch(searchQuery, () => {
	updateProviderFilter()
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

watch(activeTab, (tab) => {
	if (tab === 'gantt') {
		updateGanttData()
	}
})

watch(modalSearchQuery, () => {
	updateProviderFilter()
})

watch(rawSearchQuery, () => {
	updateRawEncryptedFilter()
})

watch(rawTableCurrentPage, (newPage) => {
	if (rawEncryptedProvider.currentPage !== newPage) {
		rawEncryptedProvider.setCurrentPage(newPage)
	}
})

watch(rawTablePageSize, (newSize) => {
	if (rawEncryptedProvider.pageSize !== newSize) {
		rawEncryptedProvider.setPageSize(newSize)
	}
})

watch(isDataEncrypted, (newVal) => {
	if (!newVal && activeTab.value === 'encrypted') {
		activeTab.value = 'events'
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
		const dur = Math.max(1, Math.min(30, newTaskDuration.value || 7))
		const targetEnd = new Date(newDate.getTime() + dur * 24 * 60 * 60 * 1000)
		targetEnd.setHours(0, 0, 0, 0)
		selectedEndDay.value = targetEnd
		newTaskEndDate.value = formatDate(targetEnd)
	}
}

export const updateSelectedEndDay = (val: any) => {
	if (!val) return
	if (val && typeof val === 'object' && 'target' in val && val.target && 'value' in val.target) {
		val = val.target.value
	}
	let newDate: Date | null = null
	if (val instanceof Date) {
		newDate = new Date(val)
	} else if (typeof val === 'string') {
		newDate = parseDateString(val)
	} else if (typeof val === 'number') {
		newDate = new Date(val)
	}
	if (!newDate) return
	newDate.setHours(0, 0, 0, 0)

	const startMs = selectedDay.value.getTime()
	const diffDays = Math.round((newDate.getTime() - startMs) / (24 * 60 * 60 * 1000))
	const clampedDays = Math.max(1, Math.min(30, diffDays || 1))

	newTaskDuration.value = clampedDays
	const targetEnd = new Date(startMs + clampedDays * 24 * 60 * 60 * 1000)
	targetEnd.setHours(0, 0, 0, 0)
	selectedEndDay.value = targetEnd
	newTaskEndDate.value = formatDate(targetEnd)
}

export const endDatePickerValue = computed({
	get: () => newTaskEndDate.value || formatDate(selectedEndDay.value),
	set: (val: string) => updateSelectedEndDay(val)
})

watch(newTaskDuration, (newDur) => {
	const clamped = Math.max(1, Math.min(30, Number(newDur) || 1))
	if (newDur !== clamped) {
		newTaskDuration.value = clamped
		return
	}
	const targetEnd = new Date(selectedDay.value.getTime() + clamped * 24 * 60 * 60 * 1000)
	targetEnd.setHours(0, 0, 0, 0)
	selectedEndDay.value = targetEnd
	newTaskEndDate.value = formatDate(targetEnd)
}, { flush: 'sync' })

watch(selectedDay, (newDay) => {
	const dur = Math.max(1, Math.min(30, newTaskDuration.value || 7))
	const targetEnd = new Date(newDay.getTime() + dur * 24 * 60 * 60 * 1000)
	targetEnd.setHours(0, 0, 0, 0)
	selectedEndDay.value = targetEnd
	newTaskEndDate.value = formatDate(targetEnd)
}, { flush: 'sync' })

watch(newTaskEndDate, (newEndStr) => {
	if (!newEndStr) return
	const startMs = selectedDay.value.getTime()
	const endDateObj = parseDateString(newEndStr)
	if (endDateObj) {
		const diffDays = Math.round((endDateObj.getTime() - startMs) / (24 * 60 * 60 * 1000))
		const clampedDays = Math.max(1, Math.min(30, diffDays || 1))
		if (newTaskDuration.value !== clampedDays) {
			newTaskDuration.value = clampedDays
		}
	}
}, { flush: 'sync' })

export const pickerValue = computed({
	get: () => formatDate(selectedDay.value),
	set: (val: string) => updateSelectedDay(val)
})

export const confirmRemoveTask = (task: any) => {
	if (!task) return
	isBulkDeleteSelectAll.value = false
	bulkDeleteExcludedRows.value = []
	bulkDeleteFilter.value = null
	tasksPendingDelete.value = [task]
	deleteConfirmationMessage.value = `Are you sure you want to remove "${task.label}"?`
	isConfirmDeleteModalOpen.value = true
	activeModalRefs.confirmDeleteModalRef?.value?.openModal?.()
}

export const confirmRemoveBulk = (rows: any, isSelectAll?: boolean, filter?: any, unselected?: any[]) => {
	const currentTableSelectAll = activeTab.value === 'encrypted'
		? rawTableSelectAll.value
		: (isMultipleTasksModalOpen.value ? modalTableSelectAll.value : tableSelectAll.value)

	const selectAllActive = Boolean(
		isSelectAll === true ||
		rows?.isAllSelected === true ||
		(rows && typeof rows === 'object' && !Array.isArray(rows) && rows.selectAll === true) ||
		(currentTableSelectAll && Array.isArray(rows) && (rows as any).isAllSelected === true) ||
		(currentTableSelectAll && (!rows || (Array.isArray(rows) && rows.length === 0))) ||
		currentTableSelectAll === true
	)

	if (selectAllActive) {
		isBulkDeleteSelectAll.value = true
		const excluded = (
			unselected ??
			rows?.unselectedRows ??
			(activeTab.value === 'encrypted'
				? rawTableUnselectedRows.value
				: (isMultipleTasksModalOpen.value ? modalTableUnselectedRows.value : tableUnselectedRows.value)) ??
			[]
		) as any[]
		bulkDeleteExcludedRows.value = excluded
		bulkDeleteFilter.value = filter ?? (currentDateFilter.value ? { startDate: currentDateFilter.value } : null)

		// Calculate total matching records without duplicating thousands/millions in memory
		const current = (activeTab.value === 'encrypted' && isDataEncrypted.value ? rawEncryptedItems : (markedDays.value || [])) as any[]
		const targetDate = currentDateFilter.value || bulkDeleteFilter.value?.startDate
		let totalMatching = 0
		if (targetDate) {
			totalMatching = current.filter(t => (t.startDate || t.date?.startDate) === targetDate).length
		} else {
			totalMatching = current.length
		}
		const count = Math.max(0, totalMatching - excluded.length)
		if (count === 0) return

		tasksPendingDelete.value = []
		deleteConfirmationMessage.value = `Are you sure you want to remove ${count} selected task${count !== 1 ? 's' : ''}?`
		isConfirmDeleteModalOpen.value = true
		activeModalRefs.confirmDeleteModalRef?.value?.openModal?.()
		return
	}

	// Normal (non-selectAll) selection
	isBulkDeleteSelectAll.value = false
	bulkDeleteExcludedRows.value = []
	bulkDeleteFilter.value = null

	const items = Array.isArray(rows) ? rows : (rows?.selectedRows ? rows.selectedRows : [])
	if (items.length === 0) return
	tasksPendingDelete.value = items
	deleteConfirmationMessage.value = `Are you sure you want to remove ${items.length} selected task${items.length !== 1 ? 's' : ''}?`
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
	isBulkDeleteSelectAll.value = false
	bulkDeleteExcludedRows.value = []
	bulkDeleteFilter.value = null
	isConfirmDeleteModalOpen.value = false
	activeModalRefs.confirmDeleteModalRef?.value?.closeModal?.()
}

export const executeRemove = () => {
	if (!isBulkDeleteSelectAll.value && tasksPendingDelete.value.length === 0) return

	if (isBulkDeleteSelectAll.value) {
		const excluded = bulkDeleteExcludedRows.value || []
		const excludedIds = new Set(excluded.map(t => t.id))
		const targetDate = currentDateFilter.value || bulkDeleteFilter.value?.startDate
		const current = (markedDays.value || []) as any[]

		let updated: any[]
		if (targetDate) {
			// Date-scoped delete: keep other dates, and for targetDate keep only excluded rows
			updated = current.filter(t => {
				const itemDate = t.startDate || t.date?.startDate
				if (itemDate === targetDate) {
					return excludedIds.has(t.id)
				}
				return true
			})

			// Update dayTaskMapping for targetDate efficiently
			if (excluded.length > 0) {
				dayTaskMapping[targetDate] = [...excluded]
			} else {
				delete dayTaskMapping[targetDate]
			}

			// Clean recurringTasks if any were on targetDate and not excluded
			for (let j = recurringTasks.length - 1; j >= 0; j--) {
				const rec = recurringTasks[j]
				const itemDate = rec.startDate || rec.date?.startDate
				if (itemDate === targetDate && !excludedIds.has(rec.id)) {
					recurringTasks.splice(j, 1)
				}
			}
		} else {
			// Global dataset delete: remove all tasks except excluded ones
			updated = current.filter(t => excludedIds.has(t.id))
			rebuildDayTaskMap(updated)
		}

		isInternalUpdate = true
		markedDays.value = updated
		taskProvider.setData(updated)
		calendarMarkedDays.value = Object.freeze(buildCalendarMarkedDays())

		if (isDataEncrypted.value && encryptionConfig.value.enabled) {
			if (targetDate) {
				rawEncryptedItems = rawEncryptedItems.filter(t => {
					const itemDate = t.startDate || t.date?.startDate
					if (itemDate === targetDate) {
						return excludedIds.has(t.id)
					}
					return true
				})
			} else {
				rawEncryptedItems = rawEncryptedItems.filter(t => excludedIds.has(t.id))
			}
			rawEncryptedProvider.setData(rawEncryptedItems)
		}

		if (tasksForClickedDate.value.length > 0) {
			tasksForClickedDate.value = tasksForClickedDate.value.filter(t => excludedIds.has(t.id))
		}

		if (selectedTask.value) {
			const itemDate = selectedTask.value.startDate || selectedTask.value.date?.startDate
			if ((!targetDate || itemDate === targetDate) && !excludedIds.has(selectedTask.value.id)) {
				selectedTask.value = null
				isTaskDetailsModalOpen.value = false
				activeModalRefs.taskDetailsModalRef?.value?.closeModal?.()
			}
		}

		if (activeTask.value) {
			const itemDate = activeTask.value.startDate || activeTask.value.date?.startDate
			if ((!targetDate || itemDate === targetDate) && !excludedIds.has(activeTask.value.id)) {
				activeTask.value = null
				activeRow.value = null
			}
		}

		if (selectedGanttTask.value) {
			const itemDate = selectedGanttTask.value.startDate || selectedGanttTask.value.date?.startDate
			if ((!targetDate || itemDate === targetDate) && !excludedIds.has(selectedGanttTask.value.id)) {
				selectedGanttTask.value = null
			}
		}

		if (editingTask.value) {
			const itemDate = editingTask.value.startDate || editingTask.value.date?.startDate
			if ((!targetDate || itemDate === targetDate) && !excludedIds.has(editingTask.value.id)) {
				editingTask.value = null
				isAddTaskModalOpen.value = false
				activeModalRefs.addTaskModalRef?.value?.closeModal?.()
			}
		}

		tableSelectedRows.value = []
		tableSelectAll.value = false
		tableUnselectedRows.value = []
		rawTableSelectedRows.value = []
		rawTableSelectAll.value = false
		rawTableUnselectedRows.value = []
		tasksPendingDelete.value = []
		isBulkDeleteSelectAll.value = false
		bulkDeleteExcludedRows.value = []
		bulkDeleteFilter.value = null

		updateGanttData()

		isConfirmDeleteModalOpen.value = false
		activeModalRefs.confirmDeleteModalRef?.value?.closeModal?.()
		return
	}

	const idsToRemove = new Set(tasksPendingDelete.value.map(t => t.id))

	for (const task of tasksPendingDelete.value) {
		const dateKey = task.startDate || task.date?.startDate
		if (dateKey && dayTaskMapping[dateKey]) {
			dayTaskMapping[dateKey] = dayTaskMapping[dateKey].filter(t => t.id !== task.id)
			if (dayTaskMapping[dateKey].length === 0) {
				delete dayTaskMapping[dateKey]
			}
		}
		for (let j = recurringTasks.length - 1; j >= 0; j--) {
			if (recurringTasks[j].id === task.id) {
				recurringTasks.splice(j, 1)
			}
		}
	}

	const current = (markedDays.value || []) as any[]
	let updated: any[]
	if (idsToRemove.size === 1) {
		const targetId = tasksPendingDelete.value[0].id
		const idx = current.findIndex(t => t.id === targetId)
		if (idx !== -1) {
			updated = current.slice(0, idx).concat(current.slice(idx + 1))
		} else {
			updated = current
		}
	} else {
		updated = current.filter(t => !idsToRemove.has(t.id))
	}

	isInternalUpdate = true
	markedDays.value = updated
	taskProvider.setData(updated)
	calendarMarkedDays.value = Object.freeze(buildCalendarMarkedDays())

	if (isDataEncrypted.value && encryptionConfig.value.enabled) {
		if (idsToRemove.size === 1) {
			const targetId = tasksPendingDelete.value[0].id
			const rawIdx = rawEncryptedItems.findIndex(t => t.id === targetId)
			if (rawIdx !== -1) {
				rawEncryptedItems = rawEncryptedItems.slice(0, rawIdx).concat(rawEncryptedItems.slice(rawIdx + 1))
			}
		} else {
			rawEncryptedItems = rawEncryptedItems.filter(t => !idsToRemove.has(t.id))
		}
		rawEncryptedProvider.setData(rawEncryptedItems)
	}

	if (tasksForClickedDate.value.length > 0) {
		tasksForClickedDate.value = tasksForClickedDate.value.filter(t => !idsToRemove.has(t.id))
	}

	if (selectedTask.value && idsToRemove.has(selectedTask.value.id)) {
		selectedTask.value = null
		isTaskDetailsModalOpen.value = false
		activeModalRefs.taskDetailsModalRef?.value?.closeModal?.()
	}

	if (activeTask.value && idsToRemove.has(activeTask.value.id)) {
		activeTask.value = null
		activeRow.value = null
	}

	if (selectedGanttTask.value && idsToRemove.has(selectedGanttTask.value.id)) {
		selectedGanttTask.value = null
	}

	if (editingTask.value && idsToRemove.has(editingTask.value.id)) {
		editingTask.value = null
		isAddTaskModalOpen.value = false
		activeModalRefs.addTaskModalRef?.value?.closeModal?.()
	}

	tableSelectedRows.value = []
	tableSelectAll.value = false
	tableUnselectedRows.value = []
	rawTableSelectedRows.value = []
	rawTableSelectAll.value = false
	rawTableUnselectedRows.value = []
	tasksPendingDelete.value = []

	updateGanttData()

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

export const removeTasks = (tasks: any[], skipConfirm = false, selectAll = false, filter?: any) => {
	if (!skipConfirm) {
		confirmRemoveBulk(tasks, selectAll, filter)
	} else {
		if (selectAll) {
			isBulkDeleteSelectAll.value = true
			bulkDeleteExcludedRows.value = Array.isArray(tasks) ? tasks : (tableUnselectedRows.value || [])
			bulkDeleteFilter.value = filter
		} else {
			tasksPendingDelete.value = Array.isArray(tasks) ? tasks : []
		}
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
		action: (payload: any, selectAll?: boolean, filter?: any) => {
			confirmRemoveBulk(payload, selectAll, filter)
		}
	}
]

export const openEditTaskModal = (task: any) => {
	if (!task) return
	editingTask.value = task
	newTaskLabel.value = task.label || ''
	newTaskResource.value = (task.resource || 'developers') as TTaskResource
	newTaskPersonId.value = task.personId || ''
	newTaskPersonName.value = task.personName || ''
	const startStr = task.startDate && task.startDate !== 'Recurring (year)' && task.startDate !== 'Recurring (month)'
		? task.startDate
		: formatDate(selectedDay.value)
	const dur = task.duration || (task.endDate ? getDurationInDays(startStr, task.endDate) : 7)
	const clampedDur = Math.max(1, Math.min(30, dur))
	newTaskDuration.value = clampedDur
	const endStr = task.endDate || addDaysToDate(startStr, clampedDur)
	newTaskEndDate.value = endStr
	selectedEndDay.value = parseDateString(endStr) || new Date()

	if (typeof task.description === 'string') {
		newTaskDescription.value = task.description
	} else if (task.isEncrypted || task.encryptedPayload || task.description?.__encrypted) {
		newTaskDescription.value = ''
		decryptTask(task).then(decrypted => {
			newTaskDescription.value = decrypted
		})
	} else {
		newTaskDescription.value = task.description || ''
	}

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
	newTaskResource.value = 'developers'
	const devPerson = activePersons.value.find(p => p.parentId === 'developers') || activePersons.value[0]
	newTaskPersonId.value = devPerson?.id || ''
	newTaskPersonName.value = devPerson?.name || ''
	newTaskDuration.value = 7
	const startStr = formatDate(selectedDay.value)
	const endStr = addDaysToDate(startStr, 7)
	newTaskEndDate.value = endStr
	selectedEndDay.value = parseDateString(endStr) || new Date()
	isAddTaskModalOpen.value = true
	activeModalRefs.addTaskModalRef?.value?.openModal?.()
}

export const closeAddTaskModal = () => {
	editingTask.value = null
	newTaskLabel.value = ''
	newTaskDescription.value = ''
	recurrenceType.value = 'none'
	newTaskResource.value = 'developers'
	const devPerson = activePersons.value.find(p => p.parentId === 'developers') || activePersons.value[0]
	newTaskPersonId.value = devPerson?.id || ''
	newTaskPersonName.value = devPerson?.name || ''
	newTaskDuration.value = 7
	const startStr = formatDate(selectedDay.value)
	const endStr = addDaysToDate(startStr, 7)
	newTaskEndDate.value = endStr
	selectedEndDay.value = parseDateString(endStr) || new Date()
	isAddTaskModalOpen.value = false
	activeModalRefs.addTaskModalRef?.value?.closeModal?.()
}

export const saveTask = async () => {
	if (!newTaskLabel.value || newTaskLabel.value.trim() === '') return

	const dateStr = formatDate(selectedDay.value)
	const durationVal = Math.max(1, Math.min(30, newTaskDuration.value || 7))
	const endDateStr = addDaysToDate(dateStr, durationVal)
	const resourceVal: TTaskResource = newTaskResource.value || 'developers'
	const resourceObj = TEAMS.find(t => t.id === resourceVal) || TEAMS[1]

	let personObj = activePersons.value.find(p => p.id === newTaskPersonId.value)
		|| activePersons.value.find(p => p.parentId === resourceVal)
		|| activePersons.value[0]

	// Ensure no overlapping tasks for this resource: pick available teammate or scale
	if (personObj && hasTaskOverlap(personObj.id, dateStr, endDateStr, editingTask.value?.id)) {
		const freeColleague = findAvailablePersonInTeam(resourceVal, dateStr, endDateStr, editingTask.value?.id)
		if (freeColleague) {
			personObj = freeColleague
		} else {
			personObj = ensureAvailablePersonInTeam(resourceVal, dateStr, endDateStr, editingTask.value?.id)
		}
	}

	const personId = personObj ? personObj.id : ''
	const personName = personObj ? personObj.name : ''

	let dateObj: any = { startDate: dateStr, endDate: endDateStr }

	if (recurrenceType.value === 'yearly') {
		dateObj = {
			...dateObj,
			recurringRules: [
				{
					unit: 'year',
					daysOfYear: [{ month: selectedDay.value.getMonth() + 1, day: selectedDay.value.getDate() }]
				}
			]
		}
	} else if (recurrenceType.value === 'monthly') {
		dateObj = {
			...dateObj,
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
		let updatedTask: any

		if (isDataEncrypted.value && encryptionConfig.value.enabled) {
			const algorithm = encryptionConfig.value.algorithm || 'AES-GCM'
			const key = encryptionConfig.value.key || 'katlux-default-test-key-2026'
			const cipher = activeEncryptionProvider.value || createEncryptionProvider({ algorithm, key })
			if (typeof cipher.warmupKey === 'function') {
				await cipher.warmupKey()
			}
			const rawText = newTaskDescription.value || ''
			const envelope = await cipher.encryptValue(rawText)

			const updatedObj: any = Object.create(EncryptedTaskPrototype)
			Object.assign(updatedObj, {
				...oldTask,
				date: dateObj,
				startDate: startDateVal,
				endDate: endDateStr,
				duration: durationVal,
				resource: resourceVal,
				resourceName: resourceObj.name,
				personId,
				personName,
				color: resourceObj.color,
				label: newTaskLabel.value.trim(),
				description: envelope,
				encryptedPayload: envelope,
				ciphertext: envelope.ciphertext,
				isEncrypted: true,
				encryptionAlg: algorithm,
				encryptionKey: key
			})
			updatedTask = Object.freeze(updatedObj)
		} else {
			updatedTask = Object.freeze({
				...oldTask,
				date: dateObj,
				startDate: startDateVal,
				endDate: endDateStr,
				duration: durationVal,
				resource: resourceVal,
				resourceName: resourceObj.name,
				personId,
				personName,
				color: resourceObj.color,
				label: newTaskLabel.value.trim(),
				description: newTaskDescription.value
			})
		}

		const oldKey = oldTask.startDate || oldTask.date?.startDate
		if (oldKey && dayTaskMapping[oldKey]) {
			dayTaskMapping[oldKey] = dayTaskMapping[oldKey].filter(t => t.id !== oldTask.id)
			if (dayTaskMapping[oldKey].length === 0) {
				delete dayTaskMapping[oldKey]
			}
		}
		for (let i = recurringTasks.length - 1; i >= 0; i--) {
			if (recurringTasks[i].id === oldTask.id) {
				recurringTasks.splice(i, 1)
			}
		}

		registerDayTask(updatedTask, dayTaskMapping)

		const current = (markedDays.value || []) as any[]
		const idx = current.findIndex(t => t.id === oldTask.id)
		let updated: any[]
		if (idx !== -1) {
			updated = current.slice(0, idx).concat([updatedTask], current.slice(idx + 1))
		} else {
			updated = [updatedTask, ...current]
		}

		isInternalUpdate = true
		markedDays.value = updated
		taskProvider.setData(updated)
		calendarMarkedDays.value = Object.freeze(buildCalendarMarkedDays())
		updateGanttData()

		if (isDataEncrypted.value && encryptionConfig.value.enabled) {
			const rawUpdatedTask = {
				...updatedTask,
				description: updatedTask.encryptedPayload?.ciphertext || updatedTask.description,
				ciphertext: updatedTask.encryptedPayload?.ciphertext || updatedTask.description
			}
			const rawIdx = rawEncryptedItems.findIndex(t => t.id === oldTask.id)
			if (rawIdx !== -1) {
				rawEncryptedItems = rawEncryptedItems.slice(0, rawIdx).concat([rawUpdatedTask], rawEncryptedItems.slice(rawIdx + 1))
			} else {
				rawEncryptedItems = [rawUpdatedTask, ...rawEncryptedItems]
			}
			rawEncryptedProvider.setData(rawEncryptedItems)
		}

		if (selectedTask.value && selectedTask.value.id === oldTask.id) {
			selectedTask.value = updatedTask
		}

		if (tasksForClickedDate.value.length > 0) {
			tasksForClickedDate.value = tasksForClickedDate.value.map(t => t.id === oldTask.id ? updatedTask : t)
		}

		editingTask.value = null
	} else {
		let newTask: any

		if (isDataEncrypted.value && encryptionConfig.value.enabled) {
			const algorithm = encryptionConfig.value.algorithm || 'AES-GCM'
			const key = encryptionConfig.value.key || 'katlux-default-test-key-2026'
			const cipher = activeEncryptionProvider.value || createEncryptionProvider({ algorithm, key })
			if (typeof cipher.warmupKey === 'function') {
				await cipher.warmupKey()
			}
			const rawText = newTaskDescription.value || ''
			const envelope = await cipher.encryptValue(rawText)

			const newTaskObj: any = Object.create(EncryptedTaskPrototype)
			Object.assign(newTaskObj, {
				id: Date.now() + Math.floor(Math.random() * 1000),
				date: dateObj,
				startDate: startDateVal,
				endDate: endDateStr,
				duration: durationVal,
				resource: resourceVal,
				resourceName: resourceObj.name,
				personId,
				personName,
				color: resourceObj.color,
				type: 'success',
				label: newTaskLabel.value.trim(),
				description: envelope,
				encryptedPayload: envelope,
				ciphertext: envelope.ciphertext,
				isEncrypted: true,
				encryptionAlg: algorithm,
				encryptionKey: key
			})
			newTask = Object.freeze(newTaskObj)
		} else {
			newTask = Object.freeze({
				id: Date.now() + Math.floor(Math.random() * 1000),
				date: dateObj,
				startDate: startDateVal,
				endDate: endDateStr,
				duration: durationVal,
				resource: resourceVal,
				resourceName: resourceObj.name,
				personId,
				personName,
				color: resourceObj.color,
				type: 'success',
				label: newTaskLabel.value.trim(),
				description: newTaskDescription.value
			})
		}

		registerDayTask(newTask, dayTaskMapping)

		const current = (markedDays.value || []) as any[]
		const updated = [newTask, ...current]

		isInternalUpdate = true
		markedDays.value = updated
		taskProvider.setData(updated)
		calendarMarkedDays.value = Object.freeze(buildCalendarMarkedDays())
		updateGanttData()

		if (isDataEncrypted.value && encryptionConfig.value.enabled) {
			const rawTask = {
				...newTask,
				description: newTask.encryptedPayload?.ciphertext || newTask.description,
				ciphertext: newTask.encryptedPayload?.ciphertext || newTask.description
			}
			rawEncryptedItems = [rawTask, ...rawEncryptedItems]
			rawEncryptedProvider.setData(rawEncryptedItems)
		}
	}

	newTaskLabel.value = ''
	newTaskDescription.value = ''
	recurrenceType.value = 'none'
	newTaskResource.value = 'developers'
	newTaskDuration.value = 7
	const startStr = formatDate(selectedDay.value)
	const endStr = addDaysToDate(startStr, 7)
	newTaskEndDate.value = endStr
	selectedEndDay.value = parseDateString(endStr) || new Date()
}

export const saveTaskAndClose = async () => {
	await saveTask()
	isAddTaskModalOpen.value = false
	activeModalRefs.addTaskModalRef?.value?.closeModal?.()
}

export const addTask = async () => {
	return await saveTask()
}

export const addTaskAndClose = async () => {
	return await saveTaskAndClose()
}

export const closeMultipleTasksModal = () => {
	currentDateFilter.value = null
	modalSearchQuery.value = ''
	modalTableSelectedRows.value = []
	modalTableSelectAll.value = false
	modalTableUnselectedRows.value = []
	modalTableCurrentPage.value = 1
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
		modalSearchQuery.value = ''
		tableCurrentPage.value = 1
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
		date: { recurringRules: [{ unit: 'year', daysOfYear: [{ month: 1, day: 30 }] }], startDate: '2026-01-30', endDate: '2026-02-05' },
		startDate: 'Recurring (year)',
		endDate: '2026-02-05',
		duration: 6,
		resource: 'developers',
		resourceName: 'Developers',
		personId: 'person-dev-1',
		personName: 'Sarah Chen',
		color: 'var(--color-success, #10b981)',
		type: 'error',
		label: 'My Birthday',
		description: 'This is my birthday'
	})
	registerDayTask(birthday, dayTaskMapping)

	const generated = generateRandomEvents(isTest ? 50 : 10000, dayTaskMapping)

	isInternalUpdate = true
	markedDays.value = Object.freeze([
		birthday,
		...generated
	])
	updateProviderData()
	isInitialized = true
}

export const generateEncryptedEvents = async (
	count: number,
	mapping: Record<string, any[]> = dayTaskMapping,
	cipher: any,
	algorithm: string,
	key: string
) => {
	const types = ['success', 'warning', 'error', 'info']
	const titles = [
		'Review project spec',
		'Meeting with team',
		'Deploy update',
		'System backup',
		'Code review',
		'Database maintenance',
		'Client sync',
		'Bug triage'
	]

	const poolSize = Math.min(count, 32)
	const pool = await Promise.all(
		Array.from({ length: poolSize }, async (_, idx) => {
			const rawText = `Confidential task #${idx + 1}: ${titles[idx % titles.length]} encrypted details`
			const envelope = await cipher.encryptValue(rawText)
			return {
				rawText,
				envelope
			}
		})
	)

	const people = ensurePersonsForCount(count)
	const personNextMs = new Array(people.length)
	for (let p = 0; p < people.length; p++) {
		const person = people[p]
		if (person.id === 'person-dev-1') {
			personNextMs[p] = new Date(2026, 1, 6).getTime()
		} else {
			const staggerDay = 2 + (p % 25)
			personNextMs[p] = new Date(2026, 0, staggerDay).getTime()
		}
	}

	const results = new Array(count)
	for (let i = 0; i < count; i++) {
		const pIdx = i % people.length
		const person = people[pIdx]
		const resource = person.parentId
		const resourceObj = TEAMS.find(t => t.id === resource) || TEAMS[1]

		const durationDays = (i % 30) + 1
		const startMs = personNextMs[pIdx]
		const endMs = startMs + durationDays * 86400000

		const gapDays = (i % 3)
		personNextMs[pIdx] = endMs + (1 + gapDays) * 86400000

		const startD = new Date(startMs)
		const endD = new Date(endMs)
		const dateStr = formatDate(startD)
		const endDateStr = formatDate(endD)

		const item = pool[i % pool.length]
		const event: any = Object.create(EncryptedTaskPrototype)
		Object.assign(event, {
			id: i + 1,
			date: { startDate: dateStr, endDate: endDateStr },
			startDate: dateStr,
			endDate: endDateStr,
			duration: durationDays,
			resource,
			resourceName: resourceObj.name,
			personId: person.id,
			personName: person.name,
			color: resourceObj.color,
			day: dateStr,
			type: types[i % types.length],
			label: `${titles[i % titles.length]} #${i + 1}`,
			description: item.envelope,
			ciphertext: item.envelope?.ciphertext || item.ciphertext,
			encryptedPayload: item.envelope,
			isEncrypted: true,
			encryptionAlg: algorithm,
			encryptionKey: key
		})

		results[i] = Object.freeze(event)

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

export interface GenerateRecordsOptions {
	dataencrypted: boolean
	algorithm: string
	key: string
}

async function runGenerationInWorker(
	count: number,
	options?: GenerateRecordsOptions,
	pool?: any[]
): Promise<{ generated: any[]; rawGenerated: any[] | null } | null> {
	if (typeof window === 'undefined' || typeof Worker === 'undefined') {
		return null
	}
	try {
		const worker = new Worker(
			new URL('../workers/taskGenerator.worker.ts', import.meta.url),
			{ type: 'module' }
		)
		const generated = new Array(count)
		const isEncrypted = Boolean(options?.dataencrypted)
		const rawGenerated = isEncrypted ? new Array(count) : null
		let offset = 0

		return await new Promise((resolve) => {
			worker.onmessage = (e) => {
				if (e.data.type === 'chunk') {
					const { chunk, rawChunk, progress } = e.data
					generationProgress.value = progress
					generationStatus.value = `Generating records (${progress}%)...`

					for (let j = 0; j < chunk.length; j++) {
						const item = chunk[j]
						if (isEncrypted && item.isEncrypted) {
							Object.setPrototypeOf(item, EncryptedTaskPrototype)
						}
						registerDayTask(item, dayTaskMapping)
						generated[offset + j] = item
						if (rawGenerated && rawChunk && rawChunk[j]) {
							const rawItem = rawChunk[j]
							Object.setPrototypeOf(rawItem, RawEncryptedTaskPrototype)
							rawGenerated[offset + j] = rawItem
						}
					}
					offset += chunk.length
				} else if (e.data.type === 'complete') {
					worker.terminate()
					resolve({
						generated,
						rawGenerated
					})
				}
			}
			worker.onerror = (err) => {
				console.warn('[useTaskStore] Worker error, falling back to async generator:', err)
				worker.terminate()
				resolve(null)
			}
			worker.postMessage({
				count,
				dataencrypted: options?.dataencrypted,
				algorithm: options?.algorithm,
				key: options?.key,
				pool
			})
		})
	} catch (err) {
		return null
	}
}

async function runGenerationTimeSliced(
	count: number,
	options?: GenerateRecordsOptions,
	pool?: any[]
): Promise<{ generated: any[]; rawGenerated: any[] | null }> {
	const types = ['success', 'warning', 'error', 'info']
	const titles = [
		'Review project spec',
		'Meeting with team',
		'Deploy update',
		'System backup',
		'Code review',
		'Database maintenance',
		'Client sync',
		'Bug triage'
	]

	const generated = new Array(count)
	const isEncrypted = Boolean(options?.dataencrypted && pool && pool.length > 0)
	const rawGenerated = isEncrypted ? new Array(count) : null
	const chunkSize = count > 10000 ? 50000 : count

	const people = ensurePersonsForCount(count)
	const personNextMs = new Array(people.length)
	for (let p = 0; p < people.length; p++) {
		const person = people[p]
		if (person.id === 'person-dev-1') {
			personNextMs[p] = new Date(2026, 1, 6).getTime()
		} else {
			const staggerDay = 2 + (p % 25)
			personNextMs[p] = new Date(2026, 0, staggerDay).getTime()
		}
	}

	let processed = 0
	while (processed < count) {
		const end = Math.min(processed + chunkSize, count)
		for (let i = processed; i < end; i++) {
			const pIdx = i % people.length
			const person = people[pIdx]
			const resource = person.parentId
			const resourceObj = TEAMS.find(t => t.id === resource) || TEAMS[1]

			const durationDays = (i % 30) + 1
			const startMs = personNextMs[pIdx]
			const endMs = startMs + durationDays * 86400000

			const gapDays = (i % 3)
			personNextMs[pIdx] = endMs + (1 + gapDays) * 86400000

			const startD = new Date(startMs)
			const endD = new Date(endMs)
			const dateStr = formatDate(startD)
			const endDateStr = formatDate(endD)

			if (isEncrypted) {
				const item = pool![i % pool!.length]
				const event: any = Object.create(EncryptedTaskPrototype)
				event.id = i + 1
				event.date = { startDate: dateStr, endDate: endDateStr }
				event.startDate = dateStr
				event.endDate = endDateStr
				event.duration = durationDays
				event.resource = resource
				event.resourceName = resourceObj.name
				event.personId = person.id
				event.personName = person.name
				event.color = resourceObj.color
				event.day = dateStr
				event.type = types[i % types.length]
				event.label = `${titles[i % titles.length]} #${i + 1}`
				event.description = item.envelope
				event.ciphertext = item.envelope?.ciphertext || item.ciphertext
				event.encryptedPayload = item.envelope
				event.isEncrypted = true
				event.encryptionAlg = options?.algorithm || 'AES-GCM'
				event.encryptionKey = options?.key || 'katlux-default-test-key-2026'

				registerDayTask(event, dayTaskMapping)
				generated[i] = event
				if (rawGenerated) {
					const rawItem: any = Object.create(RawEncryptedTaskPrototype)
					Object.assign(rawItem, {
						...event,
						description: event.ciphertext
					})
					rawGenerated[i] = rawItem
				}
			} else {
				const event = {
					id: i + 1,
					date: { startDate: dateStr, endDate: endDateStr },
					startDate: dateStr,
					endDate: endDateStr,
					duration: durationDays,
					resource,
					resourceName: resourceObj.name,
					personId: person.id,
					personName: person.name,
					color: resourceObj.color,
					day: dateStr,
					type: types[i % types.length],
					label: `${titles[i % titles.length]} #${i + 1}`,
					description: `Automatically generated event #${i + 1} for ${dateStr}`
				}
				registerDayTask(event, dayTaskMapping)
				generated[i] = event
			}
		}
		processed = end
		generationProgress.value = Math.round((processed / count) * 100)
		generationStatus.value = `Generating records (${generationProgress.value}%)...`
		if (processed < count) {
			await new Promise(resolve => setTimeout(resolve, 0))
		}
	}

	return { generated, rawGenerated }
}

export const generateRecords = async (count: number, options?: GenerateRecordsOptions) => {
	isGenerating.value = true
	generationProgress.value = 0
	generationStatus.value = 'Preparing...'

	try {
		for (const key in dayTaskMapping) {
			delete dayTaskMapping[key]
		}
		recurringTasks.length = 0

		let cipher: any = null
		let pool: any[] | undefined
		if (options?.dataencrypted) {
			const algorithm = options.algorithm
			const key = options.key
			cipher = createEncryptionProvider({ algorithm, key })
			if (typeof cipher.warmupKey === 'function') {
				await cipher.warmupKey()
			}
			activeEncryptionProvider.value = cipher
			isDataEncrypted.value = true
			encryptionConfig.value = {
				enabled: true,
				algorithm,
				key
			}
			taskProvider.setEncryption({
				enabled: true,
				algorithm,
				key,
				fields: ['description']
			})

			const poolSize = Math.min(count, 32)
			const titles = [
				'Review project spec',
				'Meeting with team',
				'Deploy update',
				'System backup',
				'Code review',
				'Database maintenance',
				'Client sync',
				'Bug triage'
			]
			pool = await Promise.all(
				Array.from({ length: poolSize }, async (_, idx) => {
					const rawText = `Confidential task #${idx + 1}: ${titles[idx % titles.length]} encrypted details`
					const envelope = await cipher.encryptValue(rawText)
					return {
						rawText,
						envelope,
						ciphertext: envelope.ciphertext
					}
				})
			)
		} else {
			isDataEncrypted.value = false
			encryptionConfig.value.enabled = false
			activeEncryptionProvider.value = null
			taskProvider.clearEncryption()
		}

		let workerResult = await runGenerationInWorker(count, options, pool)
		if (!workerResult) {
			workerResult = await runGenerationTimeSliced(count, options, pool)
		}

		const { generated, rawGenerated } = workerResult

		let birthday: any
		let rawBirthday: any = null
		if (options?.dataencrypted) {
			const algorithm = options.algorithm || 'AES-GCM'
			const key = options.key || 'katlux-default-test-key-2026'
			const c = cipher || activeEncryptionProvider.value || createEncryptionProvider({ algorithm, key })
			const birthdayRawDesc = 'This is my birthday'
			const birthdayEnvelope = await c.encryptValue(birthdayRawDesc)

			const birthdayObj: any = Object.create(EncryptedTaskPrototype)
			birthdayObj.id = 0
			birthdayObj.date = { recurringRules: [{ unit: 'year', daysOfYear: [{ month: 1, day: 30 }] }], startDate: '2026-01-30', endDate: '2026-02-05' }
			birthdayObj.startDate = 'Recurring (year)'
			birthdayObj.endDate = '2026-02-05'
			birthdayObj.duration = 6
			birthdayObj.resource = 'developers'
			birthdayObj.resourceName = 'Developers'
			birthdayObj.personId = 'person-dev-1'
			birthdayObj.personName = 'Sarah Chen'
			birthdayObj.color = 'var(--color-success, #10b981)'
			birthdayObj.type = 'error'
			birthdayObj.label = 'My Birthday'
			birthdayObj.description = birthdayEnvelope
			birthdayObj.encryptedPayload = birthdayEnvelope
			birthdayObj.ciphertext = birthdayEnvelope.ciphertext
			birthdayObj.isEncrypted = true
			birthdayObj.encryptionAlg = algorithm
			birthdayObj.encryptionKey = key
			birthday = Object.freeze(birthdayObj)

			const rawBirthdayObj: any = Object.create(RawEncryptedTaskPrototype)
			rawBirthdayObj.id = 0
			rawBirthdayObj.date = { recurringRules: [{ unit: 'year', daysOfYear: [{ month: 1, day: 30 }] }], startDate: '2026-01-30', endDate: '2026-02-05' }
			rawBirthdayObj.startDate = 'Recurring (year)'
			rawBirthdayObj.endDate = '2026-02-05'
			rawBirthdayObj.duration = 6
			rawBirthdayObj.resource = 'developers'
			rawBirthdayObj.resourceName = 'Developers'
			rawBirthdayObj.personId = 'person-dev-1'
			rawBirthdayObj.personName = 'Sarah Chen'
			rawBirthdayObj.color = 'var(--color-success, #10b981)'
			rawBirthdayObj.type = 'error'
			rawBirthdayObj.label = 'My Birthday'
			rawBirthdayObj.description = birthdayEnvelope.ciphertext
			rawBirthdayObj.encryptedPayload = birthdayEnvelope
			rawBirthdayObj.ciphertext = birthdayEnvelope.ciphertext
			rawBirthdayObj.isEncrypted = true
			rawBirthdayObj.encryptionAlg = algorithm
			rawBirthdayObj.encryptionKey = key
			rawBirthday = Object.freeze(rawBirthdayObj)
		} else {
			birthday = Object.freeze({
				id: 0,
				date: { recurringRules: [{ unit: 'year', daysOfYear: [{ month: 1, day: 30 }] }], startDate: '2026-01-30', endDate: '2026-02-05' },
				startDate: 'Recurring (year)',
				endDate: '2026-02-05',
				duration: 6,
				resource: 'developers',
				resourceName: 'Developers',
				personId: 'person-dev-1',
				personName: 'Sarah Chen',
				color: 'var(--color-success, #10b981)',
				type: 'error',
				label: 'My Birthday',
				description: 'This is my birthday'
			})
		}
		registerDayTask(birthday, dayTaskMapping)

		generationStatus.value = 'Updating data providers...'
		if (count > 10000) {
			await new Promise(r => setTimeout(r, 0))
		}

		isInternalUpdate = true
		markedDays.value = [birthday].concat(generated)

		calendarMarkedDays.value = Object.freeze(buildCalendarMarkedDays())
		if (options?.dataencrypted) {
			taskProvider.setEncryption({
				enabled: true,
				algorithm: options.algorithm || 'AES-GCM',
				key: options.key || 'katlux-default-test-key-2026',
				fields: ['description']
			})
		} else {
			taskProvider.clearEncryption()
		}

		await taskProvider.setDataChunked(markedDays.value as any[], {
			chunkSize: 50000,
			onProgress: (p: any) => {
				const pct = typeof p === 'number' ? Math.round(p * 100) : (p?.percent ?? 100)
				generationStatus.value = `Updating data providers (${pct}%)...`
			}
		})

		if (options?.dataencrypted) {
			generationStatus.value = 'Updating raw encrypted provider...'
			const sampleRaw = (rawGenerated && rawGenerated[0])
				? rawGenerated
				: generated.slice(0, 50000).map(ev => {
					const r: any = Object.create(RawEncryptedTaskPrototype)
					Object.assign(r, {
						...ev,
						description: ev.ciphertext || ev.encryptedPayload?.ciphertext || '',
						ciphertext: ev.ciphertext || ev.encryptedPayload?.ciphertext || '',
						isEncrypted: true
					})
					return r
				})
			rawEncryptedItems = [rawBirthday].concat(sampleRaw)
			await rawEncryptedProvider.setDataChunked(rawEncryptedItems, { chunkSize: 50000 })
		} else {
			rawEncryptedItems = []
			await rawEncryptedProvider.setDataChunked([])
		}

		updateProviderFilter()
		updateRawEncryptedFilter()
		updateGanttData()
		if (count > 10000) {
			await new Promise(r => setTimeout(r, 0))
		}
		isInitialized = true
	} finally {
		isGenerating.value = false
		generationProgress.value = 100
		generationStatus.value = ''
	}
}

export const decryptTask = async (task: any) => {
	if (!task) return ''
	const payload = (task.description && typeof task.description === 'object' && task.description.__encrypted)
		? task.description
		: task.encryptedPayload
	if (!payload || !payload.__encrypted) {
		return typeof task.description === 'string' ? task.description : (task.ciphertext || '')
	}
	try {
		const cipher = activeEncryptionProvider.value || createEncryptionProvider({
			algorithm: payload.alg || encryptionConfig.value.algorithm,
			key: task.encryptionKey || encryptionConfig.value.key
		})
		return await cipher.decryptValue(payload)
	} catch (err) {
		console.error('Failed to decrypt task:', err)
		return task.ciphertext || ''
	}
}

watch(selectedTask, async (newTask) => {
	if (!newTask) {
		selectedTaskDecryptedDescription.value = ''
		return
	}
	if (typeof newTask.description === 'string') {
		selectedTaskDecryptedDescription.value = newTask.description
	} else if (newTask.isEncrypted || newTask.encryptedPayload || newTask.description?.__encrypted) {
		selectedTaskDecryptedDescription.value = await decryptTask(newTask)
	} else {
		selectedTaskDecryptedDescription.value = newTask.description || ''
	}
})

export function useTaskStore() {
	const bindModalRefs = (refs: ModalRefs) => {
		activeModalRefs = { ...activeModalRefs, ...refs }
	}

	return {
		isDataEncrypted,
		isGenerating,
		generationProgress,
		generationStatus,
		EncryptedTaskPrototype,
		RawEncryptedTaskPrototype,
		encryptionConfig,
		activeEncryptionProvider,
		decryptTask,
		selectedTaskDecryptedDescription,
		generateRecords,
		generateEncryptedEvents,
		definedDays,
		dayTaskMapping,
		dayTaskMap,
		recurringTasks,
		markedDays,
		calendarMarkedDays,
		buildCalendarMarkedDays,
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
		rawEncryptedProvider,
		searchQuery,
		rawSearchQuery,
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
		rawTableSelectedRows,
		rawTableSelectAll,
		rawTableUnselectedRows,
		rawTableCurrentPage,
		rawTablePageSize,
		modalTableSelectedRows,
		modalTableSelectAll,
		modalTableUnselectedRows,
		modalTableCurrentPage,
		modalTablePageSize,
		modalSearchQuery,
		bindModalRefs,
		initData,
		registerDayTask,
		rebuildDayTaskMap,
		generateRandomEvents,
		updateProviderFilter,
		updateRawEncryptedFilter,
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
		TEAMS,
		availableTeams,
		newTaskDuration,
		newTaskEndDate,
		newTaskResource,
		selectedEndDay,
		isEndDatePickerOpen,
		endDatePickerValue,
		updateSelectedEndDay,
		addDaysToDate,
		getDurationInDays,
		parseDateString,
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
	}
}
