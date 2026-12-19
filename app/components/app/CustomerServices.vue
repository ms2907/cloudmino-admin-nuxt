<template>
    <Card>
        <template #title>
            <div class="flex items-center justify-between gap-4">
                <div>Customer Services</div>
                <div class="flex items-center gap-2">
                    <Button
                        size="small"
                        variant="outlined"
                        severity="secondary"
                        icon="pi pi-plus"
                        label="Add New Service"
                        @click="isNewRecordDialogVisible = true"
                    />
                </div>
            </div>
            <Divider class="my-2" />
        </template>
        <template #content>
            <UiNewDataTable
                :columns="[
                    { label: 'Service', nameInDB: 'service' },
                    { label: 'Billing', nameInDB: 'billingType' },
                    { label: 'Price', nameInDB: 'unitPrice' },
                    { label: 'Start Date', nameInDB: 'startDate' },
                    { label: 'Next Billing', nameInDB: 'nextBillingDate' },
                    { label: 'Status', nameInDB: 'status' },
                    {},
                ]"
                :isLoading="false"
                :isFinished="true"
                :records="customerServices?.data?.items || []"
                v-model:params="requestParams"
                @getRecords="getRecords"
            >
                <tr
                    class="cursor-pointer"
                    v-for="record in customerServices?.data?.items || []"
                    @click="editRecord(record)"
                >
                    <td>{{ record?.service }}</td>
                    <td>
                        {{
                            intervalLabel(
                                record?.intervalUnit,
                                record?.intervalCount,
                            )
                        }}
                    </td>
                    <td>
                        {{ formatMoney(record?.unitPrice, record?.currency) }}
                        <span
                            v-if="Number(record?.quantity) != 1"
                            class="text-slate-500"
                        >
                            × {{ Number(record?.quantity) }}
                        </span>
                    </td>
                    <td>
                        {{ record?.startDate }}
                        <span v-if="record?.endDate" class="text-slate-500">
                            → {{ record?.endDate }}
                        </span>
                    </td>
                    <td>{{ record?.nextBillingDate }}</td>
                    <td>
                        <Tag
                            :severity="statusSeverity[record?.status]"
                            :value="record?.status"
                            class="capitalize"
                        />
                    </td>
                    <td>
                        <Button
                            size="small"
                            variant="outlined"
                            severity="danger"
                            icon="pi pi-trash"
                            @click.stop="
                                deleteConfirmDialog.deleteRecord(
                                    'deleteCustomerService',
                                    {
                                        id: record?.id,
                                        title:
                                            record?.service +
                                            ' - ' +
                                            formatMoney(
                                                record?.unitPrice,
                                                record?.currency,
                                            ),
                                    },
                                )
                            "
                        />
                    </td>
                </tr>
            </UiNewDataTable>
        </template>
    </Card>

    <Dialog
        v-model:visible="isNewRecordDialogVisible"
        dismissableMask
        modal
        header="Add New Service"
        :style="{ width: '40rem' }"
    >
        <FormsCustomerServiceForm
            :customerIdProp="customerIdProp"
            @serviceSaved="serviceSaved"
        />
    </Dialog>

    <Dialog
        v-model:visible="isEditRecordDialogVisible"
        dismissableMask
        modal
        header="Edit Service"
        :style="{ width: '40rem' }"
    >
        <FormsCustomerServiceForm
            :customerServiceProp="selectedRecord"
            @serviceSaved="serviceSaved"
        />
    </Dialog>

    <PrimeDeleteConfirmDialog
        group="deleteCustomerService"
        ref="deleteConfirmDialog"
        @deleteRecordConfirmed="deleteRecordConfirmed"
    />
</template>

<script setup>
onBeforeMount(() => {
    if (props.customerServicesProp.length > 0) {
        customerServices.value = {
            data: { items: props.customerServicesProp },
        };
    }
});

const props = defineProps({
    customerIdProp: {
        type: Number,
        required: true,
    },
    customerServicesProp: {
        type: Array,
        required: true,
    },
});
const emit = defineEmits(["changed"]);
const statusSeverity = {
    active: "success",
    paused: "warn",
    cancelled: "danger",
    completed: "secondary",
};
const requestParams = ref({});
const customerServices = ref();
const isNewRecordDialogVisible = ref(false);
const isEditRecordDialogVisible = ref(false);
const selectedRecord = ref();
const deleteConfirmDialog = ref();

const getRecords = () => {
    customerServices.value = useCustomAxios(
        "get_one_customer_services",
        { customerId: props.customerIdProp, ...requestParams.value },
        customerServices.value?.data,
    );
};

const editRecord = (record) => {
    selectedRecord.value = record;
    isEditRecordDialogVisible.value = true;
};

const serviceSaved = () => {
    isNewRecordDialogVisible.value = false;
    isEditRecordDialogVisible.value = false;
    getRecords();
    emit("changed");
};

const deleteRecordConfirmed = (params) => {
    useCustomAxios("delete_customer_service", {
        id: params.id,
    }).then(() => {
        getRecords();
    });
};

watch(
    () => props.customerServicesProp,
    () => {
        if (props.customerServicesProp.length > 0) {
            customerServices.value = {
                data: { items: props.customerServicesProp },
            };
        }
    },
);
</script>
