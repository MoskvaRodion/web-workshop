
export function isSectionId(value) {
    return typeof value === "string" && value.length === 24 && /^section-[a-f0-9]{16}$/.test(value)
}

export function makeSectionId() {
    const bytes = crypto.getRandomValues(new Uint8Array(8))
    return "section-" + Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("")
}

export function findLinkedSection(link, page) {
    if (typeof link !== "string" || link[0] !== "#" || !isSectionId(link.slice(1))) return null

    return page.querySelector(`:is(h2,h3)${link}`)
}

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
