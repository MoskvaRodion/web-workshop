import { downloadFile, preparePage, readPageStyles } from "./export-content.js"

const CARD_WIDTH = 960
const MAX_IMAGE_DIMENSION = 8192
const MAX_IMAGE_PIXELS = 16_000_000
const SVG_NS = "http://www.w3.org/2000/svg"

async function measureCard(page, css) {
    const host = document.createElement("div")
    host.style.cssText = "position: fixed; top: 0; left: -10000px; visibility: hidden;"
    host.setAttribute("aria-hidden", "true")
    const shadow = host.attachShadow({ mode: "open" })
    const card = document.createElement("div")
    card.style.cssText = `display: flow-root; width: ${CARD_WIDTH}px; font: 16px Arial, sans-serif;`
    const style = document.createElement("style")
    style.textContent = css
    card.append(style, page)
    shadow.append(card)
    document.body.append(host)

    try {
        await Promise.all(Array.from(card.querySelectorAll("img"), image => image.decode()))
        return { card, height: Math.ceil(card.getBoundingClientRect().height) }
    } finally {
        host.remove()
    }
}

async function renderPng(page, css) {
    for (const greeting of page.querySelectorAll(".greeting-block")) {
        greeting.replaceWith(greeting.querySelector(".greeting-message"))
    }

    const { card, height } = await measureCard(page, css)
    const scale = Math.min(2, MAX_IMAGE_DIMENSION / height, Math.sqrt(MAX_IMAGE_PIXELS / (CARD_WIDTH * height)))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(CARD_WIDTH * scale)
    canvas.height = Math.round(height * scale)

    const svg = document.createElementNS(SVG_NS, "svg")
    svg.setAttribute("width", canvas.width)
    svg.setAttribute("height", canvas.height)
    svg.setAttribute("viewBox", `0 0 ${CARD_WIDTH} ${height}`)
    const content = document.createElementNS(SVG_NS, "foreignObject")
    content.setAttribute("width", CARD_WIDTH)
    content.setAttribute("height", height)
    content.append(card)
    svg.append(content)

    // В изображении SVG все картинки уже встроены как data URL.
    const image = new Image()
    const source = new XMLSerializer().serializeToString(svg)
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source)
    await image.decode()
    const context = canvas.getContext("2d")
    if (!context) throw new Error("Не удалось создать изображение")
    context.drawImage(image, 0, 0)

    return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
            if (blob) resolve(blob)
            else reject(new Error("Не удалось получить PNG"))
        }, "image/png")
    })
}

export function setupPngDownload(button, source, getTitle) {
    button.addEventListener("click", async () => {
        button.disabled = true
        try {
            const title = getTitle().trim()
            const [page, css] = await Promise.all([preparePage(source), readPageStyles()])
            const png = await renderPng(page, css)
            downloadFile(png, title, "png", "открытка")
        } catch (error) {
            console.error(error)
            alert("Не удалось скачать PNG. Попробуйте открыть открытку в Chrome или Edge.")
        } finally {
            button.disabled = false
        }
    })
}
