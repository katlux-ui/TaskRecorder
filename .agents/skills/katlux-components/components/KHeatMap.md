### `KHeatMap`
- **Purpose**: Two-dimensional matrix heat grid visualizing values with continuous color gradients.
- **Props**:
| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dataProvider` | `ADataProvider \| any[]` | `undefined` | Data source |
| `rowField` | `string` | `'row'` | Vertical matrix row key |
| `columnField` | `string` | `'column'` | Horizontal matrix column key |
| `valueField` | `string` | `'value'` | Numeric matrix cell value key |
| `colorLow` | `string` | `undefined` | Minimum intensity gradient color |
| `colorHigh` | `string` | `undefined` | Maximum intensity gradient color |
| `colors` | `string[]` | `undefined` | Custom multi-stop gradient array |
| `backgroundColor` | `string` | `undefined` | Canvas background |
| `showLegend` | `boolean` | `true` | Gradient legend bar |
| `xAxisTitle` | `string` | `undefined` | Label on horizontal axis |
| `yAxisTitle` | `string` | `undefined` | Label on vertical axis |

- **Example Chart Usage (Pug)**:
```pug
KLineChart(
  :dataProvider="salesProvider"
  xField="date"
  yField="revenue"
  seriesField="channel"
  :animated="true"
  :zoomable="true"
)
```

---

## 2.9. Directives Reference
