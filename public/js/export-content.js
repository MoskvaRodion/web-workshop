function readImageAsDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.addEventListener("load", () => resolve(reader.result))
        reader.addEventListener("error", () => reject(reader.error))
        reader.readAsDataURL(blob)
    })
}

export async function preparePage(source) {
    const clone = source.cloneNode(true)
    for (const indicator of clone.querySelectorAll(".drop-indicator")) indicator.remove()
    for (const element of clone.querySelectorAll("*")) {
        element.classList.remove("selected", "dragging")
        element.removeAttribute("draggable")
        element.removeAttribute("contenteditable")
        element.removeAttribute("data-placeholder")
        if (element.getAttribute("tabindex") === "0") {
            if (element.matches("h2[id], h3[id]")) element.tabIndex = -1
            else element.removeAttribute("tabindex")
        }
    }

    for (const image of clone.querySelectorAll("img")) {
        image.loading = "eager"
        if (image.src.startsWith("data:")) continue
        const response = await fetch(image.src)
        if (!response.ok) throw new Error("Не удалось загрузить изображение")
        image.src = await readImageAsDataUrl(await response.blob())
    }

    const page = document.createElement("main")
    page.className = source.classList.contains("work-preview") ? "page-content work-preview" : "page-content"
    page.dataset.pageTheme = clone.dataset.pageTheme ?? ""
    page.style.cssText = clone.style.cssText
    page.append(...clone.childNodes)
    return page
}

export async function readPageStyles() {
    const response = await fetch(new URL("../style/page-content.css", import.meta.url), { cache: "no-cache" })
    if (!response.ok) throw new Error("Не удалось загрузить стили страницы")
    return response.text()
}

export function downloadFile(blob, title, extension, defaultName) {
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.href = url
    const fileName = title.replace(/[<>:"/\\|?*]+/g, " ").trim()
    link.download = `${fileName || defaultName}.${extension}`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
