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
                        <div class="font-semibold">Field</div>
                        <div class="col-span-2">
                            {{ record?.data?.field }}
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
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Phones</div>
                        <div class="col-span-2 grid gap-1">
                            <div class="text-end">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    severity="secondary"
                                    icon="pi pi-plus"
                                    @click="isNewPhoneDialogVisible = true"
                                />
                            </div>
                            <div
                                v-for="phoneRecord in record?.data?.phones"
                                class="flex items-center justify-between gap-2"
                            >
                                {{ phoneRecord.phone }}
                                <span>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        severity="danger"
                                        icon="pi pi-trash"
                                        @click="
                                            deleteCustomerPhoneConfirmDialog.deleteRecord(
                                                'deleteCustomerPhone',
                                                {
                                                    id: phoneRecord.id,
                                                    title: phoneRecord.phone,
                                                },
                                            )
                                        "
                                    />
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Emails</div>
                        <div class="col-span-2 grid gap-1">
                            <div class="text-end">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    severity="secondary"
                                    icon="pi pi-plus"
                                    @click="isNewEmailDialogVisible = true"
                                />
                            </div>
                            <div
                                v-for="emailRecord in record?.data?.emails"
                                class="flex items-center justify-between gap-2"
                            >
                                {{ emailRecord.email }}
                                <span>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        severity="danger"
                                        icon="pi pi-trash"
                                        @click="
                                            deleteCustomerEmailConfirmDialog.deleteRecord(
                                                'deleteCustomerEmail',
                                                {
                                                    id: emailRecord.id,
                                                    title: emailRecord.email,
                                                },
                                            )
                                        "
                                    />
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Domains</div>
                        <div class="col-span-2 grid gap-1">
                            <div class="text-end">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    severity="secondary"
                                    icon="pi pi-plus"
                                    @click="isNewDomainDialogVisible = true"
                                />
                            </div>
                            <div
                                v-for="domainRecord in record?.data?.domains"
                                class="flex items-center justify-between gap-2"
                            >
                                {{ domainRecord.domain }}
                                <span>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        severity="danger"
                                        icon="pi pi-trash"
                                        @click="
                                            deleteCustomerDomainConfirmDialog.deleteRecord(
                                                'deleteCustomerDomain',
                                                {
                                                    id: domainRecord.id,
                                                    title: domainRecord.domain,
                                                },
                                            )
                                        "
                                    />
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </template>
        </Card>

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

    <Dialog
        v-model:visible="isNewPhoneDialogVisible"
        dismissableMask
        modal
        header="Add New Phone"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerPhoneForm
            :customerId="record?.data?.id"
            @recordSaved="phoneSaved"
        />
    </Dialog>

    <Dialog
        v-model:visible="isNewEmailDialogVisible"
        dismissableMask
        modal
        header="Add New Email"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerEmailForm
            :customerId="record?.data?.id"
            @recordSaved="emailSaved"
        />
    </Dialog>

    <Dialog
        v-model:visible="isNewDomainDialogVisible"
        dismissableMask
        modal
        header="Add New Domain"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerDomainForm
            :customerId="record?.data?.id"
            @recordSaved="domainSaved"
        />
    </Dialog>

    <PrimeDeleteConfirmDialog
        group="deleteCustomer"
        ref="deleteConfirmDialog"
        @deleteRecordConfirmed="deleteRecordConfirmed"
    />

    <PrimeDeleteConfirmDialog
        group="deleteCustomerPhone"
        ref="deleteCustomerPhoneConfirmDialog"
        @deleteRecordConfirmed="deleteCustomerPhoneConfirmed"
    />

    <PrimeDeleteConfirmDialog
        group="deleteCustomerEmail"
        ref="deleteCustomerEmailConfirmDialog"
        @deleteRecordConfirmed="deleteCustomerEmailConfirmed"
    />

    <PrimeDeleteConfirmDialog
        group="deleteCustomerDomain"
        ref="deleteCustomerDomainConfirmDialog"
        @deleteRecordConfirmed="deleteCustomerDomainConfirmed"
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
const isNewPhoneDialogVisible = ref(false);
const isNewEmailDialogVisible = ref(false);
const isNewDomainDialogVisible = ref(false);
const deleteConfirmDialog = ref();
const deleteCustomerPhoneConfirmDialog = ref();
const deleteCustomerEmailConfirmDialog = ref();
const deleteCustomerDomainConfirmDialog = ref();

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

const deleteCustomerPhoneConfirmed = (params) => {
    useCustomAxios("delete_customer_phone", {
        id: params.id,
    }).then(() => {
        getRecord();
    });
};

const deleteCustomerEmailConfirmed = (params) => {
    useCustomAxios("delete_customer_email", {
        id: params.id,
    }).then(() => {
        getRecord();
    });
};

const deleteCustomerDomainConfirmed = (params) => {
    useCustomAxios("delete_customer_domain", {
        id: params.id,
    }).then(() => {
        getRecord();
    });
};

const phoneSaved = () => {
    isNewPhoneDialogVisible.value = false;
    getRecord();
};

const emailSaved = () => {
    isNewEmailDialogVisible.value = false;
    getRecord();
};

const domainSaved = () => {
    isNewDomainDialogVisible.value = false;
    getRecord();
};
</script>
