<template>
    <!-- :loading="loading" -->
    <PageFrame :loading="loading" :hide-footer-on-mobile="true">
        <div class="home" ref="viewer">
            <button v-if="currentScene && currentScene !== 'livingRoom' && (!showMobilePlayer || isTablet)"
                class="back-btn" @click="onBackClick">
                <img :src="backIcon" alt="back" class="img-fluid back-img" />
            </button>

            <button
                v-if="currentScene && currentScene === 'livingRoom' && (!showMobilePlayer || isTablet) && isLivingRoom_Table"
                class="back-btn" @click="onBackClick">
                <img :src="backIcon" alt="back" class="img-fluid back-img" />
            </button>

            <!-- 轉動與滑動提示 -->
            <div v-if="showRotation" class="rotation-hint">
                <img :src="rotation" alt="rotation" class="img-fluid rotation" />
                <span class="txt">請使用滑鼠滑動</span>
                <span class="txt_md">請左右滑動</span>
            </div>
            <div v-if="showTap" class="tap-hint">
                <img :src="tap" alt="tap" class="img-fluid tap" />
            </div>

            <!-- 左右提示 -->
            <div v-if="!showMobilePlayer && showArrows">
                <div class="arrow-container-l">
                    <img :src="arrow_left" alt="arrow_left" class="img-fluid arrow arrow-1" />
                    <img :src="arrow_left" alt="arrow_left" class="img-fluid arrow arrow-2" />
                    <img :src="arrow_left" alt="arrow_left" class="img-fluid arrow arrow-3" />
                </div>

                <div class="arrow-container-r">
                    <img :src="arrow_right" alt="arrow_right" class="img-fluid arrow arrow-1" />
                    <img :src="arrow_right" alt="arrow_right" class="img-fluid arrow arrow-2" />
                    <img :src="arrow_right" alt="arrow_right" class="img-fluid arrow arrow-3" />
                </div>
            </div>

            <!-- mobile 家具影片播放 -->
            <div v-show="isMobile && showMobilePlayer" class="mobile-player">
                <div class="mobile-panel" @click.stop>
                    <button class="mobile-close" @click.stop="closeMobilePlayer">
                        <img :src="circle_close" alt="circle_close" class="img-fluid close-img" />
                    </button>
                    <div class="mobile-video-wrap">
                        <video ref="mobileVideoRef" class="mobile-video" :class="isLivingRoom_Table ? 'table' : ''"
                            playsinline muted></video>

                        <!-- <video ref="mobileVideoA" class="mobile-video" playsinline muted></video>
                        <video ref="mobileVideoB" class="mobile-video" playsinline muted></video> -->
                    </div>
                </div>
            </div>

            <!-- 公告 modal -->
            <div v-if="showAnnouncement" class="annc-overlay" @click="closeAnnouncement">
                <div class="annc-panel" @click.stop>
                    <button class="annc-close" @click="closeAnnouncement" aria-label="close">
                        <img :src="cancel" alt="cancel" class="img-fluid close-img" />
                    </button>
                    <div class="annc-body">
                        <div class="annc-title">Attention</div>
                        <span
                            class="annc-txt">AttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttentionAttention
                        </span>
                        <button class="annc-action" @click="closeAnnouncement">Button</button>
                    </div>
                </div>
            </div>

            <canvas ref="canvas" class="canvas" />
        </div>
    </PageFrame>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, watch, computed } from 'vue';
import PageFrame from '@/layout/PageFrame.vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

// 場景圖
import livingRoom from '@/assets/img/home/livingRoom.jpg';
import lr_table from '@/assets/img/home/livingRoom_table.jpg';
import room1 from '@/assets/img/home/room01.jpg';
import room2 from '@/assets/img/home/room02.jpg';
import bed1 from '@/assets/img/home/room01_focus.jpg';
import bed1_nobed from '@/assets/img/home/room01_focus_nobed.jpg';
import bed2 from '@/assets/img/home/room02_focus.jpg';
import bed2_nobed from '@/assets/img/home/room02_focus_nobed.jpg';

