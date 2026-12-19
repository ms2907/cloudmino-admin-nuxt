export const isValidEmailLocalPart = (localPart: string) => {
    const regex = /^(?!\.)(?!.*\.\.)(?!.*--)[a-zA-Z0-9._%+-]+(?<![.-])$/;
    return regex.test(localPart);
};
