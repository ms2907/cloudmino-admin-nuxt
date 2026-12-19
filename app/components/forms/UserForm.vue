<template>
    <form @submit.prevent="submit">
        <div class="mb-4">
            <label class="mb-2 block required">Name</label>
            <InputText fluid v-model="newRecord.name" />
        </div>
        <div class="mb-4">
            <label class="mb-2 block required">Email</label>
            <InputText fluid type="email" v-model="newRecord.email" />
        </div>
        <div class="mb-4">
            <label class="mb-2 block" :class="{ required: !record }">
                Password
            </label>
            <Password
                toggleMask
                :feedback="false"
                fluid
                autocomplete="new-password"
                :placeholder="record ? 'Leave empty to keep the current password' : ''"
                v-model="newRecord.password"
            />
            <small v-if="record" class="block mt-1 text-slate-500">
                Changing the password signs the user out of every session.
            </small>
        </div>
        <div class="mb-4 flex items-center gap-2">
            <ToggleSwitch inputId="user-is-active" v-model="newRecord.isActive" />
            <label for="user-is-active">Active</label>
        </div>
        <div class="mb-4 flex items-center gap-2">
            <ToggleSwitch inputId="user-is-admin" v-model="newRecord.isAdmin" />
            <label for="user-is-admin">System admin (has all permissions)</label>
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
import { useToast } from "primevue/usetoast";

onBeforeMount(() => {
    if (props.record) {
        newRecord.value.name = props.record.name;
        newRecord.value.email = props.record.email;
        newRecord.value.isActive = !!props.record.isActive;
        newRecord.value.isAdmin = !!props.record.isAdmin;
    }
});

const props = defineProps({
    record: {
        type: Object,
    },
});

const toast = useToast();
const emit = defineEmits(["recordSaved"]);
const emptyRecord = () => ({
    name: null,
    email: null,
    password: null,
    isActive: true,
    isAdmin: false,
});
const newRecord = ref(emptyRecord());
const request = ref();

const showError = (summary) =>
    toast.add({ severity: "error", summary, life: 3000 });

const submit = () => {
    if (!newRecord.value.name || !newRecord.value.email) {
        return showError("Name and email are required");
    }
    if (!props.record && !newRecord.value.password) {
        return showError("Password is required");
    }
    if (
        newRecord.value.password &&
        !isValidPassword(newRecord.value.password)
    ) {
        return showError(
            t(
                "Password must contain uppercase and lowercase letters, numbers, and be at least 8 characters long",
                "يجب أن تحتوي كلمة المرور على حروف كبيرة وصغيرة وأرقام ، وأن يكون طولها 8 أحرف على الأقل"
            )
        );
    }

    if (props.record) {
        request.value = useCustomAxios("update_user", {
            id: props.record.id,
            ...newRecord.value,
        });
    } else {
        request.value = useCustomAxios("add_user", newRecord.value);
    }
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("recordSaved", request.value?.data?.id);
            if (!props.record) {
                newRecord.value = emptyRecord();
            } else {
                newRecord.value.password = null;
            }
        }
    }
);
</script>
