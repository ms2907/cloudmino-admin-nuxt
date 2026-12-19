export async function requestNotificationPermission() {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
        return;
    }

    // Get registration
    const registration = await navigator.serviceWorker.ready;

    // Subscribe user to push
    const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
            "BFQQbUmdC8fHFkkF_Y-SU41QkcVtUXxTj7fNTQzjzIyUfZCiNm4VaOYkvm6WkraSlnnvrwSShG2f-qZSesLr8jE"
        ),
    });

    console.log("Push subscription:", JSON.stringify(subscription));
    // return subscription;
}
