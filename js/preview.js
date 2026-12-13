import { getHttpUrl } from "./links.js"


export function setupPreview(editor, buttonHide, canvas) {
    buttonHide.addEventListener("click", () => {
        const isPreview = editor.classList.toggle("preview-mode")
        buttonHide.textContent = isPreview ? "Редактор" : "Предпросмотр"
    })
    canvas.addEventListener("click", (event)=>{
        if(!editor.classList.contains("preview-mode")){
            return
        }
        const button = event.target.closest("button[data-link]")
        if (button){
            const link = getHttpUrl(button.dataset.link)
            if (link){
                window.open(link, "_blank", "noopener")
            }
        }
    })
}