// icon
import rotation from '@/assets/icons/360_icon.svg';
import touch from '@/assets/icons/touch_icon.svg';
import tap from '@/assets/icons/tap_icon.svg';
import back from '@/assets/icons/back.svg';
import back_to_livingRoom from '@/assets/icons/back_to_livingRoom.svg';
import cancel from '@/assets/icons/cancel.svg';
import circle_close from '@/assets/icons/circle_close.svg';
import arrow_left from '@/assets/icons/arrow_left_w.svg';
import arrow_right from '@/assets/icons/arrow_right_w.svg';

// 用於桌機
import bed1_open from '@/assets/video/bed01_open.webm';
import bed1_close from '@/assets/video/bed01_close.webm';
import bed2_open from '@/assets/video/bed02_open.webm';
import bed2_close from '@/assets/video/bed02_close.webm';

// 用於手持裝置
import bed1_open_close from '@/assets/video/bed01_open_close.webm';
import bed2_open_close from '@/assets/video/bed02_open_close.webm';
import table_open_close from '@/assets/video/table_open_close.webm';

let scene;
const videoMeshes = {};

const loading = ref(true);
const canvas = ref();
const viewer = ref();
const isLivingRoom_Table = ref(false);

let renderer, camera, controls, sphere;

// 場景中熱點列表
let hotspotMeshes = [];

// 內容區實際高度
let viewH = window.innerHeight;

const texLoader = new THREE.TextureLoader();
const loadedTex = new Map();
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// 目前場景 key
const currentScene = ref(null);
// 場景歷史
const historyStack = [];

const isInteractive = ref(true);

// 場景設定
const SCENES = {
    livingRoom: {
        texture: livingRoom,
        hotspots: [
            {
                icon: touch,
                position: new THREE.Vector3(-10, -10, 200),
                target: 'room1',
            },
            {
                icon: touch,
                position: new THREE.Vector3(35, -20, -200),
                target: 'room2',
            },
            {
                icon: touch,
                position: new THREE.Vector3(200, -50, -100),
                target: 'lr_table',
            },
        ],
        viewDir: new THREE.Vector3(-100, 0, 0.1),
    },
    lr_table: {
        texture: lr_table,
        interactive: false,
        viewDir: new THREE.Vector3(-100, 0, 0),
    },
    room1: {
        texture: room1,
        hotspots: [
            {
                icon: touch,
                position: new THREE.Vector3(-200, 0, 10),
                target: 'bed1',
            },
        ],
    },
    bed1: {
        texture: { desktop: bed1_nobed, mobile: bed1 },
        interactive: false,
        viewDir: new THREE.Vector3(-100, 0, 0),
    },
    room2: {
        texture: room2,
        hotspots: [
            {
                icon: touch,
                position: new THREE.Vector3(-200, 0, -50),
                target: 'bed2',
            },
        ],
    },
    bed2: {
        texture: { desktop: bed2_nobed, mobile: bed2 },
        interactive: false,
        viewDir: new THREE.Vector3(-60, 10, 0),
    },
};

// 目的地 -> 來源場景 -> 視角 direction
const RETURN_VIEWS = {
    livingRoom: {
        room1: new THREE.Vector3(0, 0, -100),   // room1 回客廳時看向 room2
        room2: new THREE.Vector3(0, 0, 100),  //  room2 回客廳時看向 room1
        lr_table: new THREE.Vector3(100, -20, -30),  // 看向 table
    },
};

// 返回按鈕
const backIcon = computed(() => {
    if (showMobilePlayer.value && isTablet.value) return back;

    return (currentScene.value === 'room1' || currentScene.value === 'room2')
        ? back_to_livingRoom
        : back;
});

// 轉動提醒
const showRotation = ref(false);
const showTap = ref(false);
let rotationTimer = null;
let tapTimer = null;

// 閒置提醒
const showArrows = ref(false);
let idleTimer = null;
let hideTimer = null;

const MOBILE_BP = 1200;
const TABLET_MIN = 768;
const isMobile = ref(window.innerWidth < MOBILE_BP);
const isTablet = ref(window.innerWidth >= TABLET_MIN && window.innerWidth < MOBILE_BP);
let currentVariant = isMobile.value ? 'mobile' : 'desktop';

