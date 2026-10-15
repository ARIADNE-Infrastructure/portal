import './style.css';
import { createApp } from 'vue';
import router from './router';
import VueClickAway from 'vue3-click-away';
import App from './App.vue';

createApp(App)
  .use(router)
  .use(VueClickAway)
  .mount('#app');
