### `KLineChart`
- **Purpose**: Interactive multi-series line chart with optional smooth curves, markers, tooltips, and wheel navigation.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data provider or raw array of data points |
| `xField` | `string` | `'x'` | Key for horizontal X-axis values |
| `yField` | `string` | `'y'` | Key for vertical Y-axis values |
| `seriesField` | `string` | `undefined` | Key for multi-series grouping |
| `animated` | `boolean` | `true` | Enables path entrance animations |
| `zoomable` | `boolean` | `true` | Enables drag-box and interactive zooming |
| `wheelNavigation` | `boolean` | `true` | Enables scroll-wheel zooming and panning |
| `maxZoom` | `number` | `10` | Maximum zoom magnification factor |
| `colors` | `string[]` | `undefined` | Array of theme color hex/CSS codes |
| `backgroundColor` | `string` | `undefined` | Chart canvas background |
| `showLegend` | `boolean` | `true` | Displays color-coded legend |
| `xAxisTitle` | `string` | `undefined` | Label displayed on X axis |
| `yAxisTitle` | `string` | `undefined` | Label displayed on Y axis |
