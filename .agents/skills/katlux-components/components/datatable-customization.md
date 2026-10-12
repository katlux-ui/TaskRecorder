### `KDatatable` Cell Customization
```pug
KDatatable(:dataProvider="myProvider" :visibleFields="['id', 'status']")
  template(#cell-id="{ value }")
    span(style="color: red") # {{ value }}
  
  template(#cell-status="{ row, value }")
    KIcon(:iconname="value === 'success' ? 'check' : 'close'")
    span {{ value }}
```

---

## 2.7. eCommerce Block Components (`@katlux/block-ecommerce`)
