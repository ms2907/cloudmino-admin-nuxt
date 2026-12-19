<template>
    <div class="h-screen bg-[var(--p-slate-50)] grid place-items-center">
        <div class="text-center text-[var(--p-content-color)]">
            <h2 class="text-2xl sm:text-4xl font-bold mb-8">
                <template v-if="error.statusCode === 404">
                    Page not found
                </template>
                <template v-else-if="error.statusCode === 500">
                    Internal server error
                </template>
                <template v-else> An error occurred </template>
            </h2>
            <Button
                severity="secondary"
                variant="outlined"
                @click="handleError"
            >
                Go to Home Page
            </Button>
        </div>
    </div>
</template>
<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps({
    error: Object as () => NuxtError,
});

const handleError = () => clearError({ redirect: "/" });
</script>
