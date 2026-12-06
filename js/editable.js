import { editor, blockText } from "./elements.js"
import {state} from "./state.js"

export function makeEditable(element, onChange) {
    element.addEventListener("dblclick", () => {
        if (editor.classList.contains("preview-mode")) {
            return
        }
        element.contentEditable = "true"
        element.draggable = false
        element.focus()
    })
    element.addEventListener("blur", () => {
        const plainText = element.innerText
        element.textContent = plainText
        if (state.selectedBlock === element){
            blockText.value = plainText
        }
        element.contentEditable = "false"
        element.draggable = true
        onChange()
    })
    element.addEventListener("input", ()=>{
        if (state.selectedBlock === element){
            blockText.value = element.textContent
        }
    })
    element.addEventListener("keydown", (event)=>{
        if(event.key === "Escape" && element.isContentEditable){
            element.blur()
        }
        if (event.key === "Enter" && element.tagName === "H2" && element.isContentEditable){
            event.preventDefault()
            element.blur()
        }
    })
}