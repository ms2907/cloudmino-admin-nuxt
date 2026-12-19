<template>
    <form @submit.prevent="submit">
        <div class="mb-4">
            <label class="mb-2 block">Domain</label>
            <InputText autofocus fluid v-model="newRecord.domain" />
        </div>
        <div>
            <Button
                type="submit"
                label="Submit"
                icon="pi pi-check"
                :loading="request?.isLoading"
            />
        </div>
    </form>
</template>

<script setup>
onBeforeMount(() => {
    if (props.customerId) {
        newRecord.value.customerId = props.customerId;
    }
});

const props = defineProps({
    customerId: {
        type: Number,
        required: true,
    },
});

const toast = useToast();
const emit = defineEmits(["recordSaved"]);
const requiredData = ref();
const newRecord = ref({
    customerId: null,
    domain: null,
});
const request = ref();

const submit = () => {
    request.value = useCustomAxios("add_customer_domain", newRecord.value);
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("recordSaved", request.value?.data?.id);
        }
    },
);
</script>
