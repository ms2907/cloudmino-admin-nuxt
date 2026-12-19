// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
    compatibilityDate: "2025-10-30",
    devtools: { enabled: true },
    ssr: false,
    app: {
        head: {
            title: "CloudMino",
            charset: "utf-8",
            viewport: "width=device-width, initial-scale=1",
            link: [
                { rel: "icon", href: "/imgs/favicon.png" },
            ],
        },
    },
    css: [
        "~/assets/main.css",
        "quill/dist/quill.core.css",
        "quill/dist/quill.snow.css",
    ],
    modules: ["@vueuse/nuxt", "@primevue/nuxt-module"],
    runtimeConfig: {
        public: {
            baseURL: process.env.BASE_URL,
        },
    },
    vite: {
        plugins: [tailwindcss()],
        optimizeDeps: {
            include: ["quill"],
        },
    },
    primevue: {
        importTheme: { from: "@/themes/theme1.js" },
    },
});