// mobile 影片參數
const showMobilePlayer = ref(false);
const mobileVideoRef = ref(null);
let mobileLoopHandler = null;
// let mobileIdx = 0;
const mobileVideoMap = {
    // bed1: [bed1_open, bed1_close],
    // bed2: [bed2_open, bed2_close],
    bed1: bed1_open_close,
    bed2: bed2_open_close,
    lr_table: table_open_close,
};
// 兩個<video>設計
// const mobileVideoA = ref(null);
// const mobileVideoB = ref(null);
// let active = 0; // 0 表 A、1 表 B

const showAnnouncement = ref(false);

let rippleTex = null;
const rippleSprites = []; // 放所有環形 sprite，更新/清理用
const RIPPLE_COUNT = 1;   // 每個熱點幾個波紋
const RIPPLE_DURATION = 1500; // 每個波紋一次擴散毫秒數

let isDragging = false;                 // 是否正在拖曳（OrbitControls）
let isHoveringHotspotNow = false;       // 是否正在熱點上方

const CLICK_MOVE_TOL = 6; // 視需要調 4~8px
let isPointerDown = false;
let downX = 0, downY = 0;
let downAt = 0;
let dragDuringPress = false;

// 判斷有無操作
function resetIdleTimer() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
        if (!showMobilePlayer.value && isInteractive.value) {
            showArrows.value = true;
        }
    }, 3000)
}

function hitHotspotAtClientXY(clientX, clientY) {
    if (!isInteractive.value || showMobilePlayer.value) return false;
    mouse.x = (clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(clientY / viewH) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    return raycaster.intersectObjects(hotspotMeshes).length > 0;
}

function applyCursor() {
    if (!canvas.value) return;
    // 互動關閉或開著 mobile 播放器時：用預設
    if (!isInteractive.value || showMobilePlayer.value) {
        canvas.value.style.cursor = 'default';
        return;
    }
    if (isHoveringHotspotNow) {
        canvas.value.style.cursor = 'pointer';
    } else {
        canvas.value.style.cursor = 'default';
    }
}

function onPointerDown(e) {
    if (e.isPrimary === false) return;
    isPointerDown = true;
    dragDuringPress = false;
    downX = e.clientX;
    downY = e.clientY;
    downAt = performance.now();
}

function onPointerMove(e) {
    // 既有的 hover 檢測
    const hover = hitHotspotAtClientXY(e.clientX, e.clientY);
    if (hover !== isHoveringHotspotNow) {
        isHoveringHotspotNow = hover;
        applyCursor();
    }
    // 若按著且移動距離超過門檻，視為拖動
    if (isPointerDown) {
        const dx = e.clientX - downX;
        const dy = e.clientY - downY;
        if ((dx * dx + dy * dy) > CLICK_MOVE_TOL * CLICK_MOVE_TOL) {
            dragDuringPress = true;
        }
    }
}

function onPointerUp(e) {
    if (!isPointerDown) return;
    isPointerDown = false;

    // 若這次按壓期間發生過拖動，或移動距離超過門檻，就不當成點擊
    const dx = e.clientX - downX;
    const dy = e.clientY - downY;
    const movedTooFar = (dx * dx + dy * dy) > CLICK_MOVE_TOL * CLICK_MOVE_TOL;

    if (!dragDuringPress && !movedTooFar) {
        activateHotspotAt(e.clientX, e.clientY);
    }
}

function onCanvasLeave() {
    isHoveringHotspotNow = false;
    isPointerDown = false;
    applyCursor();
}

// 關閉提示
function onUserActivity() {
    if (showMobilePlayer.value) return;
    // 只有提示已顯示時才需要延遲關閉
    if (showArrows.value && hideTimer === null) {
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
            showArrows.value = false;
            hideTimer = null;
        }, 500)
    }
    resetIdleTimer();
}

