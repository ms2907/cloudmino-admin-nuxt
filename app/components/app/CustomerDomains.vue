<template>
    <Card class="h-full">
        <template #title>
            <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                    <span
                        class="flex items-center justify-center size-8 rounded-full bg-slate-100 text-slate-600"
                    >
                        <i class="pi pi-globe text-sm"></i>
                    </span>
                    <span>Domains</span>
                    <Tag
                        v-if="domainsProp.length"
                        severity="secondary"
                        rounded
                        :value="domainsProp.length"
                    />
                </div>
                <Button
                    size="small"
                    variant="outlined"
                    severity="secondary"
                    icon="pi pi-plus"
                    v-tooltip.top="'Add domain'"
                    :aria-label="'Add domain'"
                    @click="isNewDomainDialogVisible = true"
                />
            </div>
            <Divider class="my-2" />
        </template>
        <template #content>
            <div
                v-if="domainsProp.length === 0"
                class="flex flex-col items-center gap-2 py-6 text-slate-400"
            >
                <i class="pi pi-globe text-2xl"></i>
                <span class="text-sm">No domains yet</span>
            </div>
            <ul v-else class="divide-y divide-slate-100">
                <li
                    v-for="item in domainsProp"
                    :key="item.id"
                    class="group flex items-center justify-between gap-2 py-1.5"
                >
                    <a
                        :href="itemHref(item.domain)"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="min-w-0 truncate hover:text-primary hover:underline"
                        :title="item.domain"
                    >
                        {{ item.domain }}
                    </a>
                    <Button
                        size="small"
                        variant="text"
                        severity="danger"
                        icon="pi pi-trash"
                        class="shrink-0 opacity-60 group-hover:opacity-100"
                        v-tooltip.left="'Delete domain'"
                        :aria-label="'Delete domain'"
                        @click="
                            deleteConfirmDialog.deleteRecord(
                                'deleteCustomerDomain',
                                {
                                    id: item.id,
                                    title: item.domain,
                                },
                            )
                        "
                    />
                </li>
            </ul>
        </template>
    </Card>

    <Dialog
        v-model:visible="isNewDomainDialogVisible"
        dismissableMask
        modal
        header="Add New Domain"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerDomainForm
            :customerId="customerIdProp"
            @recordSaved="saved"
        />
    </Dialog>

    <PrimeDeleteConfirmDialog
        group="deleteCustomerDomain"
        ref="deleteConfirmDialog"
        @deleteRecordConfirmed="deleteRecordConfirmed"
    />
</template>

<script setup>
// The domains come with the customer (get_customer); after any change the parent reloads it
const props = defineProps({
    customerIdProp: {
        type: Number,
        required: true,
    },
    domainsProp: {
        type: Array,
        required: true,
    },
});
const emit = defineEmits(["changed"]);

const isNewDomainDialogVisible = ref(false);
const deleteConfirmDialog = ref();

const itemHref = (value) =>
    /^https?:\/\//i.test(value) ? value : `https://${value}`;

const saved = () => {
    isNewDomainDialogVisible.value = false;
    emit("changed");
};

const deleteRecordConfirmed = (params) => {
    useCustomAxios("delete_customer_domain", { id: params.id }).then(() => {
        emit("changed");
    });
};
</script>
