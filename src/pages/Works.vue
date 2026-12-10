<template>
    <PageFrame :loading="loading">
        <div class="works">
            <div class="works-header">
                <div class="heading-group">
                    <span class="txt-1">Works</span>
                    <span class="txt-2">案例分享</span>
                </div>
            </div>
            <div class="works-content">
                <!-- 風格選擇 -->
                <div class="select-box">
                    <v-select class="select-scroll" v-model="selected" :options="typesOps" label="label"
                        :reduce="option => option.value" placeholder="請選擇一項" @update:modelValue="onTypeChange">
                        <template #open-indicator>
                            <img class="img-fluid vs__open-indicator" :src="add" alt="add" />
                        </template>
                    </v-select>
                </div>
                <!-- 內容 -->
                <div class="card-group">
                    <CardItem v-for="(item, index) in displayedCards" :key="index" :path="item.path" :title="item.title"
                        :performanceType="item.performanceType" :layout="item.layout" @show-detail="openDetail(item)" />
                </div>
                <!-- 頁數 -->
                <PaginationBar :current-page="currentPage" :total-pages="totalPages"
                    @update:currentPage="currentPage = $event" />
                <div v-if="!reachedEnd" class="showMore-box">
                    <button class="showMore-btn" @click="loadMore"
                        :disabled="resData.length < getPageSize(screenWidth)">載入更多</button>
                </div>
            </div>
            <!-- PopUp -->
            <div v-if="isOpen" class="popup" @click.self="handleBackdropClick">
                <div class="popup-inner" :class="{
                    'opened': opened,
                    'is-dragging': isDragging,
                    closing: isClosing
                }" ref="popupRef">
                    <!-- 關閉鍵 -->
                    <button class="close-btn" @click="isOpen = false">
                        <img :src="circle_close" class="close-img" :alt="circle_close" />
                    </button>
                    <div class="inner-group">
                        <!-- 手機操作條 -->
                        <div class="grabber" @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd">
                            <img :src="resize_indicator" class="img-fluid" :alt="resize_indicator" />
                        </div>

                        <!-- 輪播圖 -->
                        <div class="swiper-box">
                            <WorkSwiper :images="images" :thumbRefs="thumbRefs" v-model="activeIndex" />
                        </div>
                        <div class="content-group">
                            <div class="txt-group">
                                <!-- 標題 -->
                                <div class="title">
                                    {{ picData.title }}
                                </div>
                                <!-- 房型 -->
                                <div class="style-group">
                                    <div class="group">
                                        <div class="txt1">風格</div>
                                        <div class="txt2">{{ picData.typeName }}</div>
                                    </div>
                                    <div class="group">
                                        <div class="txt1">類型</div>
                                        <div class="txt2">{{ picData.performanceType }}</div>
                                    </div>
                                    <div class="group">
                                        <div class="txt1">格局</div>
                                        <div class="txt2">{{ picData.layout }}</div>
                                    </div>
                                </div>
                                <!-- 手機板輪播 -->
                                <div class="mobile-swiper-box">
                                    <WorkSwiper :images="images" :thumbRefs="thumbRefs" v-model="activeIndex" />
                                </div>
                                <!-- 內容 -->
                                <div class="content">
                                    <div class="content-title">介紹</div>
                                    <div class="txt">
                                        {{ picData.content }}
                                    </div>
                                </div>
                            </div>
                            <!-- 圖片群組 -->
                            <div class="pic-group">
                                <img v-for="(item, index) in images" :key="index" :src="item.img" class="img-fluid"
                                    :class="{ active: index === activeIndex }" :ref="el => thumbRefs[index] = el"
                                    alt="item-img" @click="onThumbClick(index)" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </PageFrame>
</template>
<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';
import vSelect from "vue-select";
import PageFrame from '@/layout/PageFrame.vue';
import { getSingleCase, getCaseList } from '@/assets/js/api';
import { typesOps } from '@/assets/js/selectData';
import CardItem from '@/components/CardItem.vue';
import WorkSwiper from '@/components/WorkSwiper.vue';
import PaginationBar from '@/components/Pagination.vue';
import add from '@/assets/icons/add.svg';
import circle_close from '@/assets/icons/circle_close.svg';
import resize_indicator from '@/assets/icons/resize_indicator.svg';
import noImg from '@/assets/img/works/noImg.svg';