// 漣漪效果
function makeRingTexture(size = 256) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2, cy = size / 2, r = size / 2;

    // 透明 → 透明 → 亮圈 → 透明（做出「環」）
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0.00, 'rgba(255,255,255,0)');   // 中心透明
    g.addColorStop(0.60, 'rgba(255,255,255,0)');   // 到 60% 都透明
    g.addColorStop(0.75, 'rgba(255,255,255,0.8)'); // 亮圈
    g.addColorStop(1.00, 'rgba(255,255,255,0)');   // 外緣淡出
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
function addRippleForHotspotSprite(baseSprite) {
    if (!rippleTex) rippleTex = makeRingTexture();

    const ripples = [];
    const base = 20;            // 初始尺寸
    const grow = 1.0;           // 擴散到的倍數
    const gap = 400;           // 每個波紋相位差（毫秒）

    for (let i = 0; i < RIPPLE_COUNT; i++) {
        const mat = new THREE.SpriteMaterial({
            map: rippleTex,
            transparent: true,
            depthWrite: false,
            depthTest: false,           // 確保永遠畫在全景之上
            opacity: 0.0,
            blending: THREE.AdditiveBlending, // 淡淡發光感
        });
        const ring = new THREE.Sprite(mat);
        ring.position.copy(baseSprite.position);
        ring.scale.set(base, base, 1);
        ring.renderOrder = 0;         // 漣漪在下面
        ring.userData.anim = {
            t0: performance.now() + i * gap,
            base, grow, duration: RIPPLE_DURATION,
        };
        sphere.parent.add(ring);
        rippleSprites.push(ring);
        ripples.push(ring);
    }

    // 讓主圖示永遠在漣漪之上
    baseSprite.renderOrder = 1;

    // 把關聯記在熱點本身，方便一起顯/隱與清理
    baseSprite.userData.ripples = ripples;
}
function updateRipples(now) {
    for (const r of rippleSprites) {
        const a = r.userData.anim;
        const t = ((now - a.t0) % a.duration + a.duration) % a.duration; // 0..duration
        const p = t / a.duration;                                        // 0..1
        const s = a.base * (1 + p * a.grow);                             // 變大
        r.scale.set(s, s, 1);
        r.material.opacity = 0.6 * (1 - p);                              // 淡出
    }
}

// 初始設定
function initThree() {
    scene = new THREE.Scene();

    /* Camera */
    camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.set(0, 0, 0.1);

    /* Renderer */
    renderer = new THREE.WebGLRenderer({ canvas: canvas.value });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    /* Controls */
    controls = new OrbitControls(camera, renderer.domElement);
    // 縮放
    controls.enableZoom = false;
    // 移動
    controls.enablePan = false;
    // 阻尼
    controls.enableDamping = true;
    // 慣性
    controls.dampingFactor = 0.1;
    // 放慢一點（你想反向就 -0.4）
    controls.rotateSpeed = -0.4;
    // 避免極區扭曲
    controls.minPolarAngle = 0.15;
    controls.maxPolarAngle = Math.PI - 0.15;

    // 監聽拖曳開始/結束，切換 grab/grabbing
    controls.addEventListener('start', () => {
        isDragging = true;
        if (isPointerDown) dragDuringPress = true;
        applyCursor();
    });
    controls.addEventListener('end', () => { isDragging = false; applyCursor(); });

    /* 基礎球體（後續僅換貼圖） */
    const geo = new THREE.SphereGeometry(500, 128, 64);
    geo.scale(-1, 1, 1);
    const mat = new THREE.MeshBasicMaterial();
    sphere = new THREE.Mesh(geo, mat);
    scene.add(sphere);

    // xyz 線方便定位
    // const axes = new THREE.AxesHelper(100);
    // scene.add(axes);

    // 加入影片
    videoMeshes.bed1 = createVideoMesh([bed1_open, bed1_close], 205);
    videoMeshes.bed1.position.set(-100, 0, 0);
    faceCenter(videoMeshes.bed1);
    scene.add(videoMeshes.bed1);

    videoMeshes.bed2 = createVideoMesh([bed2_open, bed2_close], 125);
    videoMeshes.bed2.position.set(-60, 0, 0);
    faceCenter(videoMeshes.bed2);
    scene.add(videoMeshes.bed2);

    videoMeshes['lr_table'] = createVideoMesh(table_open_close, 122);
    videoMeshes['lr_table'].position.set(-60, 0, 0);
    faceCenter(videoMeshes['lr_table']);
    scene.add(videoMeshes['lr_table']);

    /* 動畫迴圈 */
    ; (function animate() {
        requestAnimationFrame(animate);

        const now = performance.now();
        updateRipples(now);

        controls.update();
        renderer.render(scene, camera);
    })()

    return { scene }
}

