export const unixTimestampToDate = (timestamp: number): string | null => {
    if (!timestamp) return null;
    const date = new Date(timestamp * 1000);
    const options = {
       year: "numeric",
       month: "long",
       day: "numeric",
       hour: "numeric",
       minute: "numeric",
    };
    return date.toLocaleDateString(undefined, options);
 };