let rafId = 0;
let loadingTimer = null;

// 過場動畫
const loading = ref(true);

// 裝置大小
const screenWidth = ref(window.innerWidth);
const onResize = () => (screenWidth.value = window.innerWidth);

// 後端資料
const resData = ref([]);
const totalPages = ref(1);
const reachedEnd = ref(false);

// 裝置大小相關參數
const getPageSize = (w) => (w >= 1200 ? 12 : w < 768 ? 3 : 6);
const Mode = { PAGINATION: 'pagination', LOAD_MORE_MD: 'loadMoreMd', LOAD_MORE_SM: 'loadMoreSm' };
const displayMode = computed(() => (screenWidth.value >= 1200 ? Mode.PAGINATION : screenWidth.value >= 768 ? Mode.LOAD_MORE_MD : Mode.LOAD_MORE_SM));

// 資料格式
const paramData = reactive({
    type: '',
    performanceCaseId: '',
    keyword: '',
    isPage: true,
    currentPage: 1,
    pageSize: getPageSize(screenWidth.value),
    orderBy: '',
    isDesc: true
})

// 監聽裝置寬度
watch(screenWidth, (w) => {
    paramData.pageSize = getPageSize(w);
})

// 請求事件
const getWorkList = async (force = false) => {
    try {
        const payload = { ...paramData };
        const res = await getCaseList(payload);
        const data = res?.data?.infos ?? res?.data ?? [];

        if (paramData.currentPage !== 1) {
            if (Array.isArray(data)) resData.value.push(...data);
        } else {
            resData.value = Array.isArray(data) ? data : [];
        }

        if (data.length < getPageSize(screenWidth.value)) {
            reachedEnd.value = true;
        } else {
            reachedEnd.value = false;
        }

        const tp = res?.data?.totalCount;
        totalPages.value = Math.max(1, Math.ceil(tp / getPageSize(screenWidth.value)));
    } catch (err) {
        console.error('getCaseList error:', err);
        resData.value = [];
        totalPages.value = 1;
    }
}

const getSingleWork = async (item) => {
    try {
        const res = await getSingleCase(item.performanceCaseId);
        const d = res?.data?.info ?? res?.data ?? {};

        picData.value = {
            title: d?.title ?? item.title ?? '',
            typeName: item.typeName ?? '',
            performanceType: d?.performanceType ?? '',
            layout: d?.layout ?? '',
            content: d?.content ?? ''
        }

        images.value = [];

        const imgs = (d?.performanceCaseImages ?? [])
            .map((img) => ({
                img: img?.path ?? '',
            }))
            .filter((i) => !!i.img)

        images.value = imgs.length ? imgs : [{ img: noImg }];

        // if (imgs.length) images.value = imgs;

    } catch (err) {
        console.error('getSingleCase error:', err)
    }
}

// select 事件
const selected = ref('');
const onTypeChange = async (value) => {
    selected.value = value;
    paramData.type = value;
    paramData.currentPage = 1;
    reachedEnd.value = false;
    if (displayMode.value !== Mode.PAGINATION) {
        paramData.pageSize = getPageSize(screenWidth.value)
    }
    await getWorkList();
}

// card 資料
const cardList = computed(() =>
    (resData.value ?? []).map((item) => ({
        performanceCaseId: item?.performanceCaseId,
        path: item?.performanceCaseImage?.path || noImg,
        title: item?.title ?? '',
        performanceType: item?.performanceType ?? '',
        layout: item?.layout ?? '',
        typeName: item?.typeName ?? '',
    }))
);

// 分頁參數
const currentPage = ref(1);
const visibleCount = ref(0);

// 監聽分頁變動請求資料
watch(currentPage, async (p) => {
    if (displayMode.value === Mode.PAGINATION) {
        paramData.currentPage = p;
        await getWorkList();
    }
})

