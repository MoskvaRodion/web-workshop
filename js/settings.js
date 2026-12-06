import { state } from "./state.js"
import { blockText, blockColor, blockSize, blockAlign, imageSource, imageAlt, imageWidth } from "./elements.js"

export function setupSettings(onChange, onInput) {
    blockText.addEventListener("input", () => {
        if (state.selectedBlock) {
            state.selectedBlock.textContent = blockText.value
        }
        onInput()
    })
    blockText.addEventListener("change", () => {
        onChange()
    })
    blockColor.addEventListener("input", () => {
        if (state.selectedBlock) {
            state.selectedBlock.style.color = blockColor.value
        }
        onInput()
    })
    blockColor.addEventListener("change", () => {
        onChange()
    })
    blockSize.addEventListener("input", (event) => {
        if (state.selectedBlock) {
            if (blockSize.value !== "" && blockSize.checkValidity()) {
                state.selectedBlock.style.fontSize = event.target.value + 'px'
            }
        }
        onInput()
    })
    blockSize.addEventListener("change", (event) => {
        onChange()
    })
    blockAlign.addEventListener("change", () => {
        if (state.selectedBlock) {
            state.selectedBlock.style.textAlign = blockAlign.value
        }
        onChange()
    })
    imageAlt.addEventListener("input", () => {
        if (state.selectedBlock && state.selectedBlock.tagName === "IMG") {
            state.selectedBlock.alt = imageAlt.value
        }
        onInput()
    })
        imageAlt.addEventListener("change", () => {
        onChange()
    })
    imageWidth.addEventListener("input", () => {
        if (state.selectedBlock && state.selectedBlock.tagName === "IMG" && imageWidth.value !== "" && imageWidth.checkValidity()) {
            state.selectedBlock.style.width = imageWidth.value + "px"
        }
        onInput()
    })
    imageWidth.addEventListener("change", () => {
        onChange()
    })
    imageSource.addEventListener("change", () => {
        if (state.selectedBlock && state.selectedBlock.tagName === "IMG") {
            state.selectedBlock.src = imageSource.value
            state.selectedBlock.alt = imageSource.selectedOptions[0].textContent
            imageAlt.value = state.selectedBlock.alt
        }
        onChange()
    })
}