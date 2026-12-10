<!-- components/CardItem.vue -->
<template>
    <div class="card">
        <img class="img-fluid card-img" :src="path" alt="case-img" />
        <div class="overlay">
            <span class="type-group">{{ performanceType }} / {{ layout }}</span>
            <div class="title">{{ title }}</div>
            <button class="btn" @click="emit('show-detail')">了解更多</button>
        </div>
    </div>
</template>

<script setup>
defineProps({
    performanceCaseId: Number,
    path: String,
    title: String,
    performanceType: String,
    layout: String,
    typeName: String,
})
const emit = defineEmits(['show-detail']);
</script>