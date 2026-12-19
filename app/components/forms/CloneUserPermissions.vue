<template>
    <form @submit.prevent="submit">
        <div class="mb-4">
            <label class="mb-2 block">Copy permissions from</label>
            <PrimeSelect
                optionValueProp="id"
                optionLabelProp="displayName"
                :optionsProp="requiredData?.data?.users ?? []"
                :isLoadingProp="requiredData?.isLoading"
                v-model:optionValue="newRecord.sourceUserId"
            />
        </div>
        <div class="mb-2 flex items-center gap-2">
            <Checkbox
                binary
                inputId="clone-permissions-replace"
                v-model="newRecord.replace"
            />
            <label for="clone-permissions-replace">
                Replace current permissions
            </label>
        </div>
        <div class="mb-4 text-sm text-slate-500">
            {{
                newRecord.replace
                    ? "The user will have exactly the selected user's permissions; permissions the selected user does not have will be removed."
                    : "The selected user's permissions will be added to this user's current permissions."
            }}
        </div>
        <div>
            <Button
                type="submit"
                label="Clone"
                icon="pi pi-copy"
                :loading="request?.isLoading"
            />
        </div>
    </form>
</template>

<script setup>
import { useToast } from "primevue/usetoast";

onBeforeMount(() => {
    getRequiredData();
});

const props = defineProps({
    userId: {
        type: [Number, String],
        required: true,
    },
});

const toast = useToast();
const emit = defineEmits(["recordSaved"]);
const requiredData = ref();
const newRecord = ref({
    sourceUserId: null,
    replace: false,
});
const request = ref();

const getRequiredData = () => {
    requiredData.value = useCustomAxios("get_clone_user_permissions_data", {
        userId: props.userId,
    });
};

const submit = () => {
    if (!newRecord.value.sourceUserId) {
        toast.add({
            severity: "error",
            summary: "Error",
            detail: "Please select a user",
            life: 5000,
        });
        return;
    }
    request.value = useCustomAxios("clone_user_permissions", {
        userId: props.userId,
        sourceUserId: newRecord.value.sourceUserId,
        replace: newRecord.value.replace,
    });
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            newRecord.value = { sourceUserId: null, replace: false };
            emit("recordSaved");
        }
    },
);
</script>
