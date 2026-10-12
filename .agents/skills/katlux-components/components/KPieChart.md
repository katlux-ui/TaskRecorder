### `KPieChart`
- **Purpose**: Pie and donut chart with animated arcs, slice highlights, percentages, and legend.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data source |
| `labelField` | `string` | `'label'` | Slice category label key |
| `valueField` | `string` | `'value'` | Numeric slice magnitude key |
| `donut` | `boolean` | `false` | When true, renders with an inner cutout ring |
| `animated` | `boolean` | `true` | Arc expansion animation |
| `colors` | `string[]` | `undefined` | Slice color palette |
| `backgroundColor` | `string` | `undefined` | Canvas background |
| `showLegend` | `boolean` | `true` | Displays legend |
| `title` | `string` | `undefined` | Chart title |
