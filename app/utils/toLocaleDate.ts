export const toLocaleDate = (date: Date) => {
    if (!date) return null;
    if (!(date instanceof Date)) {
        date = new Date(date);
    }
    if (isNaN(date.getTime())) return null; // Check for invalid date
    // Format date as YYYY-MM-DD
    // Note: getMonth() returns 0-11, so we add 1 to get the correct month
    // and pad single-digit months and days with leading zeros.
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // months are 0-based
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};
