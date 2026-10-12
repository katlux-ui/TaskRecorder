### `KSlider` / `KRangeSlider`
- **KSlider Props & Events**:
| Prop / Event | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Slider label |
| `v-model` / `modelValue` | `number` | `0` | Primary two-way binding value |
| `v-model:value` / `value` | `number` | `undefined` | Legacy two-way binding value |
| `min` | `number` | `0` | Minimum possible value |
| `max` | `number` | `100` | Maximum possible value |
| `step` | `number` | `1` | Increment step |
| `disabled` | `boolean` | `false` | Disables slider |
| `@update:modelValue` | `(val: number)` | - | Emitted when slider value changes |
| `@update:value` | `(val: number)` | - | Emitted when slider value changes |

- **KRangeSlider Props & Events**:
| Prop / Event | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Range slider label |
| `v-model` / `modelValue` | `[number, number] \| number[]` | `undefined` | Tuple `[min, max]` two-way binding both handles |
| `v-model:minValue` / `minValue` | `number` | `0` | Lower range handle bound |
| `v-model:maxValue` / `maxValue` | `number` | `100` | Upper range handle bound |
| `min` | `number` | `0` | Minimum possible value |
| `max` | `number` | `100` | Maximum possible value |
| `step` | `number` | `1` | Increment step |
| `disabled` | `boolean` | `false` | Disables range slider |
| `@update:modelValue` | `(val: [number, number])` | - | Emitted when either handle moves |
| `@update:minValue` | `(val: number)` | - | Emitted when lower handle moves |
| `@update:maxValue` | `(val: number)` | - | Emitted when upper handle moves |
