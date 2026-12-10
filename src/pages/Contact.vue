<template>
    <PageFrame>
        <div class="contact">
            <div class="contact-header">
                <div class="heading-group">
                    <span class="txt-1">Contact Us</span>
                    <span class="txt-2">聯絡我們</span>
                </div>
            </div>
            <!-- 表單 -->
            <div class="contact-content" id="contact-form">
                <form class="form-container" @submit.prevent="handleSubmit">
                    <span class="title">我們將安排專員儘速為您安排諮詢<br>到您的資料後，將會透過電子郵件或電話與您聯繫。</span>
                    <!-- 姓名 -->
                    <div class="form-group">
                        <label for="name">*姓名</label>
                        <input id="name" type="text" v-model="form.name" placeholder="例）王大明" class="form-input" />
                        <span v-if="errors.name" class="error">{{ errors.name }}</span>
                    </div>
                    <!-- 聯絡方式 -->
                    <div class="form-row">
                        <div class="form-group">
                            <label for="phone">*連絡電話</label>
                            <input id="phone" type="tel" v-model="form.phone" placeholder="例）09x-xxx-xxx"
                                class="form-input" />
                            <span v-if="errors.phone" class="error">{{ errors.phone }}</span>
                        </div>
                        <div class="form-group">
                            <label for="fax">傳真</label>
                            <input id="fax" type="tel" v-model="form.fax" placeholder="例）02xx-xxx-xxx"
                                class="form-input" />
                        </div>
                    </div>
                    <!-- Email -->
                    <div class="form-group">
                        <label for="email">*電子信箱</label>
                        <input id="email" type="email" v-model="form.email" placeholder="例）user@example.com"
                            class="form-input" />
                        <span v-if="errors.email" class="error">{{ errors.email }}</span>
                    </div>
                    <!-- 地址 -->
                    <div class="form-group">
                        <label for="address">*聯絡地址</label>
                        <input id="address" type="text" v-model="form.contactAddress" placeholder="請輸入"
                            class="form-input" />
                        <span v-if="errors.contactAddress" class="error">{{ errors.contactAddress }}</span>
                    </div>
                    <!-- 地區欄位 -->
                    <div class="form-row">
                        <div class="form-group">
                            <label for="city">*房屋所在縣市</label>
                            <C_Select id="city" v-model="form.countyOrCity" :options="cityOps"
                                :reduce="option => option.value" />
                            <span v-if="errors.countyOrCity" class="error">{{ errors.countyOrCity }}</span>
                        </div>
                        <div class="form-group">
                            <label for="district">*房屋所在地區</label>
                            <C_Select id="district" v-model="form.area" :options="distOps"
                                :disabled="!form.countyOrCity" :reduce="option => option.label" />
                            <span v-if="errors.area" class="error">{{ errors.area }}</span>
                        </div>
                    </div>
                    <!-- 空間 -->
                    <div class="form-row">
                        <div class="form-group">
                            <label for="type">*空間性質</label>
                            <C_Select id="type" v-model="form.spaceType" :options="buildingTypeOps"
                                :reduce="option => option.label" />
                            <span v-if="errors.spaceType" class="error">{{ errors.spaceType }}</span>
                        </div>
                        <div class="form-group">
                            <label for="rooms">*室內坪數</label>
                            <C_Select id="rooms" v-model="form.indoorFloorArea" :options="roomsOps"
                                :reduce="option => option.label" />
                            <span v-if="errors.indoorFloorArea" class="error">{{ errors.indoorFloorArea }}</span>
                        </div>
                    </div>
                    <!-- 預算 -->
                    <div class="form-row">
                        <div class="form-group">
                            <label for="progress">*工程預算</label>
                            <C_Select id="progress" v-model="form.budget" :options="progressOps"
                                :reduce="option => option.label" />
                            <span v-if="errors.budget" class="error">{{ errors.budget }}</span>
                        </div>
                        <div class="form-group">
                            <label for="time">*開工時間</label>
                            <C_Select id="time" v-model="form.startTime" :options="timeOps"
                                :reduce="option => option.label" />
                            <span v-if="errors.startTime" class="error">{{ errors.startTime }}</span>
                        </div>
                    </div>
                    <!-- 隱私權 -->
                    <div class="form-group check">
                        <div class="check-group">
                            <input type="checkbox" id="privacy" class="form-input checkbox" :checked="form.privacy"
                                @click.prevent="onPrivacyClick" />
                            <label for="privacy" :class="{ 'checked': form.privacy }">我已閱讀並同意《隱私權政策》。</label>
                        </div>
                        <span v-if="errors.privacy" class="error">{{ errors.privacy }}</span>
                    </div>
                    <!-- 送出 -->
                    <button type="submit" class="form-submit" :disabled="isCooldown">
                        <span>送出</span>
                    </button>
                </form>
            </div>
            <!-- google map -->
            <div class="contact-map">
                <div class="map">
                    <div ref="mapRef" class="map-container"></div>
                </div>
                <div class="contact-group">
                    <div class="phone-group">
                        <img class="img-fluid phone" :src="phone" alt="phone" />
                        <div class="txt-group">
                            <div class="txt1">連絡電話</div>
                            <div class="txt2">02-7724-2099</div>
                        </div>
                    </div>
                    <div class="mail-group">
                        <img class="img-fluid mail" :src="mail" alt="mail" />
                        <div class="txt-group">
                            <div class="txt1">電子信箱</div>
                            <div class="txt2">user@example.com</div>
                        </div>
                    </div>
                    <div class="location-group">
                        <img class="img-fluid location" :src="location" alt="location" />
                        <div class="txt-group">
                            <div class="txt1">地址</div>
                            <div class="txt2">臺北市大安區敦化南路二段65號3樓</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <!-- 隱私權 modal -->
        <div v-if="showPrivacyModal" class="modal-overlay">
            <div class="modal-content">
                <button class="modal-close" @click="closeModal" aria-label="關閉">
                    <img class="img-fluid cancel" :src="cancel" alt="cancel" />
                </button>
                <div class="heading">隱私權條款</div>
                <PrivacyPolicy @scrolledToBottom="handleScrolledToBottom" />
                <button class="checkBtn" @click="agreePrivacy" :disabled="!isScrollToBottom">同意</button>
            </div>
        </div>
        <!-- 送出結果 toast -->
        <Toast :title="toastTitle" :message="toastMessage" :type="toastType" />
    </PageFrame>