// 讓影片朝向視角
function faceCenter(mesh) {
    mesh.lookAt(0, 0, 0); // 讓 +Z 朝向原點（=朝向相機）
}

function setViewByDirection(dir, smooth = true) {
    const r = camera.position.distanceTo(controls.target);
    const d = dir.clone().normalize();

    // 轉成 OrbitControls 的角度（若有 rotateTo 就用平滑轉）
    const yaw = Math.atan2(d.x, d.z);          // azimuth
    const pitch = Math.asin(d.y);              // [-PI/2, PI/2]
    const polar = Math.PI / 2 - pitch;

    if (typeof controls.rotateTo === 'function') {
        controls.rotateTo(yaw, polar, smooth);
        return;
    }

    // 沒有 rotateTo：直接把相機移到「反方向」
    const pos = d.clone().multiplyScalar(-r);
    camera.position.copy(pos);
    controls.update();
}

// mobile 家具示意影片開啟
function openMobilePlayer(key) {
    const list = mobileVideoMap[key];
    if (!list) return;

    isInteractive.value = false;
    if (controls) controls.enabled = false;
    showArrows.value = false;
    clearTimeout(idleTimer); idleTimer = null;
    clearTimeout(hideTimer); hideTimer = null;
    hideHotspots();

    // 先讓面板出現
    showMobilePlayer.value = true;
    // 等 DOM 渲染好，才能拿到 <video> ref
    nextTick(() => {
        const el = mobileVideoRef.value;
        if (!el) return;
        el.muted = true;
        el.playsInline = true;
        // if (mobileLoopHandler) el.removeEventListener('ended', mobileLoopHandler);
        // mobileLoopHandler = null;
        // mobileIdx = 0;
        // mobileLoopHandler = () => {
        //     mobileIdx = (mobileIdx + 1) % list.length;
        //     el.src = list[mobileIdx];
        //     // iOS 有時要先 load 再 play
        //     el.load();
        //     el.play().catch(() => { });
        // }
        // el.addEventListener('ended', mobileLoopHandler);
        // el.src = list[mobileIdx];

        el.loop = true;
        el.src = list;

        el.load();
        el.play().catch(() => { });


        // 兩個<video>設計
        // const A = mobileVideoA.value, B = mobileVideoB.value;
        // [A, B].forEach(v => {
        //     v.muted = true; v.playsInline = true;
        //     v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
        //     v.preload = 'auto';
        // });
        // A.src = list[0]; B.src = list[1];
        // A.load(); B.load();
        // const playSafe = v => v.play().catch(() => { });
        // const swapTo = (next) => {
        //     const currEl = active === 0 ? A : B;
        //     const nextEl = next === 0 ? A : B;
        //     // 確保已可播放
        //     const go = () => {
        //         nextEl.currentTime = 0;
        //         playSafe(nextEl);
        //         nextEl.classList.add('is-active');
        //         currEl.classList.remove('is-active');
        //         active = next;
        //     };
        //     if (nextEl.readyState >= 3) go();
        //     else nextEl.addEventListener('canplaythrough', () => go(), { once: true });
        // };
        // A.onended = () => {
        //     swapTo(1);
        // }
        // B.onended = () => {
        //     swapTo(0);
        // }
        // active = 0;
        // A.classList.add('is-active');
        // playSafe(A);

    })

}

// mobile 家具示意影片關閉
function closeMobilePlayer() {
    const el = mobileVideoRef.value;
    if (el) {
        el.pause();
        if (mobileLoopHandler) el.removeEventListener('ended', mobileLoopHandler);
        el.src = '';           // 釋放
    }
    showMobilePlayer.value = false;

    isInteractive.value = true;
    if (controls) controls.enabled = true;
    showHotspots();
    resetIdleTimer();

    isLivingRoom_Table.value = false;
}

