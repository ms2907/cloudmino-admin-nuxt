<template>
    <ConfirmDialog :group="group">
        <template #message="slotProps">
            <div class="text-center">
                <p class="mb-2">
                    {{ slotProps.message.message }}
                </p>
                <p v-if="slotProps.message.params?.title">
                    {{ slotProps.message.params.title }}
                </p>
            </div>
        </template>
    </ConfirmDialog>
</template>

<script setup>
const props = defineProps({
    group: {
        type: String,
        required: true,
    },
    header: {
        type: String,
        default: t("Delete Record", "حذف السجل"),
    },
    message: {
        type: String,
        default: t(
            "This record will be deleted, Are you sure?",
            "سيتم حذف هذا السجل ، هل أنت متأكد؟"
        ),
    },
});
const emit = defineEmits(["deleteRecordConfirmed"]);
const confirm = useConfirm();

const deleteRecord = (group, params = {}) => {
    confirm.require({
        params: params,
        group: group,
        header: props.header,
        message: props.message,
        rejectProps: {
            label: t("Cancel", "إلغاء"),
            severity: "secondary",
            outlined: true,
        },
        acceptProps: {
            label: t("Delete", "حذف"),
            severity: "danger",
        },
        accept: () => {
            emit("deleteRecordConfirmed", params);
        },
    });
};

defineExpose({ deleteRecord });
</script>