<template>
    <Nav />
    <main>
        <slot></slot>
    </main>
    <!-- loading 畫面 -->
    <div v-if="loading || fadeOut" class="loading-screen" :class="{ 'fade-out': fadeOut }">
        <img :src="loading_logo" alt="loading_logo" class="img-fluid loading-logo" />
    </div>
    <!-- 諮詢區塊 -->
    <div v-if="isShowContact" class="contact-block">
        <div class="contact-txt-group">
            <div class="heading">CONTACT</div>
            <div class="txt-group">
                <div class="g-txt1">
                    臺北市大安區敦化南路二段65號3樓
                </div>
                <div class="g-txt2">
                    02-7724-2099
                </div>
            </div>
        </div>
        <button class="contact-btn" @click="$router.push('contact')">
            <span class="btn-txt">
                立即諮詢
            </span>
            <img class="img-fluid" :src="arrow_right" alt="arrow_right" />
        </button>
    </div>
    <button v-show="showTopBtn" @click="scrollToTop" aria-label="回到頂端" class="top-btn">
        <img :src="arrow_top" alt="arrow_top" class="img-fluid top-img" />
    </button>
    <Footer v-if="showFooter" id="global-footer" />
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import Nav from '@/components/Nav.vue';
import Footer from '@/components/Footer.vue';
import arrow_right from '@/assets/icons/arrow_right_w.svg';
import arrow_top from '@/assets/icons/arrow_top.svg';
import loading_logo from '@/assets/icons/loading_logo.svg';

const route = useRoute();
// 需要諮詢區塊的路由
const hiddenPages = ['/', '/contact'];
const isShowContact = computed(() => !hiddenPages.includes(route.path));
const fadeOut = ref(false);
const props = defineProps({
    loading: { type: Boolean, default: false },
    hideFooterOnMobile: { type: Boolean, default: false },
});

watch(
    () => props.loading,
    (val, oldVal) => {
        if (oldVal && !val) {
            // 開始淡出
            fadeOut.value = true;
            // 淡出結束後真正關閉遮罩
            setTimeout(() => { fadeOut.value = false }, 1000);
        }
    }
)

watch(
    () => props.loading,
    val => {
        document.body.style.overflow = val ? 'hidden' : 'auto';
    },
    { immediate: true }
)

const isMobile = ref(false);
let mq;
const updateIsMobile = () => { isMobile.value = mq.matches };

const showTopBtn = ref(false);
// const SCROLL_THRESHOLD = 1;

let mqSm;
const getViewportHeight = () => (usesMainAsScroller() ? (mainEl?.clientHeight || 0) : window.innerHeight);
const isSmallScreen = () => (mqSm ? mqSm.matches : window.innerWidth < 768);
// const getThresholdPx = () => (isSmallScreen() ? 1.0 : 1.5) * getViewportHeight();
const getThresholdPx = () => 1.0 * getViewportHeight();

let ticking = false;
let mainEl;

const usesMainAsScroller = () => {
    if (!mainEl) return false;
    const style = getComputedStyle(mainEl);
    const canScroll = mainEl.scrollHeight > mainEl.clientHeight;
    return canScroll && (style.overflowY === 'auto' || style.overflowY === 'scroll');
};

const getScrollTop = () => {
    if (usesMainAsScroller()) return mainEl.scrollTop || 0;
    return (
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0
    );
};

const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
        showTopBtn.value = getScrollTop() >= getThresholdPx();
        ticking = false;
    });
};

const scrollToTop = () => {
    // 依實際滾動的容器做平滑回頂
    const target = usesMainAsScroller() ? mainEl : window;
    const toTop = () => {
        if ('scrollTo' in target) {
            // window 與元素都支援 scrollTo
            target.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            // 極舊瀏覽器 fallback
            const step = () => {
                const y = getScrollTop();
                if (y > 0) {
                    if (usesMainAsScroller()) mainEl.scrollTop = Math.max(0, y - Math.ceil(y * 0.2));
                    else window.scrollTo(0, Math.max(0, y - Math.ceil(y * 0.2)));
                    requestAnimationFrame(step);
                }
            };
            step();
        }
    };
    toTop();
};

onMounted(async () => {
    mq = window.matchMedia('(max-width: 1200px)');
    updateIsMobile();
    mq.addEventListener('change', updateIsMobile);
    mqSm = window.matchMedia('(max-width: 767px)');
    mqSm.addEventListener('change', onScroll);
    await nextTick();
    window.dispatchEvent(new Event('layout:footer-toggle'));
    mainEl = document.querySelector('main');
    window.addEventListener('scroll', onScroll, { passive: true });
    mainEl?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('orientationchange', onScroll, { passive: true });
    onScroll(); // 初始化一次
})

onUnmounted(() => {
    mq?.removeEventListener('change', updateIsMobile);
    window.removeEventListener('scroll', onScroll);
    mainEl?.removeEventListener('scroll', onScroll);
    mqSm?.removeEventListener('change', onScroll);
    window.removeEventListener('resize', onScroll);
    window.removeEventListener('orientationchange', onScroll);
})

const showFooter = computed(() => !(props.hideFooterOnMobile && isMobile.value));

watch(showFooter, async () => {
    await nextTick(); // 確保 DOM 已經加/移除 Footer
    window.dispatchEvent(new Event('layout:footer-toggle'));
})

watch(
    () => props.loading,
    (val) => {
        document.body.style.overflow = val ? 'hidden' : 'auto';
        if (val) showTopBtn.value = false;
    },
    { immediate: true }
);

</script>