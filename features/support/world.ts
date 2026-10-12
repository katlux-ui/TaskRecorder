import { Window } from 'happy-dom'
import { setWorldConstructor, World, Before, After } from '@cucumber/cucumber'
import { mount, VueWrapper } from '@vue/test-utils'
import Index from '../../app/pages/index.vue'

export class TaskRecorderWorld extends World {
  wrapper?: VueWrapper<any>
  window?: Window

  async initApp(initialTaskCount = 0) {
    const window = new Window()
    global.window = window as any
    global.document = window.document as any
    try {
      global.navigator = window.navigator as any
    } catch {
      try {
        Object.defineProperty(global, 'navigator', { value: window.navigator, configurable: true })
      } catch {}
    }
    global.HTMLElement = window.HTMLElement as any

    this.window = window
    this.wrapper = mount(Index, {
      global: {
        stubs: {
          NuxtLayout: { template: '<div class="nuxt-layout"><slot /></div>' },
          KGrid: { template: '<div class="k-grid"><slot /></div>' },
          KTabs: { template: '<div class="k-tabs"><slot /></div>' },
          KTabItem: { template: '<div class="k-tab-item"><slot /></div>' },
          KPanel: { template: '<div class="k-panel"><slot /></div>' },
          KCalendar: { template: '<div class="k-calendar"><slot /></div>' },
          KTextbox: { 
            props: ['modelValue', 'placeholder'],
            template: '<input class="k-textbox" :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />' 
          },
          KDatatable: {
            props: ['dataProvider', 'visibleFields', 'columnHeaders', 'rowActions'],
            template: '<div class="k-datatable"><table><tbody><tr v-for="row in dataProvider?.filteredData?.value || dataProvider?.filteredData || dataProvider?.allData?.value || dataProvider?.allData || []" :key="row.id"><td>{{ row.label }}</td><td>{{ row.description }}</td><td>{{ row.startDate }}</td></tr></tbody></table></div>'
          },
          KModal: { 
            template: '<div class="k-modal" v-if="isOpen"><slot name="header" /><slot name="content" /><slot name="footer" /></div>',
            data() {
              return { isOpen: false }
            },
            methods: {
              openModal() { this.isOpen = true },
              closeModal() { this.isOpen = false }
            }
          },
          KDatePicker: { template: '<input class="k-datepicker" />' },
          KTextarea: { 
            props: ['modelValue', 'placeholder'],
            template: '<textarea class="k-textarea" :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />' 
          },
          KButton: { template: '<button class="k-button" @click="$emit(\'click\')"><slot /></button>' },
          KSlider: { template: '<div class="k-slider" />' },
          KGantt: { template: '<div class="k-gantt" />' },
          KContextMenu: { template: '<div class="k-context-menu"><slot /></div>' }
        }
      }
    })
  }
}


