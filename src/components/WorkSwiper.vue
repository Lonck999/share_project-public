<template>
    <Swiper :modules="[Navigation, Pagination, Keyboard]" :loop="images.length > 1" :navigation="images.length > 1"
        :pagination="images.length > 1 ? { dynamicBullets: true, dynamicMainBullets: 5 } : false"
        :key="images.length > 1 ? 'with-loop' : 'no-loop'" :keyboard="{ enabled: true }" tabindex="0" class="mySwiper"
        @swiper="onReady" @slideChange="onSlideChange">
        <SwiperSlide v-for="(item, index) in images" :key="index">
            <img :src="item.img" class="slide-img" :alt="item.title" />
        </SwiperSlide>
    </Swiper>
</template>

<script setup>
import { ref, watch } from 'vue';
import { Swiper, SwiperSlide } from 'swiper/vue';
import { Navigation, Pagination, Keyboard } from 'swiper/modules';
import { nextTick } from 'vue';

const props = defineProps({
    images: {
        type: Array,
        required: true
    },
    thumbRefs: {
        required: true
    },
    modelValue: {
        type: Number,
        required: true
    },
});

const emit = defineEmits(['update:modelValue']);

const swiperIns = ref(null);

const onReady = (swiper) => {
    swiperIns.value = swiper;
}

watch(
    () => props.modelValue,
    (val) => {
        const s = swiperIns.value;
        if (!s || typeof val !== 'number') return;
        // 已經在該張就不重複切
        if (s.realIndex === val) return;
        // loop 與否用不同 API
        s.params.loop ? s.slideToLoop(val) : s.slideTo(val);
    }
)

const onSlideChange = (swiper) => {
    emit('update:modelValue', swiper.realIndex);
    const thumbs = Array.isArray(props.thumbRefs) ? props.thumbRefs : props.thumbRefs?.value;
    nextTick(() => {
        const activeEl = props.thumbRefs[swiper.realIndex];
        activeEl?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    })
}
</script>
