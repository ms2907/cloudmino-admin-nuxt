<template>
    <Card>
        <template #title>
            <div class="flex items-center justify-between">
                <div
                    class="text-[var(--p-card-title-font-size)] font-[var(--p-card-title-font-weight)]"
                >
                    Company Profiles
                </div>
                <div>
                    <Button
                        severity="secondary"
                        icon="pi pi-plus"
                        label="New Company Profile"
                        @click="openForm(null)"
                    />
                </div>
            </div>
            <Divider />
        </template>
        <template #content>
            <p class="mb-4 text-sm text-slate-500">
                The companies invoices can be printed under. Logos are the image files in
                yii2/common/assets.
            </p>
            <UiNewDataTable
                :columns="[
                    { label: 'Logo' },
                    { label: 'Name' },
                    { label: 'Code' },
                    { label: 'Contact' },
                    { label: '' },
                ]"
                :isLoading="records?.isLoading"
                :isFinished="records?.isFinished"
                :records="records?.data?.items || []"
            >
                <tr
                    class="cursor-pointer"
                    v-for="record in records?.data?.items"
                    @click="openForm(record)"
                >
                    <td>
                        <img
                            v-if="record.logo"
                            :src="record.logo"
                            :alt="record.companyName"
                            class="h-8 max-w-40 object-contain"
                        />
                        <span v-else class="text-sm text-slate-400">No logo</span>
                    </td>
                    <td>
                        <div>{{ record.companyName }}</div>
                        <div
                            v-if="record.companyNameAr"
                            dir="rtl"
                            class="text-sm text-slate-500 text-start"
                        >
                            {{ record.companyNameAr }}
                        </div>
                    </td>
                    <td class="font-mono text-sm">{{ record.code }}</td>
                    <td class="text-sm">
                        {{ [record.email, record.phone].filter(Boolean).join(" · ") }}
                    </td>
                    <td class="text-end">
                        <Button
                            size="small"
                            variant="outlined"
                            severity="danger"
                            icon="pi pi-trash"
                            v-tooltip.left="'Delete'"
                            @click.stop="
                                deleteConfirmDialog.deleteRecord(
                                    'deleteCompanyProfile',
                                    { id: record.id, title: record.companyName },
                                )
                            "
                        />
                    </td>
                </tr>
            </UiNewDataTable>
        </template>
    </Card>

    <Dialog
        v-model:visible="isFormDialogVisible"
        dismissableMask
        modal
        :header="editedRecord ? 'Edit Company Profile' : 'New Company Profile'"
        :style="{ width: '48rem' }"
    >
        <FormsCompanyProfileForm
            :key="editedRecord?.id ?? 'new'"
            :record="editedRecord"
            :logoFiles="records?.data?.logoFiles ?? []"
            @recordSaved="recordSaved"
        />
    </Dialog>

    <PrimeDeleteConfirmDialog
        group="deleteCompanyProfile"
        ref="deleteConfirmDialog"
        @deleteRecordConfirmed="deleteRecordConfirmed"
    />
</template>

<script setup>
onBeforeMount(() => {
    getRecords();
});

const records = ref();
const isFormDialogVisible = ref(false);
const editedRecord = ref(null);
const deleteConfirmDialog = ref();

const getRecords = () => {
    records.value = useCustomAxios(
        "get_company_profiles",
        {},
        records.value?.data,
    );
};

const openForm = (record) => {
    editedRecord.value = record;
    isFormDialogVisible.value = true;
};

const recordSaved = () => {
    isFormDialogVisible.value = false;
    getRecords();
};

const deleteRecordConfirmed = (params) => {
    useCustomAxios("delete_company_profile", { id: params.id }).then(() => {
        getRecords();
    });
};
</script>
