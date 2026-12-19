<template>
    <Skeleton v-if="record?.isLoading && !record?.data" class="h-96!" />
    <div v-else>
        <Card class="mb-8">
            <template #title>
                <div class="flex items-center justify-between gap-4">
                    <div>Customer</div>
                    <div class="flex items-center gap-2">
                        <Button
                            size="small"
                            variant="outlined"
                            severity="secondary"
                            icon="pi pi-pencil"
                            label="Edit"
                            @click="isEditRecordDialogVisible = true"
                        />
                        <Button
                            size="small"
                            variant="outlined"
                            severity="danger"
                            icon="pi pi-trash"
                            label="Delete"
                            @click="
                                deleteConfirmDialog.deleteRecord(
                                    'deleteCustomer',
                                    {
                                        id: record?.data?.id,
                                        title: record?.data?.name,
                                    },
                                )
                            "
                        />
                    </div>
                </div>
                <Divider class="my-2" />
            </template>
            <template #content>
                <div class="grid sm:grid-cols-2 gap-4">
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Name</div>
                        <div class="col-span-2">
                            <span v-if="record?.data?.salutation">
                                {{ record?.data?.salutation }}
                            </span>
                            {{ record?.data?.name }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Type</div>
                        <div class="col-span-2 flex flex-wrap gap-1">
                            <Tag
                                severity="secondary"
                                :value="
                                    record?.data?.type === 'company'
                                        ? 'Company'
                                        : 'Individual'
                                "
                            />
                            <UiBooleanTag
                                trueLabel="Active"
                                falseLabel="Inactive"
                                :value="record?.data?.isActive"
                            />
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Address</div>
                        <div class="col-span-2">
                            {{ record?.data?.address }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">City</div>
                        <div class="col-span-2">
                            {{ record?.data?.city }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Country</div>
                        <div class="col-span-2">
                            {{ record?.data?.country }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Tax Number</div>
                        <div class="col-span-2">
                            {{ record?.data?.taxNumber }}
                        </div>
                    </div>
                </div>
            </template>
        </Card>

        <div class="mb-8 grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            <AppCustomerPhones
                :customerIdProp="record?.data?.id"
                :phonesProp="record?.data?.phones || []"
                @changed="getRecord"
            />
            <AppCustomerEmails
                :customerIdProp="record?.data?.id"
                :emailsProp="record?.data?.emails || []"
                @changed="getRecord"
            />
            <AppCustomerDomains
                :customerIdProp="record?.data?.id"
                :domainsProp="record?.data?.domains || []"
                @changed="getRecord"
            />
        </div>

        <div class="mb-8">
            <AppCustomerContacts
                :customerIdProp="record?.data?.id"
                :contactsProp="record?.data?.contacts || []"
                @changed="getRecord"
            />
        </div>

        <div class="mb-8">
            <AppCustomerServices
                :customerIdProp="record?.data?.id"
                :customerServicesProp="record?.data?.services || []"
                @changed="getRecord"
            />
        </div>

        <div class="mb-8">
            <AppCustomerInvoices
                :customerIdProp="record?.data?.id"
                :invoicesProp="record?.data?.invoices || []"
                @changed="getRecord"
            />
        </div>

        <AppCustomerPayments
            :customerIdProp="record?.data?.id"
            :customerPaymentsProp="record?.data?.payments || []"
        />
    </div>

    <Dialog
        v-model:visible="isEditRecordDialogVisible"
        dismissableMask
        modal
        header="Edit Customer"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerForm :record="record?.data" @recordSaved="recordSaved" />
    </Dialog>

    <PrimeDeleteConfirmDialog
        group="deleteCustomer"
        ref="deleteConfirmDialog"
        @deleteRecordConfirmed="deleteRecordConfirmed"
    />
</template>

<script setup>
onBeforeMount(() => {
    if (!recordId?.value) {
        return navigateTo("/customers");
    }
    getRecord();
});

const recordId = useState("customerId");
const record = ref();
const isEditRecordDialogVisible = ref(false);
const deleteConfirmDialog = ref();

const getRecord = () => {
    record.value = useCustomAxios(
        "get_customer",
        { id: recordId.value },
        record.value?.data,
    );
};

const recordSaved = () => {
    isEditRecordDialogVisible.value = false;
    getRecord();
};

const deleteRecordConfirmed = (params) => {
    useCustomAxios("delete_customer", {
        id: params.id,
    }).then(() => {
        navigateTo("/customers");
    });
};
</script>