function onBackClick() {
    // 平板 + modal 開啟：改成關閉影片；其他情況維持原本 goBack
    if (showMobilePlayer.value) return closeMobilePlayer();
    if (!historyStack.length && currentScene.value === 'livingRoom') return;
    goBack();
}

// 按下 esc 觸發返回按鈕
function onKeydownEscape(e) {
    // 標準鍵值是 'Escape'（部分舊瀏覽器可能是 'Esc'）
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    if (e.repeat) return; // 長按只觸發一次

    // 使用者正在輸入時不要打擾
    const t = e.target;
    const tag = t && t.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || t?.isContentEditable;
    if (typing) return;

    onBackClick();
}

const hideHotspots = () => {
    hotspotMeshes.forEach(m => {
        m.visible = false;
        m.userData.ripples?.forEach(r => r.visible = false);
    });
};
const showHotspots = () => {
    if (!isInteractive.value) return;
    hotspotMeshes.forEach(m => {
        m.visible = true;
        m.userData.ripples?.forEach(r => r.visible = true);
    });
};

function resolveTextureSrc(conf) {
    // 單一字串 => 沒有行動版
    if (typeof conf.texture === 'string') return conf.texture;
    return isMobile.value
        ? (conf.texture.mobile || conf.texture.desktop)
        : (conf.texture.desktop || conf.texture.mobile)
}

// 貼圖載入
function loadTexture(src) {
    return loadedTex.get(src) || new Promise(res => {
        texLoader.load(src, tex => {
            loadedTex.set(src, tex);
            res(tex);
        })
    })
}

// 場景加入
async function switchScene(key, addHistory = true, viewOverride = null) {
    // 同場景不處理
    if (key === currentScene.value) return;

    /* 只有已進入過場景才推進歷史 */
    if (addHistory && currentScene.value) {
        historyStack.push(currentScene.value);
    }

    const conf = SCENES[key];
    if (!conf) return;

    /* 換貼圖 */
    const tex = await loadTexture(resolveTextureSrc(conf));

    // 防止場景沖淡(jpg/png)
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    sphere.material.map = tex;
    sphere.material.needsUpdate = true;

    /* 先移除舊熱點 */
    // hotspotMeshes.forEach(m => sphere.parent.remove(m));
    hotspotMeshes.forEach(m => {
        m.userData.ripples?.forEach(r => {
            r.parent?.remove(r);
            r.material.dispose(); // 共用貼圖不在這裡 dispose
        });
        sphere.parent.remove(m);
    });
    hotspotMeshes = [];

    // 儲存當前場景key
    currentScene.value = key;

    isInteractive.value = conf.interactive !== false;  // 預設 true
    controls.enabled = isInteractive.value;        // 關閉 Orbit 拖曳

    // 控制影片 Mesh
    Object.entries(videoMeshes).forEach(([name, mesh]) => {
        name === key ? showVideo(mesh) : hideVideo(mesh);
    })

    /* 加入新熱點 */
    if (isInteractive.value) {
        conf.hotspots?.forEach(async h => {
            const iconTex = await loadTexture(h.icon);
            const spriteMat = new THREE.SpriteMaterial({ map: iconTex, transparent: true });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(25, 25, 1);
            sprite.position.copy(h.position);
            sprite.userData.target = h.target;
            sphere.parent.add(sprite);
            hotspotMeshes.push(sprite);

            addRippleForHotspotSprite(sprite);

        })
    }

    // 先找 viewDir，其次找指定 mesh，再次採第一個熱點
    // const viewCandidate =
    //     conf.viewDir
    //     || (conf.entryMesh && videoMeshes[conf.entryMesh]?.position)
    //     || (conf.hotspots?.[0]?.position);

    const viewCandidate =
        viewOverride
        || conf.viewDir
        || (conf.entryMesh && videoMeshes[conf.entryMesh]?.position)
        || (conf.hotspots?.[0]?.position);

    if (viewCandidate) {
        setViewByDirection(viewCandidate, true); // true = 平滑轉過去；要瞬間就填 false
    }

    // loading 1.5秒
    await new Promise(resolve => setTimeout(resolve, 1500));
    loading.value = false;
}

