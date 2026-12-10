<template>
    <div v-if="visible" class="toast-box">
        <div class="toast" :class="type">
            <img class="img-fluid" :src="type === 'success' ? success : error" alt="icon" />
            <div class="content">
                <div class="title">{{ title }}</div>
                <div class="message">{{ message }}</div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import success from '@/assets/icons/success.svg';
import error from '@/assets/icons/error.svg';

const props = defineProps({
    title: String,
    message: String,
    type: { type: String, default: 'success' }, // 'success' or 'error'
    duration: { type: Number, default: 4000 }
});

const visible = ref(false);

watch(() => props.message, (msg) => {
    if (msg && msg.length > 0) {
        visible.value = true;
        setTimeout(() => {
            visible.value = false;
        }, props.duration);
    }
});

</script>