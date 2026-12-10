import { createApp } from "vue";
import App from "./App.vue";
import "@/assets/scss/style.css";
import "vue-select/dist/vue-select.css";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import router from "@/router";

import axios from "axios";

createApp(App).use(router).mount("#app");

axios.defaults.baseURL = "/CmsApi/api/";