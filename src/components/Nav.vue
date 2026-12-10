<template>
    <div class="nav" ref="navRef">
        <div :class="['nav-inner', { scrolled: isScrolled }, { 'is-open': menuOpen }]">

            <!-- pc -->
            <router-link to="/" title="home" class="logo-link">
                <img class="img-fluid nav-logo" :src="logo" alt="logo" />
                <!-- <768px logo -->
                <img class="img-fluid nav-m-logo" :src="logo_sm" alt="logo_sm" />
            </router-link>
            <div class="link-group" :class="{ 'is-open': menuOpen }" id="tabletMenu"
                :aria-hidden="isCollapsible ? String(!menuOpen) : null" :inert="isCollapsible && !menuOpen ? '' : null">
                <router-link to="/about" title="about" class="nav-item">
                    關於舍享
                </router-link>
                <router-link to="/works" title="works" class="nav-item">
                    案例分享
                </router-link>
                <router-link to="/service" title="service" class="nav-item">
                    服務流程
                </router-link>
                <router-link to="/contact" title="contact" class="nav-item">
                    聯絡我們
                </router-link>
                <button class="nav-btn" @click="$router.push({ path: '/contact', hash: '#contact-form' })">
                    <span class="btn-txt">
                        立即諮詢
                    </span>
                    <img class="img-fluid" :src="arrow_right" alt="arrow_right" />
                </button>
                <router-link :to="{ path: '/contact', hash: '#contact-form' }" title="contact" class="nav-item md-sm">
                    立即諮詢
                </router-link>

                <div class="nav-footer">
                    <div class="txt">臺北市大安區敦化南路二段65號3樓</div>
                    <div class="txt">02-7724-2099</div>
                </div>
            </div>

            <!-- mobile -->
            <div class="m-link-group">
                <button class="nav-btn" @click="$router.push({ path: '/contact', hash: '#contact-form' })">
                    <span class="btn-txt">
                        立即諮詢
                    </span>
                </button>
                <button class="actions" ref="menuToggle" @click="toggleMenu" :aria-expanded="menuOpen.toString()"
                    aria-controls="tabletMenu" :aria-label="menuOpen ? 'Close menu' : 'Open menu'">
                    <img class="img-fluid action-icon" :src="actionIcon" alt="menu_close" />
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, computed, nextTick } from 'vue';
import logo from '@/assets/icons/logo_lg_md.svg';
import logo_sm from '@/assets/icons/logo_sm.svg';
import arrow_right from '@/assets/icons/arrow_right_w.svg';
import menu_close from '@/assets/icons/menu_close.svg';
import menu_open from '@/assets/icons/menu_open.svg';

import { useRouter } from 'vue-router';

const router = useRouter();

const isScrolled = ref(false);

const handleScroll = () => {
    isScrolled.value = window.scrollY > 0;
};

const menuOpen = ref(false);
const toggleMenu = () => { menuOpen.value = !menuOpen.value; };

const actionIcon = computed(() => (menuOpen.value ? menu_open : menu_close));

const navRef = ref(null);

const menuToggle = ref(null);

const isCollapsible = ref(false);
let mq;

const updateMQ = () => { isCollapsible.value = mq.matches; };

watch(() => router.currentRoute.value.fullPath, async () => {
    if (menuOpen.value) {
        menuOpen.value = false;
        await nextTick();
        menuToggle.value?.focus(); // 把焦點帶回開關
    }
});

watch(menuOpen, async (val) => {
    document.body.style.overflow = val ? 'hidden' : '';
    if (!val) {
        // 如果焦點還卡在 menu 裡，把它清掉並導回開關
        const el = document.activeElement;
        if (el && navRef.value?.contains(el) && 'blur' in el) el.blur();
        await nextTick();
        menuToggle.value?.focus();
    }
});

onMounted(() => {
    setNavHeightVar();
    window.addEventListener('resize', setNavHeightVar, { passive: true });
    window.addEventListener('scroll', setNavHeightVar, { passive: true });
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') menuOpen.value = false;
    });

    mq = window.matchMedia('(max-width: 1199px)'); // 你的折疊斷點
    updateMQ();
    mq.addEventListener('change', updateMQ);
})

onUnmounted(() => {
    window.removeEventListener('resize', setNavHeightVar);
    window.removeEventListener('scroll', setNavHeightVar);
    window.removeEventListener('scroll', handleScroll);
    mq?.removeEventListener('change', updateMQ);
})

const setNavHeightVar = () => {
    if (!navRef.value) return;
    const h = Math.round(navRef.value.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--nav-h', `${h}px`);
};

</script>