// 顯示改變時重新請求
watch(
    displayMode,
    async (mode) => {
        if (mode === Mode.PAGINATION) {
            visibleCount.value = 0;
            await getWorkList();
        } else {
            resData.value = [];
            visibleCount.value = mode === Mode.LOAD_MORE_MD ? 6 : 3;
            paramData.currentPage = 1;
            paramData.pageSize = getPageSize(screenWidth.value);
            await getWorkList(true);
        }
    },
    { immediate: true }
)

const loadMore = async () => {
    if (displayMode.value === Mode.LOAD_MORE_MD) visibleCount.value += 6;
    else if (displayMode.value === Mode.LOAD_MORE_SM) visibleCount.value += 3;
    paramData.currentPage++;
    await getWorkList(true);
}

const displayedCards = computed(() => {
    if (displayMode.value === Mode.PAGINATION) {
        return cardList.value;
    }
    // 前端載入更多
    return cardList.value.slice(0, visibleCount.value);
})

// popup 參數
const isOpen = ref(false);
const opened = ref(false);
const isClosing = ref(false);
const isDragging = ref(false);
const popupRef = ref(null);
const activeIndex = ref(0);
const thumbRefs = ref([]);

const picData = ref({
    title: '典雅古典居邸',
    typeName: '輕奢風',
    performanceType: '新成屋',
    layout: '3房2廳',
    content: ''
});

const images = ref([]);

const openDetail = async (item) => {

    getSingleWork(item);

    isOpen.value = true;
    isClosing.value = false;
    opened.value = false;
    activeIndex.value = 0;

    await nextTick();
    // 只監聽一次 slideUp 結束
    popupRef.value.addEventListener(
        'animationend',
        () => {
            opened.value = true;
        },
        { once: true }
    )

}

// popup 打開時鎖定背景滾動
watch(isOpen, (val) => {
    document.body.style.overflow = val ? 'hidden' : '';
})

// 桌機模式 popup 可以點擊背景關閉
const handleBackdropClick = () => {
    if (screenWidth.value >= 1200) isOpen.value = false;
}

// mobile 拖曳參數
let startY = 0
let translateY = 0

const onTouchStart = (e) => {
    if (screenWidth.value >= 1200 || !opened.value) return;
    if (rafId) cancelAnimationFrame(rafId);

    const el = popupRef.value;
    el.style.animation = 'none';
    el.style.transition = 'none';

    startY = e.touches[0].clientY;
    translateY = 0;
}

const onTouchMove = (e) => {
    if (screenWidth.value >= 1200) return;

    const currentY = e.touches[0].clientY;
    const dy = Math.max(currentY - startY, 0); // 只允許往下拖
    translateY = dy;

    if (!rafId) {
        rafId = requestAnimationFrame(() => {
            popupRef.value.style.transform = `translateY(${translateY}px)`;
            rafId = 0;
        })
    }
}

const onTouchEnd = () => {
    if (screenWidth.value >= 1200) return;

    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;

    const el = popupRef.value;
    const shouldClose = translateY > el.offsetHeight / 2;

    if (shouldClose) {
        isClosing.value = true;
        el.style.transition = 'transform .25s ease';
        el.style.transform = 'translateY(100%)';

        const off = () => {
            el.removeEventListener('transitionend', off);
            isOpen.value = false;
            isClosing.value = false;
            el.style.transform = '';
        }
        el.addEventListener('transitionend', off);
        return
    }

    el.style.transition = 'transform 0.25s cubic-bezier(.22,.61,.36,1)';
    el.style.transform = 'translateY(0)';
}

const onThumbClick = (index) => {
    activeIndex.value = index;
}

onMounted(async () => {
    window.addEventListener('resize', onResize);
    // await getWorkList(true);
    loadingTimer = setTimeout(() => (loading.value = false), 1500);
});

onUnmounted(() => {
    window.removeEventListener('resize', onResize);
    if (loadingTimer) clearTimeout(loadingTimer);
    if (rafId) cancelAnimationFrame(rafId);
    document.body.style.overflow = '';
});

</script>
