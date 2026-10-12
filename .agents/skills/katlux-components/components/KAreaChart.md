### `KAreaChart`
- **Purpose**: Area chart component displaying volume/trends beneath lines with support for stacked and unstacked modes.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data provider or raw data array |
| `xField` | `string` | `'x'` | Key for horizontal X-axis values |
| `yField` | `string` | `'y'` | Key for vertical Y-axis values |
| `seriesField` | `string` | `undefined` | Key for multi-series grouping |
| `stacked` | `boolean` | `false` | When true, stacks series areas cumulatively |
| `animated` | `boolean` | `true` | Enables path entrance animations |
| `zoomable` | `boolean` | `true` | Enables interactive zooming |
| `wheelNavigation` | `boolean` | `true` | Enables mouse-wheel zoom & pan |
| `maxZoom` | `number` | `10` | Maximum zoom magnification factor |
| `colors` | `string[]` | `undefined` | Color palette array |
| `backgroundColor` | `string` | `undefined` | Canvas background |
| `showLegend` | `boolean` | `true` | Displays legend |
| `xAxisTitle` | `string` | `undefined` | Label displayed on X axis |
| `yAxisTitle` | `string` | `undefined` | Label displayed on Y axis |
