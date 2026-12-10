<template>
    <v-select :modelValue="modelValue" @update:modelValue="emit('update:modelValue', $event)" :options="options"
        placeholder="請選擇" class="select-scroll">
        <template #open-indicator>
            <img class="img-fluid vs__open-indicator" :src="arrow_down" alt="arrow_down" />
        </template>
    </v-select>
</template>

<script setup>
import vSelect from "vue-select";
import arrow_down from '@/assets/icons/arrow_down.svg';
const props = defineProps({
    modelValue: [String, Number, Object, null],
    options: {
        type: Array,
        required: true,
    },
});
const emit = defineEmits(['update:modelValue']);
</script>