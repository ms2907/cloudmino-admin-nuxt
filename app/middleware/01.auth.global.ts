export default defineNuxtRouteMiddleware((to, from) => {
    const authenticated = useCookie("MINO_AUTH");

    if (authenticated.value && ["/auth/login"].includes(to.path)) {
        return navigateTo("/");
    } else if (
        !authenticated.value &&
        ["/", "/auth/logout"].includes(to.path)
    ) {
        // navigate to login page
        return navigateTo("/auth/login");
    }
});
