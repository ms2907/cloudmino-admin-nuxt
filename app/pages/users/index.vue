<template>
    <Card>
        <template #title>
            <div class="flex items-center justify-between">
                <div
                    class="text-[var(--p-card-title-font-size)] font-[var(--p-card-title-font-weight)]"
                >
                    Users
                </div>
                <div>
                    <Button
                        severity="secondary"
                        icon="pi pi-plus"
                        label="New User"
                        @click="isNewRecordDialogVisible = true"
                    />
                </div>
            </div>
            <Divider />
        </template>
        <template #content>
            <div class="mb-4">
                <UiNewDataTable
                    :columns="tableColumns"
                    :isLoading="records?.isLoading"
                    :isFinished="records?.isFinished"
                    :records="records?.data?.items || []"
                    v-model:params="requestParams"
                    @getRecords="getRecords"
                >
                    <tr
                        class="cursor-pointer"
                        v-for="record in records?.data?.items"
                        @click="viewRecord('/users/view', 'userId', record.id)"
                    >
                        <td>{{ record.name }}</td>
                        <td>{{ record.email }}</td>
                        <td>
                            <UiBooleanTag
                                trueLabel="Active"
                                falseLabel="Inactive"
                                :value="record.isActive"
                            />
                        </td>
                        <td>
                            <Tag
                                :severity="record.isAdmin ? 'success' : 'secondary'"
                                :value="record.isAdmin ? 'System Admin' : 'Normal User'"
                            />
                        </td>
                    </tr>
                </UiNewDataTable>
            </div>
            <Paginator
                :rows="records?.data?.meta?.perPage"
                :totalRecords="records?.data?.meta?.totalCount"
                :pageLinkSize="3"
                :template="{
                    '640px':
                        'PrevPageLink PageLinks NextPageLink JumpToPageDropdown',
                    default:
                        'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink JumpToPageDropdown',
                }"
                @page="(e) => pageChanged(e)"
            ></Paginator>
        </template>
    </Card>

    <Dialog
        v-model:visible="isNewRecordDialogVisible"
        dismissableMask
        modal
        header="New User"
        :style="{ width: '36rem' }"
    >
        <FormsUserForm @recordSaved="recordSaved" />
    </Dialog>
</template>

<script setup>
onBeforeMount(() => {
    getRecords();
});

const tableColumns = [
    { label: "Name", nameInDB: "name" },
    { label: "Email", nameInDB: "email" },
    { label: "Status" },
    { label: "User Type" },
];
const isNewRecordDialogVisible = ref();
const records = ref();
const requestParams = ref({
    page: 1,
});

const getRecords = () => {
    records.value = useCustomAxios(
        "get_users",
        requestParams.value,
        records.value?.data
    );
};

const recordSaved = () => {
    getRecords();
    isNewRecordDialogVisible.value = false;
};

const pageChanged = (event) => {
    if (requestParams.value.page != event.page + 1) {
        requestParams.value.page = event.page + 1;
        getRecords();
    }
};
</script>
