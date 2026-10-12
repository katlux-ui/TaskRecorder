### `KBarChart`
- **Purpose**: Versatile bar chart supporting simple, clustered, stacked, vertical, and horizontal orientations.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data source |
| `categoryField` | `string` | `'category'` | Key for categorical axis labels |
| `valueField` | `string` | `'value'` | Key for numeric bar lengths |
| `groupField` | `string` | `undefined` | Key for clustering or stacking subgroups |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Bar orientation direction |
| `mode` | `'simple' \| 'clustered' \| 'stacked'` | `'simple'` | Grouping display mode |
| `animated` | `boolean` | `true` | Bar height growth animation |
| `zoomable` | `boolean` | `true` | Interactive zoom support |
| `wheelNavigation` | `boolean` | `true` | Wheel zoom/pan support |
| `maxZoom` | `number` | `10` | Max zoom factor |
| `colors` | `string[]` | `undefined` | Color palette array |
| `backgroundColor` | `string` | `undefined` | Canvas background |
| `showLegend` | `boolean` | `true` | Displays legend |
| `xAxisTitle` | `string` | `undefined` | Label on X axis |
| `yAxisTitle` | `string` | `undefined` | Label on Y axis |