</template>

<script setup>
import { ref, onMounted, reactive, computed, watch } from 'vue';
import PageFrame from '@/layout/PageFrame.vue';
import C_Select from '@/components/Select.vue';
import PrivacyPolicy from '@/components/PrivacyPolicy.vue';
import Toast from '@/components/Toast.vue';
import { postMailData } from '@/assets/js/api';
import { buildingTypeOps, roomsOps, progressOps, timeOps } from '@/assets/js/selectData';
import { cities, districts } from '@/assets/js/cityDistrictData';
import cancel from '@/assets/icons/cancel.svg';
import phone from '@/assets/icons/phone.svg';
import mail from '@/assets/icons/mail.svg';
import location from '@/assets/icons/location.svg';

import { Loader } from '@googlemaps/js-api-loader';

onMounted(() => {
    setGoogleMap();
})

// 表單預設值
const defaultForm = () => ({
    name: '',
    phone: '',
    fax: '',
    email: '',
    contactAddress: '',
    countyOrCity: '',
    area: '',
    spaceType: '',
    indoorFloorArea: '',
    budget: '',
    startTime: '',
    privacy: false
});

const form = reactive({
    name: '',
    phone: '',
    fax: '',
    email: '',
    contactAddress: '',
    countyOrCity: '',
    area: '',
    spaceType: '',
    indoorFloorArea: '',
    budget: '',
    startTime: '',
    privacy: false
});

const errors = reactive({
    name: '',
    phone: '',
    email: '',
    contactAddress: '',
    countyOrCity: '',
    area: '',
    spaceType: '',
    indoorFloorArea: '',
    budget: '',
    startTime: '',
    privacy: ''
})

const validationRules = {
    name: { required: true, message: '請填寫姓名' },
    phone: { required: true, message: '請填寫聯絡電話' },
    email: { required: true, message: '請填寫電子信箱' },
    contactAddress: { required: true, message: '請填寫聯絡地址' },
    countyOrCity: { required: true, message: '請選擇縣市' },
    area: { required: true, message: '請選擇地區' },
    spaceType: { required: true, message: '請選擇空間性質' },
    indoorFloorArea: { required: true, message: '請選擇室內坪數' },
    budget: { required: true, message: '請選擇工程預算' },
    startTime: { required: true, message: '請選擇開工時間' },
    privacy: { required: true, message: '請勾選同意個人資料處理' },
}

