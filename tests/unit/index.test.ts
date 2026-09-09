import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Index from '../../app/pages/index.vue'

describe('Index Page', () => {
  it('renders the task recorder title', () => {
    // Mount with global stubs for Katlux components used in index.vue
    const wrapper = mount(Index, {
      global: {
        stubs: {
          NuxtLayout: { template: '<div><slot /></div>' },
          KGrid: { template: '<div><slot /></div>' },
          KTabs: true,
          KTabItem: true,
          KPanel: true,
          KCalendar: true,
          KTextbox: true,
          KDatatable: true,
          KModal: true,
          KDatePicker: true,
          KTextarea: true,
          KButton: true
        }
      }
    })
    
    // Check if the title text exists
    expect(wrapper.text()).toContain('Task Recorder')
  })
})
