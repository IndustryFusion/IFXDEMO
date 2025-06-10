export const trimFileName = (name: string, maxLength: number) => {
    if (!name) {
        return "";
    }
    if (name.length <= maxLength) return name;

    const startLength = Math.ceil((maxLength - 3) / 2);
    const endLength = Math.floor((maxLength - 3) / 2);

    const start = name.slice(0, startLength);
    const end = name.slice(-endLength);

    return `${start}...${end}`;
};

export const copyToClipboard = async (text: string, toast: any) => {
    try {
        await navigator.clipboard.writeText(text);
        toast?.current?.show({
            severity: "success",
            summary: "Copied",
            detail: "IFRIC ID copied to clipboard",
        });
    } catch (error) {
        toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: "Failed to copy text",
        });
    }
};