export function setupPreview(editor, buttonHide) {
    buttonHide.addEventListener("click", () => {
        const isPreview = editor.classList.toggle("preview-mode")
        buttonHide.textContent = isPreview ? "Редактор" : "Предпросмотр"
    })
}