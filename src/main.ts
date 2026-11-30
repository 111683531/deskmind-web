import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia()) // 必须先装 Pinia，路由守卫里才能调用 useAuthStore()
app.use(router)
app.use(ElementPlus)

app.mount('#app')