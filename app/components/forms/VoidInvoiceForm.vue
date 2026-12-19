<template>
    <form @submit.prevent="submit">
        <UiRequestErrors :request="request" />
        <Message severity="warn" class="mb-4" :closable="false">
            The invoice keeps its number but no longer counts as due. The
            periods it billed can be billed again.
        </Message>
        <div class="mb-4">
            <label class="mb-2 block">Reason</label>
            <InputText fluid maxlength="255" v-model="reason" />
        </div>
        <div>
            <Button
                type="submit"
                severity="danger"
                label="Void Invoice"
                icon="pi pi-ban"
                :disabled="!reason"
                :loading="request?.isLoading"
            />
        </div>
    </form>
</template>

<script setup>
const props = defineProps({
    invoiceIdProp: {
        type: Number,
        required: true,
    },
});

const emit = defineEmits(["invoiceVoided"]);
const reason = ref("");
const request = ref();

const submit = () => {
    request.value = useCustomAxios("void_invoice", {
        id: props.invoiceIdProp,
        reason: reason.value,
    });
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("invoiceVoided");
        }
    },
);
</script>
