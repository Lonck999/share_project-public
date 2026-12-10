<template>
    <PageFrame>
        <div class="service">
            <div class="service-header">
                <div class="heading-group">
                    <span class="txt-1">Service</span>
                    <span class="txt-2">服務流程</span>
                </div>
            </div>
            <div class="service-content">
                <Accordion :items="accordionItems" :defaultActiveIndices="[0]" />
            </div>
        </div>
    </PageFrame>
</template>

<script setup>
import PageFrame from '@/layout/PageFrame.vue';
import Accordion from '@/components/Accordion.vue';
import content_img_1_1 from '@/assets/img/service/1_1.png';
import content_img_1_2 from '@/assets/img/service/1_2.png';
import content_img_1_3 from '@/assets/img/service/1_3.png';
import content_img_2_1 from '@/assets/img/service/2_1.png';
import content_img_2_2 from '@/assets/img/service/2_2.png';
import content_img_2_3 from '@/assets/img/service/2_3.png';
import content_img_2_4 from '@/assets/img/service/2_4.png';
import content_img_3_1 from '@/assets/img/service/3_1.png';
import content_img_3_2 from '@/assets/img/service/3_2.png';

const accordionItems = [
    {
        title: '前期諮詢與規劃階段',
        contents: [
            {
                subTitle: '初步洽談',
                description: '了解目前房屋狀況、業主風格、需求與裝修預算。',
                image: content_img_1_1
            },
            {
                subTitle: '現場場勘丈量',
                description: '現場環境拍攝、丈量、水電配置勘查。\n檢視屋況或提供平面圖進行規劃。',
                image: content_img_1_2
            },
            {
                subTitle: '平面規劃',
                description: '初步規劃平面配置圖，討論概念與估算金額。\n平面規劃圖定案。',
                image: content_img_1_3
            },
        ]
    },
    {
        title: '設計深化與合約簽訂階段',
        contents: [
            {
                subTitle: '設計合約簽訂',
                description: '簽訂設計合約。\n無須收取設計費，僅收每坪 3,500 元保證金（可抵工程款，最低以 20 坪計算）。',
                image: content_img_2_1
            },
            {
                subTitle: '設計規劃細節討論',
                description: '製作 3D 圖呈現整體空間。\n確認工程項目與材料材質。\n與業主進行細部討論與調整。',
                image: content_img_2_2
            },
            {
                subTitle: '工程施工估價',
                description: '提出定案後之總工程款報價。',
                image: content_img_2_3
            },
            {
                subTitle: '簽訂工程合約',
                description: '確認合約內容（材質、顏色、金額等）並簽約。\n支付工程總價一定比例作為首期款。',
                image: content_img_2_4
            }
        ]
    },
    {
        title: '工程執行與完工交付階段',
        contents: [
            {
                subTitle: '工程施作',
                description: '專職人員現場監工，確保進度與品質。\n按照設計圖與合約約定施工，依進度收取款項。',
                image: content_img_3_1
            },
            {
                subTitle: '完工驗收交屋',
                description: '工程竣工，與業主共同驗收。\n提供一年保固（不含消耗品；天災與人為損壞另行報價維修）。',
                image: content_img_3_2
            }
        ]
    }
];

</script>