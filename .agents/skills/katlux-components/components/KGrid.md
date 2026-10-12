### `KGrid`
- **Purpose**: Flexbox-based layout container.
- **Props**:
| Prop | Type | Default | Accepted Values | Description |
| --- | --- | --- | --- | --- |
| `direction` | `string` | `'row'` | `'row'`, `'column'` | Flex direction |
| `wrap` | `string` | `'wrap'` | `'wrap'`, `'nowrap'` | Flex wrap |
| `flexChild` | `boolean` | `false` | `true`, `false` | Apply flex: 1 to child |
| `align` | `string` | `'start'` | `'start'`, `'center'`, `'end'`, `'stretch'`, `'baseline'` | Align items |
| `justify` | `string` | `'start'` | `'start'`, `'center'`, `'end'`, `'space-between'`, `'around'`, `'evenly'` | Justify content |
| `noGap` | `boolean` | `false` | `true`, `false` | Remove default grid gaps |
| `gap` | `string` | `'1rem'` | Any CSS gap value | Custom gap between items |
| `columns` | `number \| string` | `undefined` | e.g. `4` or `'repeat(12, 1fr)'` | Grid columns layout |
- **Slots**:
| Slot | Scope | Description |
| --- | --- | --- |
| `default` | None | Primary content grid items |
