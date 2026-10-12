### `KTree` Item Customization
```pug
KTree(:dataProvider="myProvider")
  template(#item="{ data, node }")
    KGrid(align="center")
      KIcon(:iconname="data.type === 'folder' ? 'folder' : 'file'")
      span {{ data.name }}
      span.badge(v-if="node.hasChildren") {{ node.depth }}
```
