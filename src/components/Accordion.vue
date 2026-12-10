<template>
    <div class="accordion">
        <div class="accordion-item" v-for="(item, index) in items" :key="index">
            <div class="accordion-header" @click="toggle(index)" :class="{ 'active': activeIndices.includes(index) }">
                <div class="title-container">
                    <span class="number">{{ '0' + (index + 1) }}</span>
                    <div class="title-line"></div>
                    <span class="text">{{ item.title }}</span>
                </div>
                <div class="icon-container">
                    <img class="img-fluid header-icon" :src="arrow_down" alt="arrow_down" />
                    <div class="icon-background"></div>
                </div>
            </div>
            <div class="line" :class="{ 'is-expanded': activeIndices.includes(index) }"></div>
            <div class="accordion-body" :ref="el => bodyRefs[index] = el"
                :class="{ 'is-expanded': activeIndices.includes(index) }">
                <div v-for="(content, idx) in item.contents" :key="idx" class="body-item">
                    <div class="title-container">
                        <div class="title-index">{{ idx + 1 }}</div>
                        <div class="sub-title">{{ content.subTitle }}</div>
                        <div class="description">{{ content.description }}</div>
                    </div>
                    <img class="img-fluid item-img" :src="content.image" alt="content image" />
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue';
import arrow_down from '@/assets/icons/arrow_down.svg';

const props = defineProps({
    items: {
        type: Array,
        required: true
    },
    defaultActiveIndices: {
        type: Array,
        default: () => [0]  // 預設展開第一個項目
    }
});

// 追蹤展開的索引清單（可多選）
const activeIndices = ref([...props.defaultActiveIndices]);
const bodyRefs = ref([])

onMounted(() => {
    nextTick(setHeights)
})

// 處理點擊事件，控制展開/收起
function toggle(index) {
    if (activeIndices.value.includes(index)) {
        // 如果該項目已經展開，點擊後收起
        activeIndices.value = activeIndices.value.filter(i => i !== index);
    } else {
        // 如果該項目尚未展開，則展開該項目
        activeIndices.value.push(index);
    }
    nextTick(setHeights)
}

function setHeights() {
    bodyRefs.value.forEach((el, i) => {
        if (!el) return
        const isOpen = activeIndices.value.includes(i)
        el.style.maxHeight = isOpen ? (el.scrollHeight + 96) + 'px' : '0px'
    })
}

</script>