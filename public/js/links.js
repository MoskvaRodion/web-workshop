
export function getHttpUrl(value) {
    try {
        const url = new URL(value)
        if (url.protocol === "http:" || url.protocol === "https:") {
            return url.href
        }
        return null
    }
    catch {
        return null
    }
}