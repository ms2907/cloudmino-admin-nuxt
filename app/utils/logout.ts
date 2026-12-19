import { useCustomAxios } from "@/utils/useCustomAxios";

export const logout = () => {
    // clear auth cookie
    const authCookie = useCookie("MINO_AUTH");
    authCookie.value = null;

    useCustomAxios("logout").then(() => {
        navigateTo("/auth/login");
    });
};