const showPrivacyModal = ref(false);
const isScrollToBottom = ref(false);

const handleScrolledToBottom = (status) => {
    isScrollToBottom.value = status;
}

const cityOps = cities;

const distOps = computed(() => {
    return districts[form.countyOrCity] || [];
});

const mapRef = ref(null);

const toastTitle = ref('');
const toastMessage = ref('');
const toastType = ref('success');
let toastTimer = null;

const isCooldown = ref(false);

const showToast = (title, message, type = 'success') => {
    // 清除前一個 timer
    if (toastTimer) {
        clearTimeout(toastTimer);
        toastTimer = null;
    }

    toastTitle.value = '';
    toastMessage.value = '';

    // 為了觸發 watch，清空後重設
    setTimeout(() => {
        toastTitle.value = title;
        toastType.value = type;
        toastMessage.value = message;

        // 保證 4 秒後強制清除，避免連點留下多個訊息
        toastTimer = setTimeout(() => {
            toastTitle.value = '';
            toastMessage.value = '';
        }, 4000);
    }, 0);
};

watch(() => form.countyOrCity, () => {
    form.area = '';
});

watch(showPrivacyModal, (val) => {
    const html = document.documentElement
    if (val) {
        document.body.style.overflow = 'hidden'
        html.style.overflow = 'hidden'
        html.style.height = '100%'
    } else {
        document.body.style.overflow = ''
        html.style.overflow = ''
        html.style.height = ''
    }
})

const onPrivacyClick = () => {
    showPrivacyModal.value = true;
    isScrollToBottom.value = false;
}

// 同意條款
const agreePrivacy = () => {
    form.privacy = true;
    showPrivacyModal.value = false;
}

// 取消（不勾選）
const closeModal = () => {
    showPrivacyModal.value = false;
}

const findCityLabel = (item, value) => (item.find(o => o.value === value)?.label) ?? '';

// 表單清空
const resetForm = () => {
    Object.assign(form, defaultForm());
    // 清錯誤
    Object.keys(errors).forEach(k => (errors[k] = ''));
    // 關閉隱私 modal 與滾動狀態
    showPrivacyModal.value = false;
    isScrollToBottom.value = false;
};

//表單送出
const handleSubmit = async () => {

    if (isCooldown.value) return;

    isCooldown.value = true;

    // 判斷必填選項有無填寫
    let isValid = true;
    Object.keys(errors).forEach(key => (errors[key] = ''));
    for (const key in validationRules) {
        const rule = validationRules[key];
        const value = form[key];
        if (rule.required && !value) {
            errors[key] = rule.message;
            isValid = false;
        }
    }
    if (!isValid) {
        isCooldown.value = false;
        return;
    }

    const { privacy, ...payload } = form;

    payload.countyOrCity = findCityLabel(cityOps, form.countyOrCity);

    try {
        // 模擬 API 呼叫
        // await new Promise(resolve => setTimeout(resolve, 1000));
        const res = await postMailData(payload);
        showToast('資料送出成功', '已收到您的資料，我們將會在 5 個工作日內與您聯絡。', 'success');

        resetForm();

    } catch (err) {
        showToast('網路連線不穩定', '請檢查您的網路連線狀況', 'error');
    } finally {
        // 冷卻時間後才能再次送出
        setTimeout(() => {
            isCooldown.value = false;
        }, 4000);
    }

};

//初始化 map
const setGoogleMap = () => {
    if (!mapRef.value) return

    const loader = new Loader({
        apiKey: 'AIzaREDACTED',
        version: "weekly"
    });

    loader.load().then(async () => {
        let map;
        const position = { lat: 25.03066485269559, lng: 121.54928619388878 };

        // 初始化地圖
        const { Map } = await google.maps.importLibrary("maps");
        map = new Map(mapRef.value, {
            center: position,
            zoom: 15,
            mapId: "DEMO_MAP_ID",
        });

        // 初始化標記
        const { AdvancedMarkerElement } = await google.maps.importLibrary(
            "marker"
        );
        const marker = new AdvancedMarkerElement({
            map: map,
            position: position,
            title: "臺北市大安區敦化南路二段65號3樓",
        });
    });

}

</script>