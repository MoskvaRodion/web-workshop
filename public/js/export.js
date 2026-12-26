import { buttonDownloadHtml, buttonDownloadPng, canvas, siteTitle } from "./elements.js"
import { downloadFile, preparePage, readPageStyles } from "./export-content.js"
import { findLinkedSection, getHttpUrl } from "./links.js"
import { setupPngDownload } from "./png-export.js"

export function setupExport() {
    buttonDownloadHtml.addEventListener("click", async () => {
        buttonDownloadHtml.disabled = true
        try {
            const enteredTitle = siteTitle.value.trim()
            const [page, pageStyles] = await Promise.all([preparePage(canvas), readPageStyles()])
            for (const greeting of page.querySelectorAll(".greeting-block[open]")) greeting.open = false
            for (const button of page.querySelectorAll("button[data-link]")) {
                const section = findLinkedSection(button.dataset.link, page)
                const address = section ? `#${section.id}` : getHttpUrl(button.dataset.link)
                if (address === null) continue

                const link = document.createElement("a")
                link.href = address
                link.textContent = button.textContent
                link.style.cssText = button.style.cssText
                link.classList.add("page-button")
                if (!section) {
                    link.target = "_blank"
                    link.rel = "noopener"
                }
                button.replaceWith(link)
            }

            const title = document.createElement("title")
            title.textContent = enteredTitle || "Моя страница"
            const html = `<!doctype html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    ${title.outerHTML}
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
            downloadFile(new Blob([html], { type: "text/html;charset=utf-8" }), enteredTitle, "html", "index")
        } catch (error) {
            console.error(error)
            alert("Не удалось скачать страницу. Обновите редактор и попробуйте ещё раз.")
        } finally {
            buttonDownloadHtml.disabled = false
        }
    })

    if (buttonDownloadPng) setupPngDownload(buttonDownloadPng, canvas, () => siteTitle.value)
}
