import { state } from "./state.js"
import { blockText, blockColor, blockSize, blockAlign, imageSource, imageAlt, imageWidth, imageUpload, imageAlign, canvas, pageBackground, buttonLink, siteTitle } from "./elements.js"
import { getHttpUrl } from "./links.js"

export function setupSettings(onChange, onInput) {
    blockText.addEventListener("input", () => {
        const block = state.selectedBlock
        if (!block) return

        if (block.tagName === "UL") {
            const items = blockText.value.split("\n")
            block.replaceChildren()
            for (const elem of items) {
                const li = document.createElement("li")
                li.textContent = elem
                block.append(li)
            }
        } else {
            block.textContent = blockText.value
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
        if (state.selectedBlock && state.selectedBlock.tagName === "BUTTON") {
            switch (blockAlign.value) {
                case "left":
                    state.selectedBlock.style.marginLeft = 0
                    state.selectedBlock.style.marginRight = "auto"
                    break;
                case "center":
                    state.selectedBlock.style.marginLeft = "auto"
                    state.selectedBlock.style.marginRight = "auto"
                    break;
                case "right":
                    state.selectedBlock.style.marginLeft = "auto"
                    state.selectedBlock.style.marginRight = 0
                    break;
            }
        } else if (state.selectedBlock) {
            state.selectedBlock.style.textAlign = blockAlign.value
        }
        onChange()
    })
    buttonLink.addEventListener("change", ()=>{
        if (state.selectedBlock && state.selectedBlock.tagName === "BUTTON") {
            const address = buttonLink.value.trim()
            const link = address === "" ? "" : getHttpUrl(address)
            if (link === null) {
                buttonLink.value = state.selectedBlock.dataset.link ?? ""
                alert("Введите адрес сайта, например https://example.com")
                return
            }
            state.selectedBlock.dataset.link = link
            onChange()
        }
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
    imageUpload.addEventListener("change", () => {
        if (!state.selectedBlock || state.selectedBlock.tagName !== "IMG") {
            return
        }
        const file = imageUpload.files[0]
        if (!file) return
        imageUpload.value = ""
        if (!file.type.startsWith("image/")) {
            alert("Выберите файл изображения")
            return
        }
        if (file.size > 500 * 1024) {
            alert("Выберите изображение размером до 500 КБ")
            return
        }
        const targetBlock = state.selectedBlock
        const reader = new FileReader()
        reader.addEventListener("load", () => {
            targetBlock.src = reader.result
            targetBlock.alt = ""
            if (state.selectedBlock === targetBlock) {
                imageAlt.value = ""
                imageSource.value = ""
            }
            onChange()
        })
        reader.readAsDataURL(file)
    })
    imageAlign.addEventListener("change", () => {
        if (state.selectedBlock && state.selectedBlock.tagName === "IMG") {
            switch (imageAlign.value) {
                case "left":
                    state.selectedBlock.style.marginLeft = 0
                    state.selectedBlock.style.marginRight = "auto"
                    break;
                case "center":
                    state.selectedBlock.style.marginLeft = "auto"
                    state.selectedBlock.style.marginRight = "auto"
                    break;
                case "right":
                    state.selectedBlock.style.marginLeft = "auto"
                    state.selectedBlock.style.marginRight = 0
                    break;
            }
            onChange();
        }
    })
    pageBackground.addEventListener("input", () => {
        canvas.style.backgroundColor = pageBackground.value
    })
    pageBackground.addEventListener("change", onChange)

    siteTitle.addEventListener("input", onInput)
    siteTitle.addEventListener("change", onChange)
}
