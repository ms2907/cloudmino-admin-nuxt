<template>
    <div
        class="min-h-[calc(100svh)] bg-[var(--p-primary-50)] grid place-items-center p-4"
    >
        <div class="container mx-auto">
            <slot />
        </div>
    </div>
    <Toast />
</template>
<script setup>
import Toast from "primevue/toast";
</script>
