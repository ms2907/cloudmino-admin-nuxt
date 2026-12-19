<template>
    <Card>
        <template #title>
            <div class="flex items-center justify-between gap-4">
                <div>Contacts</div>
                <div class="flex items-center gap-2">
                    <Button
                        size="small"
                        variant="outlined"
                        severity="secondary"
                        icon="pi pi-plus"
                        label="Add New Contact"
                        @click="openContactDialog(null)"
                    />
                </div>
            </div>
            <Divider class="my-2" />
        </template>
        <template #content>
            <div
                v-if="contactsProp.length === 0"
                class="text-center text-slate-500 p-4"
            >
                This customer has no contacts
            </div>
            <div v-else class="grid lg:grid-cols-2 gap-4">
                <div
                    v-for="contact in contactsProp"
                    :key="contact.id"
                    class="border border-slate-200 rounded-lg p-4 grid gap-3 content-start"
                >
                    <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                            <div class="font-semibold">
                                <span v-if="contact.salutation">
                                    {{ contact.salutation }}
                                </span>
                                {{ contact.name }}
                            </div>
                            <div
                                v-if="contact.jobTitle"
                                class="text-sm text-slate-500"
                            >
                                {{ contact.jobTitle }}
                            </div>
                            <div class="flex flex-wrap gap-1 mt-2">
                                <Tag
                                    v-if="contact.isPrimary"
                                    severity="info"
                                    value="Primary"
                                />
                                <UiBooleanTag
                                    trueLabel="Active"
                                    falseLabel="Inactive"
                                    :value="contact.isActive"
                                />
                            </div>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <Button
                                size="small"
                                variant="outlined"
                                severity="secondary"
                                icon="pi pi-pencil"
                                title="Edit contact"
                                @click="openContactDialog(contact)"
                            />
                            <Button
                                size="small"
                                variant="outlined"
                                severity="danger"
                                icon="pi pi-trash"
                                title="Delete contact"
                                @click="
                                    deleteConfirmDialog.deleteRecord(
                                        'deleteCustomerContactItem',
                                        {
                                            action: 'delete_customer_contact',
                                            id: contact.id,
                                            title: `${contact.name} (with its phones and emails)`,
                                        },
                                    )
                                "
                            />
                        </div>
                    </div>

                    <div
                        v-for="list in contactLists(contact)"
                        :key="list.key"
                        class="grid gap-1"
                    >
                        <div class="flex items-center justify-between gap-2">
                            <div class="text-sm font-semibold">
                                {{ list.title }}
                            </div>
                            <Button
                                size="small"
                                variant="text"
                                severity="secondary"
                                icon="pi pi-plus"
                                :title="`Add ${list.key}`"
                                @click="openItemDialog(list.key, contact)"
                            />
                        </div>
                        <div
                            v-if="list.items.length === 0"
                            class="text-sm text-slate-400"
                        >
                            None
                        </div>
                        <div
                            v-for="item in list.items"
                            :key="item.id"
                            class="flex items-center justify-between gap-2"
                        >
                            {{ item[list.key] }}
                            <Button
                                size="small"
                                variant="text"
                                severity="danger"
                                icon="pi pi-trash"
                                @click="
                                    deleteConfirmDialog.deleteRecord(
                                        'deleteCustomerContactItem',
                                        {
                                            action: list.deleteAction,
                                            id: item.id,
                                            title: item[list.key],
                                        },
                                    )
                                "
                            />
                        </div>
                    </div>
                </div>
            </div>
        </template>
    </Card>

    <Dialog
        v-model:visible="isContactDialogVisible"
        dismissableMask
        modal
        :header="editedContact ? 'Edit Contact' : 'Add New Contact'"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerContactForm
            :customerId="customerIdProp"
            :record="editedContact"
            @recordSaved="saved"
        />
    </Dialog>

    <Dialog
        v-model:visible="isPhoneDialogVisible"
        dismissableMask
        modal
        :header="`Add New Phone to ${selectedContact?.name}`"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerPhoneForm
            :contactId="selectedContact?.id"
            @recordSaved="saved"
        />
    </Dialog>

    <Dialog
        v-model:visible="isEmailDialogVisible"
        dismissableMask
        modal
        :header="`Add New Email to ${selectedContact?.name}`"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerEmailForm
            :contactId="selectedContact?.id"
            @recordSaved="saved"
        />
    </Dialog>

    <PrimeDeleteConfirmDialog
        group="deleteCustomerContactItem"
        ref="deleteConfirmDialog"
        @deleteRecordConfirmed="deleteRecordConfirmed"
    />
</template>

<script setup>
// The contacts come with the customer (get_customer); after any change the parent reloads it
const props = defineProps({
    customerIdProp: {
        type: Number,
        required: true,
    },
    contactsProp: {
        type: Array,
        required: true,
    },
});
const emit = defineEmits(["changed"]);

const isContactDialogVisible = ref(false);
const isPhoneDialogVisible = ref(false);
const isEmailDialogVisible = ref(false);
const editedContact = ref(null);
const selectedContact = ref(null);
const deleteConfirmDialog = ref();

const contactLists = (contact) => [
    {
        key: "phone",
        title: "Phones",
        items: contact.phones ?? [],
        deleteAction: "delete_customer_contact_phone",
    },
    {
        key: "email",
        title: "Emails",
        items: contact.emails ?? [],
        deleteAction: "delete_customer_contact_email",
    },
];

const openContactDialog = (contact) => {
    editedContact.value = contact;
    isContactDialogVisible.value = true;
};

const openItemDialog = (key, contact) => {
    selectedContact.value = contact;
    if (key === "phone") {
        isPhoneDialogVisible.value = true;
    } else {
        isEmailDialogVisible.value = true;
    }
};

const saved = () => {
    isContactDialogVisible.value = false;
    isPhoneDialogVisible.value = false;
    isEmailDialogVisible.value = false;
    emit("changed");
};

const deleteRecordConfirmed = (params) => {
    useCustomAxios(params.action, { id: params.id }).then(() => {
        emit("changed");
    });
};
</script>
