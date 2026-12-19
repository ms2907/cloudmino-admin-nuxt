const lang = useState("lang");
export const t = (englishText: string, arabicText: string) => {
    if (lang.value === "en") return englishText;
    if (lang.value === "ar" && arabicText) return arabicText;
    return englishText;
};