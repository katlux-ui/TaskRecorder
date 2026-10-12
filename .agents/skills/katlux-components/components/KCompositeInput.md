### `KCompositeInput`
- **Purpose**: Combines a selection `KCombobox` with a secondary input element. Each selection item can define its own input component type and configuration via `inputConfig`, enabling use cases like contact type selectors, cascading comboboxes, and per-language inputs.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | There will be a label. |
| `selectionValue` | `any` | `null` | Current selection (e.g., language code) |
| `inputValue` | `any` | `''` | Input value for the active selection |
| `modelValue` | `ICompositeItem[]` | `[]` | Collection of active selection-value pairs |
| `dataProvider` | `ADataProvider` | **Required** | Data source for the selection combobox |
| `type` | `string` | `'textbox'` | Default input type: `'textbox'`, `'textarea'`, `'maskedtextbox'`, `'combobox'`, `'datepicker'`, `'datetimepicker'`, `'hourpicker'`. Can be overridden per-selection via `inputConfig`. |
| `selectionSide` | `string` | `'left'` | `'left'` or `'right'` |
| `inputType` | `string` | `'text'` | Default HTML input type (for `textbox` only). Per-selection `inputConfig.inputType` takes priority. |
| `mask` | `string` | `''` | Default mask pattern (for `maskedtextbox` only). Per-selection `inputConfig.mask` takes priority. |
| `labelField` | `string` | `'label'` | Combobox label field |
| `valueField` | `string` | `'value'` | Combobox value field |
| `placeholder` | `string` | `'Select...'` | Combobox placeholder |
| `inputPlaceholder`| `string` | `''` | Default main input placeholder. Per-selection `inputConfig.placeholder` takes priority. |
| `searchbox` | `boolean` | `false` | Enable searchbox for the selection combobox |
| `inputFormat` | `string` | `undefined` | Default format for date/time pickers. Per-selection `inputConfig.inputFormat` takes priority. |
| `showClear` | `boolean` | `false` | Default show clear icon. Per-selection `inputConfig.showClear` takes priority. |
| `teleportTo` | `string` | `undefined` | Target element for dropdown teleportation |
| `fullWidth` | `boolean` | `true` | Whether the dropdown should match at least the anchor width |
| `inputConfigField`| `string` | `'inputConfig'` | Field name on selection items that contains `ICompositeInputConfig` |
| `validateAll` | `boolean` | `false` | When false, only the active selection's input is validated. When true, all items are validated. |
| `singleValue` | `boolean` | `false` | When true, the component maintains a single unified input value instead of managing independent values per selection item. |
| `validation` | `'success' \| 'warning' \| 'error' \| null` | `null` | Global validation state. Per-selection `inputConfig.validation` takes priority. |
| `validationText`| `string` | `''` | Global validation message. Per-selection `inputConfig.validationText` takes priority. |

- **Per-Selection Config (`ICompositeInputConfig`)**: Each item in the `dataProvider` can include an `inputConfig` field (configurable via `inputConfigField` prop) with these properties:
| Property | Type | Description |
| --- | --- | --- |
| `type` | `CompositeInputType` | Input component to render (`'textbox'`, `'combobox'`, `'maskedtextbox'`, etc.) |
| `inputType` | `string` | HTML input type for textbox (`'email'`, `'tel'`, `'number'`, etc.) |
| `mask` | `string` | Mask pattern for maskedtextbox |
| `placeholder` | `string` | Input placeholder text |
| `showClear` | `boolean` | Show clear button |
| `inputDataProvider` | `ADataProvider` | For combobox type: separate data source for the secondary input |
| `inputLabelField` | `string` | For combobox type: label field for the secondary combobox |
| `inputValueField` | `string` | For combobox type: value field for the secondary combobox |
| `inputSearchbox` | `boolean` | For combobox type: enable searchbox |
| `inputFormat` | `string` | For date/time pickers: date or time format pattern |
| `validation` | `string` | Per-selection validation state |
| `validationText` | `string` | Per-selection validation message |

- **Config Resolution**: Per-item `inputConfig` → component-level props → defaults.
- **Events**:
| Event | Payload | Description |
| --- | --- | --- |
| `update:selectionValue`| `any` | Fired when the active selection changes |
| `update:inputValue` | `any` | Fired when the active input value changes |
| `update:modelValue` | `ICompositeItem[]` | Fired when the multi-value collection updates |

- **Usage Examples**:
```typescript
// Contact types with per-selection input config
const contactTypes = [
  { label: 'Email', code: 'email', inputConfig: { type: 'textbox', inputType: 'email', placeholder: 'user@example.com' } },
  { label: 'Phone', code: 'phone', inputConfig: { type: 'maskedtextbox', mask: '+99 (999) 999-9999' } },
]

// Cascading combobox (Country → City)
const countries = [
  { label: 'Turkey', code: 'tr', inputConfig: { type: 'combobox', inputDataProvider: turkishCitiesDP, inputLabelField: 'name' } },
  { label: 'Germany', code: 'de', inputConfig: { type: 'combobox', inputDataProvider: germanCitiesDP, inputLabelField: 'name' } },
]
```
