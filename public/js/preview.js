import { findLinkedSection, getHttpUrl } from "./links.js"
import { setBlockKeyboardMode } from "./selection.js"


export function setupPreview(editor, buttonHide, canvas) {
    const sidePanels = editor.querySelectorAll(".blocks-panel, .settings-panel")

    buttonHide.addEventListener("click", () => {
        const isPreview = editor.classList.toggle("preview-mode")
        buttonHide.textContent = isPreview ? "Редактор" : "Предпросмотр"
        for (const panel of sidePanels) panel.inert = isPreview
        for (const block of canvas.querySelectorAll(":scope > *, .column > *")) {
            setBlockKeyboardMode(block, !isPreview)
        }
        if (!isPreview) {
            for (const greeting of canvas.querySelectorAll(".greeting-block[open]")) greeting.open = false
        }
    })
    canvas.addEventListener("click", (event)=>{
        if(!editor.classList.contains("preview-mode")){
            if (event.target.closest(".greeting-block > summary")) event.preventDefault()
            return
        }
        const button = event.target.closest("button[data-link]")
        if (button){
            const section = findLinkedSection(button.dataset.link, canvas)
            if (section) {
                section.scrollIntoView()
                section.focus({ preventScroll: true })
                return
            }
            const link = getHttpUrl(button.dataset.link)
            if (link){
                window.open(link, "_blank", "noopener")
            }
        }
    })
}
