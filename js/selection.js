import { state } from "./state.js";
import {
    editor, blockText, blockSize, blockColor, blockAlign,
    imageAlt, imageWidth, imageSource,
    textSettings, imageSettings, settingsHint, blockActions,
    buttonDeleteBlock, buttonDuplicateBlock, buttonMoveUp, buttonMoveDown,
    imageAlign,
} from "./elements.js"

export function setupBlockSelection(element) {
    element.addEventListener("click", (event) => {
        const target = event.target instanceof Element ? event.target : event.target.parentElement
        if (target?.closest("#canvas > *, .column > *") === element) {
            selectBlock(element)
        }
    })
}

export function selectBlock(element) {
    if (editor.classList.contains("preview-mode")) return
    if (state.selectedBlock) {
        state.selectedBlock.classList.remove("selected")
    }
    state.selectedBlock = element
    state.selectedBlock.classList.add("selected")
    blockText.value = state.selectedBlock.textContent
    const currentStyle = getComputedStyle(state.selectedBlock)

    blockSize.value = parseFloat(currentStyle.fontSize)
    const colorParts = currentStyle.color.match(/\d+/g)

    blockAlign.value = currentStyle.textAlign === "start" ? "left" : currentStyle.textAlign

    const redHex = Number(colorParts[0]).toString(16).padStart(2, "0")
    const greenHex = Number(colorParts[1]).toString(16).padStart(2, "0")
    const blueHex = Number(colorParts[2]).toString(16).padStart(2, "0")
    const hexColor = "#" + redHex + greenHex + blueHex
    blockColor.value = hexColor

    const isImage = state.selectedBlock.tagName === "IMG"
    blockText.disabled = isImage
    blockColor.disabled = isImage
    blockSize.disabled = isImage
    blockAlign.disabled = isImage

    imageAlt.disabled = !isImage
    imageWidth.disabled = !isImage
    imageSource.disabled = !isImage

    textSettings.hidden = isImage || element.tagName === "DIV"
    imageSettings.hidden = !isImage
    settingsHint.hidden = true
    blockActions.hidden = false

    buttonDeleteBlock.disabled = false
    buttonDuplicateBlock.disabled = false
    buttonMoveUp.disabled = false
    buttonMoveDown.disabled = false

    if (isImage) {
        imageAlt.value = state.selectedBlock.alt
        imageWidth.value = parseFloat(currentStyle.width)
        const leftMargin = state.selectedBlock.style.marginLeft
        const rightMargin = state.selectedBlock.style.marginRight
        if (leftMargin === "auto" && rightMargin === "auto"){
            imageAlign.value = "center"
        }
        else if (leftMargin === "auto"){
            imageAlign.value = "right"
        }
        else{
            imageAlign.value = "left"
        }
        if (state.selectedBlock.getAttribute("src") === "images/placeholder.jpg") {
            imageSource.value = ""
        }
        else {
            imageSource.value = state.selectedBlock.getAttribute("src")
            if (imageSource.selectedIndex === -1) {
                imageSource.value = ""
            }
        }
    }
    else {
        imageAlt.value = ""
        imageWidth.value = ""
        imageSource.value = ""
    }
}
export function clearSelection() {
    if (state.selectedBlock) {
        state.selectedBlock.classList.remove("selected")
    }
    state.selectedBlock = null
    blockText.value = ""
    blockSize.value = ""
    imageAlt.value = ""
    imageWidth.value = ""
    imageSource.value = ""
    blockText.disabled = true
    blockSize.disabled = true
    imageAlt.disabled = true
    imageWidth.disabled = true
    imageSource.disabled = true
    blockColor.disabled = true
    blockAlign.disabled = true
    buttonDeleteBlock.disabled = true
    buttonDuplicateBlock.disabled = true
    buttonMoveUp.disabled = true
    buttonMoveDown.disabled = true
    textSettings.hidden = true
    imageSettings.hidden = true
    settingsHint.hidden = false
    blockActions.hidden = true
}
