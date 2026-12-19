<template>
    <div class="sm:w-[35rem] mx-auto">
        <Card class="mb-8">
            <template #title>
                <div class="mb-8">
                    {{ t("My Account") }}
                </div>
            </template>
            <template #content>
                <div class="mb-8">
                    <p class="mb-2">
                        {{ t("Name", "الاسم") }}
                    </p>
                    <p>{{ userInfo?.data?.name }}</p>
                </div>
                <div class="mb-8">
                    <p class="mb-2">
                        {{ t("Email", "البريد الإلكتروني") }}
                    </p>
                    <p>{{ userInfo?.data?.email }}</p>
                </div>
            </template>
        </Card>

        <Card>
            <template #title>
                {{ t("Change Password", "تغيير كلمة المرور") }}
            </template>
            <template #content>
                <FormsChangeUserPasswordForm />
            </template>
        </Card>
    </div>
</template>

<script setup>
import { t } from "@/utils/t";
import { useCustomAxios } from "@/utils/useCustomAxios";

onBeforeMount(() => {
    getUserInfo();
});

const userInfo = ref();
const generateReferenceCodeRequest = ref();
const isReferenceCodeCopied = ref(false);

const getUserInfo = () => {
    userInfo.value = useCustomAxios("get_user_self_profile", {}, null, false);
};

const generateReferenceCode = () => {
    generateReferenceCodeRequest.value = useCustomAxios(
        "generate_user_reference_code",
    );
};

const copyReferenceCode = () => {
    isReferenceCodeCopied.value = true;
    if (userInfo.value?.data?.reference_code) {
        navigator.clipboard.writeText(userInfo.value.data.reference_code);
    }
    setTimeout(() => {
        isReferenceCodeCopied.value = false;
    }, 2000);
};

watch(
    () => generateReferenceCodeRequest.value?.isFinished,
    () => {
        if (
            generateReferenceCodeRequest.value?.isFinished &&
            !generateReferenceCodeRequest.value?.error
        ) {
            userInfo.value.data.reference_code =
                generateReferenceCodeRequest.value?.data?.reference_code;
        }
    },
);
</script>
