<template>
    <form @submit.prevent="submit">
        <div class="mb-4">
            <label class="mb-2 block">Permission Group</label>
            <PrimeSelect
                optionValueProp="id"
                optionLabelProp="name"
                :optionsProp="requiredData?.data?.systemActionGroups ?? []"
                :isLoadingProp="requiredData?.isLoading"
                v-model:optionValue="newRecord.groupId"
            />
        </div>
        <div>
            <Button
                type="submit"
                label="Add"
                icon="pi pi-check"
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
    groupId: null,
});
const request = ref();

const getRequiredData = () => {
    requiredData.value = useCustomAxios("get_system_action_groups_list", {});
};

const submit = () => {
    if (!newRecord.value.groupId) {
        toast.add({
            severity: "error",
            summary: "Error",
            detail: "Please select a permission group",
            life: 5000,
        });
        return;
    }
    request.value = useCustomAxios("add_system_action_group_actions_to_user", {
        userId: props.userId,
        groupId: newRecord.value.groupId,
    });
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            newRecord.value.groupId = null;
            emit("recordSaved");
        }
    },
);
</script>
