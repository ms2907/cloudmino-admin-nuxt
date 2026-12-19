<template>
    <Card class="h-full">
        <template #title>
            <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                    <span
                        class="flex items-center justify-center size-8 rounded-full bg-slate-100 text-slate-600"
                    >
                        <i class="pi pi-phone text-sm"></i>
                    </span>
                    <span>Phones</span>
                    <Tag
                        v-if="phonesProp.length"
                        severity="secondary"
                        rounded
                        :value="phonesProp.length"
                    />
                </div>
                <Button
                    size="small"
                    variant="outlined"
                    severity="secondary"
                    icon="pi pi-plus"
                    v-tooltip.top="'Add phone'"
                    :aria-label="'Add phone'"
                    @click="isNewPhoneDialogVisible = true"
                />
            </div>
            <Divider class="my-2" />
        </template>
        <template #content>
            <div
                v-if="phonesProp.length === 0"
                class="flex flex-col items-center gap-2 py-6 text-slate-400"
            >
                <i class="pi pi-phone text-2xl"></i>
                <span class="text-sm">No phones yet</span>
            </div>
            <ul v-else class="divide-y divide-slate-100">
                <li
                    v-for="item in phonesProp"
                    :key="item.id"
                    class="group flex items-center justify-between gap-2 py-1.5"
                >
                    <a
                        :href="itemHref(item.phone)"
                        class="min-w-0 truncate hover:text-primary hover:underline"
                        :title="item.phone"
                    >
                        {{ item.phone }}
                    </a>
                    <Button
                        size="small"
                        variant="text"
                        severity="danger"
                        icon="pi pi-trash"
                        class="shrink-0 opacity-60 group-hover:opacity-100"
                        v-tooltip.left="'Delete phone'"
                        :aria-label="'Delete phone'"
                        @click="
                            deleteConfirmDialog.deleteRecord(
                                'deleteCustomerPhone',
                                {
                                    id: item.id,
                                    title: item.phone,
                                },
                            )
                        "
                    />
                </li>
            </ul>
        </template>
    </Card>

    <Dialog
        v-model:visible="isNewPhoneDialogVisible"
        dismissableMask
        modal
        header="Add New Phone"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerPhoneForm
            :customerId="customerIdProp"
            @recordSaved="saved"
        />
    </Dialog>

    <PrimeDeleteConfirmDialog
        group="deleteCustomerPhone"
        ref="deleteConfirmDialog"
        @deleteRecordConfirmed="deleteRecordConfirmed"
    />
</template>

<script setup>
// The phones come with the customer (get_customer); after any change the parent reloads it
const props = defineProps({
    customerIdProp: {
        type: Number,
        required: true,
    },
    phonesProp: {
        type: Array,
        required: true,
    },
});
const emit = defineEmits(["changed"]);

const isNewPhoneDialogVisible = ref(false);
const deleteConfirmDialog = ref();

const itemHref = (value) => `tel:${value?.replace(/[^\d+]/g, "")}`;

const saved = () => {
    isNewPhoneDialogVisible.value = false;
    emit("changed");
};

const deleteRecordConfirmed = (params) => {
    useCustomAxios("delete_customer_phone", { id: params.id }).then(() => {
        emit("changed");
    });
};
</script>
