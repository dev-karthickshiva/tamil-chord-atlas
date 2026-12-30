import { createApp } from 'vue'
import App from './App.vue'
import './assets/style.css'
import './assets/buttons.css'
import './assets/print.css'

createApp(App).mount('#app')
document.documentElement.classList.remove('starting')
