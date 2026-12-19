import axios from "axios";
import { useAxios } from "@vueuse/integrations/useAxios";
import { logout } from "@/utils/logout";

export const usePdfAxios = (
    url: string,
    data = {},
    initialData: any = null,
    notifyOnSuccess = true,
    notifyOnError = true,
) => {
    const config = useRuntimeConfig();
    const { $toast } = useNuxtApp();

    const instance = axios.create({
        baseURL: config.public.baseURL,
        withCredentials: true,
    });

    instance.interceptors.response.use(
        function (response) {
            if (response.status == 201) {
                // notify("success", ["تم الإضافة"]);
            } else if (response.status == 204) {
                // notify("success", ["تم الحذف"]);
            }
            if (notifyOnSuccess && response?.data?.message) {
                $toast.add({
                    severity: "success",
                    summary: response.data.message,
                    life: 3000,
                });
            }
            return response;
        },
        async function (error) {
            // Error responses come back as a blob too, so parse them to read the message
            if (error.response?.data instanceof Blob) {
                try {
                    error.response.data = JSON.parse(await error.response.data.text());
                } catch {
                    error.response.data = null;
                }
            }

            if (!error.response) {
                // useCheckConnectionToServer();
            } else if (error.response?.status == 401) {
                if (url != "login") {
                    logout();
                }
            }

            if (error.response?.status == 403) {
                // permission denied: always show it, and keep it until dismissed
                $toast.add({
                    severity: "error",
                    summary: error.response?.data?.message,
                });
            } else if (notifyOnError && error.response?.data?.message) {
                $toast.add({
                    severity: "error",
                    summary: error.response?.data?.message,
                    life: 3000,
                });
            }
            return Promise.reject(error);
        },
    );

    return useAxios(
        url,
        { method: "post", data: data, responseType: "blob" },
        instance,
        {
            immediate: true,
            initialData: initialData,
        },
    );
};