// 影片加入
function createVideoMesh(srcList, baseHeight = 150) {
    const vid = document.createElement('video');
    vid.muted = true;
    vid.playsInline = true;

    if (Array.isArray(srcList)) {
        let index = 0;
        vid.src = srcList[index];

        vid.addEventListener('ended', () => {
            // 切換下一支影片
            index = (index + 1) % srcList.length;
            vid.src = srcList[index];
            // 製造兩個影片的間格
            setTimeout(() => {
                vid.play().catch(() => { });
            }, 500);
        });
    } else {
        vid.loop = true;
        vid.src = srcList;
    }

    const geo = new THREE.PlaneGeometry(1, 1);
    const tex = new THREE.VideoTexture(vid);
    tex.colorSpace = THREE.SRGBColorSpace;

    const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;

    vid.addEventListener('loadedmetadata', () => {
        const ratio = vid.videoWidth / vid.videoHeight; // 原始寬高比
        mesh.geometry.dispose();
        mesh.geometry = new THREE.PlaneGeometry(baseHeight * ratio, baseHeight);
    });

    return mesh;
}

function showVideo(mesh) {
    mesh.visible = true;
    const v = mesh.material.map.image;
    // play 之前先檢查
    if (v.paused) {
        // 一開始過0.5秒才播放
        setTimeout(() => {
            v.play().catch(() => { });
        }, 500);
    }
}

function hideVideo(mesh) {
    mesh.visible = false;
    const v = mesh.material.map.image;
    // 稍晚再 pause，避免剛 play 就被打斷
    setTimeout(() => { if (!v.paused) v.pause() }, 80);
}

// 點擊滑動設定
function activateHotspotAt(clientX, clientY) {
    if (!isInteractive.value) return;
    mouse.x = (clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(clientY / viewH) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObjects(hotspotMeshes)[0];
    if (!hit) return;

    const next = hit.object.userData.target;
    if (!next) return;

    if (isMobile.value && (next === 'bed1' || next === 'bed2' || next === 'lr_table')) {
        isLivingRoom_Table.value = next === 'lr_table' ? true : false;
        openMobilePlayer(next);
    } else {
        switchScene(next);
    }
}

const getViewportH = () => window.visualViewport ? window.visualViewport.height : window.innerHeight;

// 容器設定
async function resizeViewer() {
    let footerH = 0;
    // 扣除頁面框架 footer 的高度，設定three容器實際顯示高度
    const footerEl = document.getElementById('global-footer');
    if (footerEl) {
        const style = window.getComputedStyle(footerEl);
        const rect = footerEl.getBoundingClientRect();
        const visible =
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            rect.height > 0 &&
            rect.width > 0 &&
            // 若有 position: fixed 但在視窗外也不算
            rect.top < (window.visualViewport?.height ?? window.innerHeight)

        if (visible) footerH = rect.height;
    }

    viewH = getViewportH() - footerH;

    // 設定外層容器高度
    if (viewer.value) viewer.value.style.height = `${viewH}px`;

    const prevVariant = currentVariant;
    isMobile.value = window.innerWidth < MOBILE_BP;
    isTablet.value = window.innerWidth >= TABLET_MIN && window.innerWidth < MOBILE_BP;
    currentVariant = isMobile.value ? 'mobile' : 'desktop';

    // 若跨過 1200px 斷點，替換「當前場景」的貼圖即可（不動歷史/熱點/影片）
    if (prevVariant !== currentVariant && currentScene.value) {
        const conf = SCENES[currentScene.value];
        if (conf) {
            const src = resolveTextureSrc(conf);
            const tex = await loadTexture(src);
            tex.colorSpace = THREE.SRGBColorSpace;
            sphere.material.map = tex;
            sphere.material.needsUpdate = true;
        }
    }

    // 更新 three.js renderer 與相機
    if (renderer && camera) {
        renderer.setSize(window.innerWidth, viewH);
        camera.aspect = window.innerWidth / viewH;
        camera.updateProjectionMatrix();
    }
}

// 返回鍵設定
function goBack() {
    // 正要「返回」的來源場景
    const fromKey = currentScene.value;

    // 沒歷史就直接回 livingRoom
    const prev = historyStack.pop() || 'livingRoom';

    const override = RETURN_VIEWS[prev]?.[fromKey] || null;

    switchScene(prev, false, override);
}

function startHints() {
    // 先清掉舊計時器
    clearTimeout(rotationTimer);
    clearTimeout(tapTimer);

    // 重新掛載元素（v-if true）=> 動畫從 0 開始
    showRotation.value = true;
    showTap.value = true;

    // 幾秒後自動隱藏（原本在 onMounted 的計時器改到這裡）
    rotationTimer = setTimeout(() => (showRotation.value = false), 4000);
    tapTimer = setTimeout(() => (showTap.value = false), 4000);
}

function stopHints() {
    clearTimeout(rotationTimer);
    clearTimeout(tapTimer);
    showRotation.value = false;
    showTap.value = false;
}

onMounted(async () => {
    initThree();
    resizeViewer();

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            resizeViewer();
        })
    })
    window.addEventListener('layout:footer-toggle', resizeViewer);

    window.visualViewport?.addEventListener('resize', resizeViewer);

    // 起始場景
    switchScene('livingRoom');

    // 閒置計時
    resetIdleTimer();

    // 有這些動作觸發關閉左右提示
    const events = [
        'mousedown', 'mouseup', 'touchstart',
    ];
    events.forEach(e => window.addEventListener(e, onUserActivity));

    canvas.value.addEventListener('pointerdown', onPointerDown);
    canvas.value.addEventListener('pointermove', onPointerMove);
    canvas.value.addEventListener('pointerup', onPointerUp);
    canvas.value.addEventListener('mouseleave', onCanvasLeave);

    window.addEventListener('keydown', onKeydownEscape);
})

