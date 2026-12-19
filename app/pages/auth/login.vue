<template>
    <Card class="sm:w-96 sm:p-4 mx-auto">
        <template #content>
            <!-- <div class="text-center mb-8">
                <div class="inline-flex items-baseline gap-1 my-8 text-4xl">
                    <span class="text-[var(--dc5)] font-extrabold"> MS </span>
                </div>

                <div
                    class="text-surface-900 dark:text-surface-0 text-xl font-medium mb-4"
                >
                    Login
                </div>
            </div> -->

            <form @submit.prevent="login">
                <div>
                    <label
                        for="email1"
                        class="text-surface-900 dark:text-surface-0 font-medium mb-2 block"
                        >Email</label
                    >
                    <InputText
                        id="email1"
                        type="text"
                        placeholder="Email address"
                        class="w-full mb-4"
                        v-model="user.email"
                    />

                    <label
                        for="password1"
                        class="text-surface-900 dark:text-surface-0 font-medium mb-2 block"
                    >
                        {{ t("Password", "كلمة المرور") }}
                    </label>
                    <Password
                        toggleMask
                        :feedback="false"
                        fluid
                        id="password1"
                        type="password"
                        :placeholder="t('Password', 'كلمة المرور')"
                        class="w-full mb-4"
                        v-model="user.password"
                    />

                    <!-- <div class="text-end mb-12">
                    <a
                        class="font-medium no-underline ml-2 text-primary text-right cursor-pointer"
                    >
                        Forgot password?
                    </a>
                </div> -->

                    <Button
                        :loading="request?.isLoading"
                        type="submit"
                        :label="t('Login', 'تسجيل الدخول')"
                        icon="pi pi-user !text-xl !leading-none"
                        class="w-full"
                    />
                </div>
            </form>
        </template>
    </Card>
</template>

<script setup>
import { t } from "@/utils/t";
import { useCustomAxios } from "@/utils/useCustomAxios";
import { isValidEmail } from "@/utils/isValidEmail";
import { useToast } from "primevue/usetoast";

definePageMeta({
    layout: "auth",
});
const toast = useToast();
const user = ref({
    email: "",
    password: "",
});
const request = ref();

const login = () => {
    if (!user.value.email || !user.value.password) {
        return toast.add({
            severity: "error",
            summary: t(
                "Please enter your email and password",
                "يرجى إدخال البريد الإلكتروني وكلمة المرور",
            ),
            life: 3000,
        });
    }
    if (!isValidEmail(user.value.email)) {
        return toast.add({
            severity: "error",
            summary: t(
                "Please enter a valid email address",
                "يرجى إدخال عنوان بريد إلكتروني صالح",
            ),
            life: 3000,
        });
    }
    request.value = useCustomAxios("login", user.value, null, false);
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            return navigateTo("/");
        }
    },
);
</script>
