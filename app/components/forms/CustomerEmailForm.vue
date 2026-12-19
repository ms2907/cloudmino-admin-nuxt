<template>
    <form @submit.prevent="submit">
        <div class="mb-4">
            <label class="mb-2 block">Email</label>
            <InputText autofocus fluid v-model="email" />
        </div>
        <div>
            <Button
                type="submit"
                label="Submit"
                icon="pi pi-check"
                :loading="request?.isLoading"
            />
        </div>
    </form>
</template>

<script setup>
// Adds an email to a customer, or to one of its contacts when contactId is given
const props = defineProps({
    customerId: {
        type: Number,
    },
    contactId: {
        type: Number,
    },
});

const emit = defineEmits(["recordSaved"]);
const email = ref(null);
const request = ref();

const submit = () => {
    request.value = props.contactId
        ? useCustomAxios("add_customer_contact_email", {
              customerContactId: props.contactId,
              email: email.value,
          })
        : useCustomAxios("add_customer_email", {
              customerId: props.customerId,
              email: email.value,
          });
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("recordSaved", request.value?.data?.id);
        }
    },
);
</script>
