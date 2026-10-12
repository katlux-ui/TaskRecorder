### `KScatterChart`
- **Purpose**: Scatter and bubble chart plotting multi-dimensional coordinates with variable bubble sizes.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data source |
| `xField` | `string` | `'x'` | Horizontal coordinate key |
| `yField` | `string` | `'y'` | Vertical coordinate key |
| `seriesField` | `string` | `undefined` | Series group key |
| `sizeField` | `string` | `undefined` | Optional bubble diameter scale key |
| `labelField` | `string` | `undefined` | Point tooltip label key |
| `animated` | `boolean` | `true` | Point entrance animation |
| `zoomable` | `boolean` | `true` | Interactive zoom support |
| `wheelNavigation` | `boolean` | `true` | Wheel zoom/pan support |
| `maxZoom` | `number` | `10` | Max zoom factor |
| `colors` | `string[]` | `undefined` | Series color palette |
| `backgroundColor` | `string` | `undefined` | Canvas background |
| `showLegend` | `boolean` | `true` | Displays legend |
| `xAxisTitle` | `string` | `undefined` | Label on X axis |
| `yAxisTitle` | `string` | `undefined` | Label on Y axis |