onUnmounted(() => {
    window.removeEventListener('layout:footer-toggle', resizeViewer)

    window.visualViewport?.removeEventListener('resize', resizeViewer);
    const events = ['mousedown', 'mousemove', 'touchstart', 'wheel', 'keydown'];
    events.forEach(e => window.removeEventListener(e, onUserActivity));
    clearTimeout(idleTimer);
    clearTimeout(hideTimer);

    Object.values(videoMeshes).forEach(mesh => {
        mesh.material.map.image.pause();
        mesh.material.map.dispose();
        mesh.geometry.dispose();
    });
    closeMobilePlayer();

    clearTimeout(rotationTimer);
    clearTimeout(tapTimer);

    rippleSprites.forEach(r => {
        r.parent?.remove(r);
        r.material.dispose();
    });
    rippleSprites.length = 0;
    if (rippleTex) { rippleTex.dispose(); rippleTex = null; }

    canvas.value?.removeEventListener('pointerdown', onPointerDown);
    canvas.value?.removeEventListener('pointermove', onPointerMove);
    canvas.value?.removeEventListener('pointerup', onPointerUp);
    canvas.value?.removeEventListener('mouseleave', onCanvasLeave);

    window.removeEventListener('keydown', onKeydownEscape);
})

watch(loading, (now, prev) => {
    if (prev === true && now === false) {
        // openAnnouncement();
        closeAnnouncement();
    }
});

// 開啟公告
function openAnnouncement() {
    showAnnouncement.value = true;
    isInteractive.value = false;
    if (controls) controls.enabled = false;
    showArrows.value = false;
    clearTimeout(idleTimer); idleTimer = null;
    clearTimeout(hideTimer); hideTimer = null;
    hideHotspots();
    stopHints();
    document.documentElement.classList.add('annc-open');
    document.body.style.overflow = 'hidden';
}

// 關閉公告
function closeAnnouncement() {
    showAnnouncement.value = false;
    isInteractive.value = true;
    if (controls) controls.enabled = true;
    showHotspots();
    resetIdleTimer();
    startHints();
    document.documentElement.classList.remove('annc-open');
    document.body.style.overflow = '';
}

</script>