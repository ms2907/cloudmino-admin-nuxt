export const dateToUnixTimestamp = (date: string) => {
    if (typeof date == "string") {
        date = date.replace(" at ", " ");
    }
    return Math.floor(new Date(date).getTime() / 1000);
};
