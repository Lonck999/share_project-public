<template>
    <PageFrame>
        <div class="about">
            <div class="about-header">
                <div class="header-group">
                    <div class="heading-group">
                        <span class="txt-1">ABOUT</span>
                        <span class="txt-2">關於舍享</span>
                    </div>
                    <span class="header-content-1">
                        舍享，讓空間與心靈對話<br>
                        重新定義設計與裝修的想像力。
                    </span>
                    <span class="header-content-2">
                        我們相信，設計不該是制式的模板<br>
                        而是充滿創意與靈感的冒險。
                        <br>
                        <br>
                        從概念發想、空間規劃，到材料選擇與施工品質<br>
                        我們運用專業技術與創新工法，
                        <br>
                        <br>
                        讓每個專案不僅展現美學，更兼具實用機能與工藝細節<br>
                        為空間賦予全新的生命力。<br>
                        在我們眼中，空間不只是生活的場域，<br>
                        更是思想的延伸與情感的寄託。
                    </span>
                </div>
            </div>
            <div class="about-content">
                <img class="img-fluid content-img" :src="about_1_1" alt="about_1_1" />
                <div class="txt-group">
                    <span class="txt">
                        我們透過精準的工程整合、結構配置與材質應用，在質感與機能間尋找完美平衡，<br>
                        讓每一寸空間回應人們對美好生活的嚮往，帶來極致的視覺、觸覺與使用體驗。<br>
                        從防水、隔音、照明到系統櫃設計，<br>
                        每個細節都經過精心考量與細緻施工，確保品質與美感兼具。
                        <br>
                        <br>
                        讓空間不僅承載生活，更能反映心境，實現理想中的家與商業空間。<br>
                        舍享，不只是設計公司，更是裝修與空間創意的實踐者。<br>
                        舍身處地，由心出發，讓生活更有溫度，與您一同突破想像的邊界，<br>
                        結合美學與工程技術，打造獨一無二的專屬空間。
                    </span>
                    <button class="txt-btn" @click="$router.push('works')">
                        <span class="btn-txt">觀看更多案例</span>
                        <img class="img-fluid" :src="arrow_right" alt="arrow_right" />
                    </button>
                </div>
            </div>
            <div class="about-pic">
                <div class="pic-container">
                    <img class="img-fluid" :src="about_2_1" alt="about_2_1" />
                    <img class="img-fluid" :src="about_2_2" alt="about_2_2" />
                    <img class="img-fluid" :src="about_2_3" alt="about_2_3" />
                    <img class="img-fluid" :src="about_2_4" alt="about_2_4" />
                    <img class="img-fluid" :src="about_2_5" alt="about_2_5" />
                    <img class="img-fluid" :src="about_2_1" alt="about_2_1" />
                    <img class="img-fluid" :src="about_2_2" alt="about_2_2" />
                    <img class="img-fluid" :src="about_2_3" alt="about_2_3" />
                    <img class="img-fluid" :src="about_2_4" alt="about_2_4" />
                    <img class="img-fluid" :src="about_2_5" alt="about_2_5" />
                </div>
            </div>
        </div>
    </PageFrame>
</template>

<script setup>
import PageFrame from '@/layout/PageFrame.vue';
import arrow_right from '@/assets/icons/arrow_right_w.svg';
import about_1_1 from '@/assets/img/about/Rectangle_15.svg';
import about_2_1 from '@/assets/img/about/Rectangle_4.jpg';
import about_2_2 from '@/assets/img/about/Rectangle_5.jpg';
import about_2_3 from '@/assets/img/about/Rectangle_6.jpg';
import about_2_4 from '@/assets/img/about/Rectangle_7.jpg';
import about_2_5 from '@/assets/img/about/Rectangle_8.jpg';

import { useRoute } from 'vue-router';

const route = useRoute();

</script>