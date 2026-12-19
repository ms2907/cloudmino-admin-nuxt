export const toLocaleString = (number: number) => {
    if (isNaN(number)) return;
    return Number(number).toLocaleString(undefined, {
       maximumFractionDigits: 2,
    });
 };