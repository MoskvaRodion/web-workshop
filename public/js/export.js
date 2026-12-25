import { buttonDownloadHtml, canvas, siteTitle } from "./elements.js";
import { getHttpUrl } from "./links.js";




function readImageAsDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.addEventListener("load", () => resolve(reader.result))
        reader.addEventListener("error", () => reject(reader.error))
        reader.readAsDataURL(blob)
    })
}
export function setupExport() {
    buttonDownloadHtml.addEventListener("click", async () => {
        try {
            const exportCanvas = canvas.cloneNode(true)
            for (const greeting of exportCanvas.querySelectorAll(".greeting-block[open]")) greeting.open = false
            for (const element of exportCanvas.querySelectorAll("*")) {
                element.classList.remove("selected")
                element.classList.remove("dragging")
                element.removeAttribute("draggable")
                element.removeAttribute("contenteditable")
                element.removeAttribute("data-placeholder")
            }
            for (const element of exportCanvas.querySelectorAll("button[data-link]")) {
                const address = getHttpUrl(element.dataset.link)
                if (address === null) {
                    continue
                }
                const link = document.createElement("a")
                link.href = address
                link.textContent = element.textContent
                link.style.cssText = element.style.cssText
                link.classList.add("page-button")
                link.target = "_blank"
                link.rel = "noopener"
                element.replaceWith(link)
            }
            const images = exportCanvas.querySelectorAll("img")
            for (const image of images) {
                if (image.src.startsWith("data:")) {
                    continue
                }
                let response = await fetch(image.src)
                if (response.ok == false) {
                    throw new Error("Не удалось загрузить изображение")
                }
                const imageBlob = await response.blob()
                image.src = await readImageAsDataUrl(imageBlob)
            }
            const styleResponse = await fetch(new URL("../style/page-content.css", import.meta.url))
            if (!styleResponse.ok) {
                throw new Error("Не удалось загрузить стили страницы")
            }
            const pageStyles = await styleResponse.text()
            const enteredTitle = siteTitle.value.trim()
            const title = enteredTitle || "Моя страница"
            const titleElement = document.createElement("title")
            titleElement.textContent = title
            const page = document.createElement("main")
            page.className = "page-content"
            page.dataset.pageTheme = exportCanvas.dataset.pageTheme ?? ""
            page.style.cssText = exportCanvas.style.cssText
            if (!page.style.backgroundColor) page.style.backgroundColor = "#ffffff"
            page.append(...exportCanvas.childNodes)
            const html = `<!doctype html>
        <html lang="ru">
        <head>
            <meta charset="utf-8">
            ${titleElement.outerHTML}
            <style>
                body {
                    margin: 0;
                    font-family: Arial, sans-serif;
                    background-color: #f2f6f8;
                }
                main {
                    max-width: 960px;
                    margin: 24px auto;
                }
${pageStyles}
            </style>
        </head>
        <body>
        ${page.outerHTML}
        </body>
        </html>`
            const blob = new Blob([html], { type: "text/html;charset=utf-8" })
            const newA = document.createElement("A")
            const fileUrl = URL.createObjectURL(blob)
            newA.href = fileUrl
            const fileName = enteredTitle.replace(/[<>:"/\\|?*]+/g, " ").trim()
            newA.download = `${fileName || "index"}.html`
            newA.click()
            setTimeout(() => URL.revokeObjectURL(fileUrl), 1000)
        }
        catch (error) {
            console.error(error)
            alert("Не удалось скачать страницу. Обновите редактор и попробуйте ещё раз.")
        }
    })
}
