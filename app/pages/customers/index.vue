<template>
    <Card>
        <template #title>
            <div class="flex items-center justify-between">
                <div
                    class="text-[var(--p-card-title-font-size)] font-[var(--p-card-title-font-weight)]"
                >
                    Customers
                </div>
                <div>
                    <Button
                        severity="secondary"
                        icon="pi pi-plus"
                        label="New Customer"
                        @click="isNewRecordDialogVisible = true"
                    />
                </div>
            </div>
            <Divider />
        </template>
        <!-- <template #subtitle>
            <p class="mb-8">Manage your customers.</p>
        </template> -->
        <template #content>
            <div class="mb-4">
                <FiltersCustomersFilter
                    @getRecords="getRecords"
                    v-model:params="requestParams"
                />
            </div>
            <div class="mb-4">
                <UiNewDataTable
                    :columns="[
                        {
                            label: 'Name',
                            nameInDB: 'name',
                        },
                        { label: 'Type' },
                        {
                            label: 'Field',
                            nameInDB: 'field',
                        },
                        {
                            label: 'City',
                            nameInDB: 'city',
                        },
                        { label: 'Status' },
                    ]"
                    :isLoading="records?.isLoading"
                    :isFinished="records?.isFinished"
                    :records="records?.data?.items || []"
                    v-model:params="requestParams"
                    @getRecords="getRecords"
                >
                    <tr
                        class="cursor-pointer"
                        v-for="record in records?.data?.items"
                        @click="
                            viewRecord(
                                '/customers/view',
                                'customerId',
                                record?.id,
                            )
                        "
                    >
                        <td>{{ record?.name }}</td>
                        <td>
                            {{
                                record?.type === "company"
                                    ? "Company"
                                    : "Individual"
                            }}
                        </td>
                        <td>{{ record?.field }}</td>
                        <td>
                            {{
                                [record?.city, record?.country]
                                    .filter(Boolean)
                                    .join(", ")
                            }}
                        </td>
                        <td>
                            <UiBooleanTag
                                trueLabel="Active"
                                falseLabel="Inactive"
                                :value="record?.isActive"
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
        header="New Customer"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerForm @recordSaved="recordSaved" />
    </Dialog>
</template>

<script setup>
onBeforeMount(() => {
    getRecords();
});

const isNewRecordDialogVisible = ref();
const records = ref();
const requestParams = ref({
    page: 1,
});

const getRecords = () => {
    records.value = useCustomAxios(
        "get_customers",
        requestParams.value,
        records.value?.data,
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
