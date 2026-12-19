<template>
    <Card class="h-full">
        <template #title>
            <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                    <span
                        class="flex items-center justify-center size-8 rounded-full bg-slate-100 text-slate-600"
                    >
                        <i class="pi pi-envelope text-sm"></i>
                    </span>
                    <span>Emails</span>
                    <Tag
                        v-if="emailsProp.length"
                        severity="secondary"
                        rounded
                        :value="emailsProp.length"
                    />
                </div>
                <Button
                    size="small"
                    variant="outlined"
                    severity="secondary"
                    icon="pi pi-plus"
                    v-tooltip.top="'Add email'"
                    :aria-label="'Add email'"
                    @click="isNewEmailDialogVisible = true"
                />
            </div>
            <Divider class="my-2" />
        </template>
        <template #content>
            <div
                v-if="emailsProp.length === 0"
                class="flex flex-col items-center gap-2 py-6 text-slate-400"
            >
                <i class="pi pi-envelope text-2xl"></i>
                <span class="text-sm">No emails yet</span>
            </div>
            <ul v-else class="divide-y divide-slate-100">
                <li
                    v-for="item in emailsProp"
                    :key="item.id"
                    class="group flex items-center justify-between gap-2 py-1.5"
                >
                    <a
                        :href="itemHref(item.email)"
                        class="min-w-0 truncate hover:text-primary hover:underline"
                        :title="item.email"
                    >
                        {{ item.email }}
                    </a>
                    <Button
                        size="small"
                        variant="text"
                        severity="danger"
                        icon="pi pi-trash"
                        class="shrink-0 opacity-60 group-hover:opacity-100"
                        v-tooltip.left="'Delete email'"
                        :aria-label="'Delete email'"
                        @click="
                            deleteConfirmDialog.deleteRecord(
                                'deleteCustomerEmail',
                                {
                                    id: item.id,
                                    title: item.email,
                                },
                            )
                        "
                    />
                </li>
            </ul>
        </template>
    </Card>

    <Dialog
        v-model:visible="isNewEmailDialogVisible"
        dismissableMask
        modal
        header="Add New Email"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerEmailForm
            :customerId="customerIdProp"
            @recordSaved="saved"
        />
    </Dialog>

    <PrimeDeleteConfirmDialog
        group="deleteCustomerEmail"
        ref="deleteConfirmDialog"
        @deleteRecordConfirmed="deleteRecordConfirmed"
    />
</template>

<script setup>
// The emails come with the customer (get_customer); after any change the parent reloads it
const props = defineProps({
    customerIdProp: {
        type: Number,
        required: true,
    },
    emailsProp: {
        type: Array,
        required: true,
    },
});
const emit = defineEmits(["changed"]);

const isNewEmailDialogVisible = ref(false);
const deleteConfirmDialog = ref();

const itemHref = (value) => `mailto:${value}`;

const saved = () => {
    isNewEmailDialogVisible.value = false;
    emit("changed");
};

const deleteRecordConfirmed = (params) => {
    useCustomAxios("delete_customer_email", { id: params.id }).then(() => {
        emit("changed");
    });
};
</script>
