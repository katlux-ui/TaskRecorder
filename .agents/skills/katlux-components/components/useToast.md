### Global Notification Queue (`useToast()`)
Imperative notification composable accessible across any component, store, or composable:
```ts
const toast = useToast()

// Variant shortcuts
toast.success('Record created!')
toast.error('Failed to update')
toast.warning('Check connection')
toast.info('New message received')
toast.primary('System announcement')

// Custom configuration and positions
toast.show('Custom Alert', {
  title: 'Network Sync',
  position: 'bottom-right', // 'top-right' | 'top-left' | 'top-center' | 'bottom-right' | 'bottom-left' | 'bottom-center'
  duration: 4000,
  pauseOnHover: true,
  onClose: () => console.log('Closed')
})

// Dismissal
toast.dismiss(id)
toast.clear() // Clear all toasts
toast.clear('top-right') // Clear specific position
```
- **Auto-Mounting**: `KToastContainer` is mounted automatically to `document.body` by `@katlux/toolkit`, requiring zero boilerplate in consumer projects.
