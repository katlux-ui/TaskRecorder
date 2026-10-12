### 2.2.2 Form & Input Validation Architecture
Katlux provides a standardized, reactive validation system built directly into all form components (`KTextbox`, `KMaskTextbox`, `KTextarea`, `KCombobox`, `KRadiobox`, `KCheckbox`, `KDatePicker`, `KDateTimePicker`, `KTreePicker`, `KCompositeInput`).

#### Universal Validation Props
Every input component accepts:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Semantic validation state. Applies thematic border classes (`is-success`, `is-warning`, `is-error`) via active preset CSS variables. |
| `validationText` | `string` | `''` | User-facing feedback message displayed immediately below the input. Only visible when `validation` is `'success'`, `'warning'`, or `'error'`. |

#### Semantic States & Design Tokens
- **`null` (Clean / Default)**: Neutral state. Default input borders (`var(--border-color)`), no validation text rendered.
- **`'success'`**: Constraint met / verified. Accented with `var(--success-500)` and green feedback text.
- **`'warning'`**: Advisory condition (e.g. approaching character limit, weak password, or asynchronous check pending). Accented with `var(--warning-500)`.
- **`'error'`**: Constraint violated (e.g. required field empty, format failure, server conflict). Accented with `var(--danger-500)`.

#### Standard Implementation Patterns

1. **Reactive Computed Rules (Real-Time)**:
```typescript
const email = ref('')
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const emailValidation = computed(() => {
  if (!email.value) return null
  if (emailRegex.test(email.value)) return 'success'
  if (email.value.includes('@') && !email.value.includes('.')) return 'warning'
  return 'error'
})

const emailValidationText = computed(() => {
  if (!email.value) return ''
  if (emailRegex.test(email.value)) return 'Valid email format'
  if (email.value.includes('@') && !email.value.includes('.')) return 'Incomplete domain extension'
  return 'Please enter a valid email address'
})
```
```pug
KTextbox(
  v-model="email"
  type="email"
  placeholder="user@example.com"
  :validation="emailValidation"
  :validationText="emailValidationText"
  showClear
)
```

2. **Debounced Asynchronous / Remote Validation**:
```typescript
const username = ref('')
const asyncValidation = ref<'success' | 'warning' | 'error' | null>(null)
const asyncValidationText = ref('')
let timer: ReturnType<typeof setTimeout> | null = null

watch(username, (val) => {
  if (timer) clearTimeout(timer)
  const clean = val.trim()
  if (!clean) {
    asyncValidation.value = null
    asyncValidationText.value = ''
    return
  }
  // Set in-flight warning state
  asyncValidation.value = 'warning'
  asyncValidationText.value = `Checking availability for "${clean}"...`

  timer = setTimeout(async () => {
    const isTaken = ['admin', 'root', 'support'].includes(clean.toLowerCase())
    if (isTaken) {
      asyncValidation.value = 'error'
      asyncValidationText.value = `Username "${clean}" is already taken`
    } else {
      asyncValidation.value = 'success'
      asyncValidationText.value = `Username "${clean}" is available!`
    }
  }, 400)
})
```

3. **Complete Form Submission Handling**:
```typescript
const form = reactive({ name: '', email: '', terms: false })
const submitted = ref(false)

const formErrors = computed(() => {
  const errs: string[] = []
  if (!form.name.trim()) errs.push('Full Name is required')
  if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.push('Valid Email is required')
  if (!form.terms) errs.push('You must accept the terms of service')
  return errs
})

function getFieldState(field: keyof typeof form) {
  if (!submitted.value) return null
  if (field === 'name') return form.name.trim() ? 'success' : 'error'
  if (field === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? 'success' : 'error'
  if (field === 'terms') return form.terms ? 'success' : 'error'
  return null
}

function submitForm() {
  submitted.value = true
  if (formErrors.value.length === 0) {
    // Dispatch validated payload to backend
  }
}
```
```pug
KAlert(v-if="submitted && formErrors.length > 0" type="danger" title="Validation Errors")
  ul
    li(v-for="err in formErrors" :key="err") {{ err }}

KTextbox(
  v-model="form.name"
  :validation="getFieldState('name')"
  validationText="Full Name is required"
  placeholder="Name"
)
KButton(type="primary" @click="submitForm") Submit
```

---

## 2.3. Data & Advanced Display
