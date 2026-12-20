import { editor, blockText } from "./elements.js"
import { state } from "./state.js"

export function makeEditable(element, onChange) {
    element.addEventListener("dblclick", () => {
        if (editor.classList.contains("preview-mode")) {
            return
        }
        element.contentEditable = "true"
        element.draggable = false
        element.focus()
    })
    element.addEventListener("focusout", (event) => {
        if (event.target !== element || !element.isContentEditable) return

        const plainText = element.innerText
        element.textContent = plainText
        if (state.selectedBlock === element) {
            blockText.value = plainText
        }
        element.contentEditable = "false"
        element.draggable = true
        onChange()
    })
    element.addEventListener("input", () => {
        if (state.selectedBlock === element) {
            blockText.value = element.textContent
        }
    })
    element.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && element.isContentEditable) {
            element.blur()
        }
        if (event.key === "Enter" && (element.tagName === "H2" || element.tagName === "H3") && element.isContentEditable) {
            event.preventDefault()
            element.blur()
        }
    })
}

export function makeListEditable(list, onChange) {
    list.addEventListener("dblclick", (event) => {
        if (editor.classList.contains("preview-mode")) {
            return
        }
        const item = event.target.closest("li")
        if (!item || item.parentElement !== list) return
        item.contentEditable = "true"
        list.draggable = false
        item.focus()
    })
    list.addEventListener("focusout", (event) => {
        const item = event.target.closest("li")
        if (!item || item.parentElement !== list || !item.isContentEditable) return
        item.textContent = item.innerText.replace(/[\r\n]+/g, " ")
        item.contentEditable = "false"
        list.draggable = true
        if (state.selectedBlock === list) {
            blockText.value = Array.from(list.children, item => item.textContent).join("\n")
        }
        onChange()
    })
    list.addEventListener("keydown", (event) => {
        const item = event.target.closest("li")
        if (event.key === "Enter" && item && item.parentElement === list && item.isContentEditable) {
            event.preventDefault()
            item.blur()
        }
    })
}
