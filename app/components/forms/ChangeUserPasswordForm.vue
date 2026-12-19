<template>
    <form @submit.prevent="changePassword">
        <div class="mb-4">
            <label class="mb-2 block">
                {{ t("Current Password", "كلمة المرور الحالية") }}
            </label>
            <Password
                fluid
                :feedback="false"
                :toggleMask="true"
                v-model="currentPassword"
            />
        </div>
        <div class="mb-4">
            <label class="mb-2 block">
                {{ t("New Password", "كلمة المرور الجديدة") }}
            </label>
            <Password
                class="mb-2"
                fluid
                :feedback="false"
                :toggleMask="true"
                v-model="newPassword"
            />
            <Message size="small" severity="secondary" variant="simple">
                {{
                    t(
                        "Password must contain uppercase and lowercase letters, numbers, and be at least 8 characters long",
                        "يجب أن تحتوي كلمة المرور على حروف كبيرة وصغيرة وأرقام ، وأن يكون طولها 8 أحرف على الأقل"
                    )
                }}
            </Message>
        </div>
        <div>
            <Button
                type="submit"
                label="Submit"
                icon="pi pi-check"
                :loading="changePasswordRequest?.isLoading"
            />
        </div>
    </form>
</template>
<script setup>
import { t } from "@/utils/t";
import { isValidPassword } from "@/utils/isValidPassword";
import { useCustomAxios } from "@/utils/useCustomAxios";

const currentPassword = ref("");
const newPassword = ref("");
const changePasswordRequest = ref();
const toast = useToast();

const changePassword = () => {
    if (!currentPassword.value || !newPassword.value) {
        return toast.add({
            severity: "error",
            summary: t(
                "You must enter the current and new password",
                "يجب إدخال كلمة المرور الحالية والجديدة"
            ),
            life: 3000,
        });
    }
    if (!isValidPassword(newPassword.value)) {
        return toast.add({
            severity: "error",
            summary: t(
                "Password must contain uppercase and lowercase letters, numbers, and be at least 8 characters long",
                "يجب أن تحتوي كلمة المرور على حروف كبيرة وصغيرة وأرقام ، وأن يكون طولها 8 أحرف على الأقل"
            ),
            life: 3000,
        });
    }
    changePasswordRequest.value = useCustomAxios("change_self_password", {
        currentPassword: currentPassword.value,
        newPassword: newPassword.value,
    });
};

watch(
    () => changePasswordRequest.value?.isFinished,
    () => {
        if (
            changePasswordRequest.value?.isFinished &&
            !changePasswordRequest.value?.error
        ) {
            currentPassword.value = "";
            newPassword.value = "";
        }
    }
);
</script>
