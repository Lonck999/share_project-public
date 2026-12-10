<template>
    <div class="pagination">
        <!-- prev -->
        <button @click="prevPage" :disabled="currentPage === 1">
            <img class="img-fluid" :src="arrow_left" alt="arrow_left" />
        </button>

        <!-- current -->
        <button v-for="(page, index) in pageNumbers" :key="index" class="page-item"
            :class="{ active: page === currentPage, disabled: page === '...' }" @click="goToPage(page)"
            :disabled="page === '...'">
            <span>{{ page }}</span>
        </button>

        <!-- next -->
        <button @click="nextPage" :disabled="currentPage === totalPages">
            <img class="img-fluid" :src="arrow_right" alt="arrow_right" />
        </button>
    </div>
</template>

<script setup>
import { computed } from 'vue';
import arrow_left from '@/assets/icons/arrow_left_w.svg';
import arrow_right from '@/assets/icons/arrow_right_w.svg';

const props = defineProps({
    currentPage: Number,
    totalPages: Number,
});

const emit = defineEmits(['update:currentPage']);

const goToPage = (page) => {
    if (page !== '...') emit('update:currentPage', page);
}
const prevPage = () => {
    if (props.currentPage > 1) emit('update:currentPage', props.currentPage - 1)
}
const nextPage = () => {
    if (props.currentPage < props.totalPages) emit('update:currentPage', props.currentPage + 1)
}

// 分頁邏輯
const pageNumbers = computed(() => {
    const total = props.totalPages;
    const current = props.currentPage;
    if (total <= 5) {
        return Array.from({ length: total }, (_, i) => i + 1);
    } else {
        const pages = [];
        if (current <= 3) {
            pages.push(1, 2, 3, 4, '...', total);
        } else if (current >= total - 2) {
            pages.push(1, '...', total - 3, total - 2, total - 1, total);
        } else {
            pages.push(1, '...', current - 1, current, current + 1, '...', total);
        }
        return pages
    }
});
</script>
