import { state } from "./state.js"
import {
    blockText, blockColor, blockSize, blockFont, blockWidth, blockWidthValue, blockAlign, buttonLink,
    imageSource, imageAlt, imageWidth, imageUpload, imageAlign, imageCaption,
    canvas, pageBackground, pageTheme, siteTitle,
} from "./elements.js"
import { getHttpUrl } from "./links.js"
import { getBlockImage } from "./image-block.js"
import { selectBlock } from "./selection.js"
import { applyPageTheme } from "./themes.js"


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
    blockFont.addEventListener("change", () => {
        const block = state.selectedBlock
        if (!block?.matches("p, h2, h3")) return

        block.style.fontFamily = blockFont.value
        onChange()
    })
    blockWidth.addEventListener("input", () => {
        const block = state.selectedBlock
        if (block?.tagName !== "P") return

        block.style.width = `${blockWidth.value}%`
        blockWidthValue.value = `${blockWidth.value} %`
        onInput()
    })
    blockWidth.addEventListener("change", () => {
        if (state.selectedBlock?.tagName === "P") onChange()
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
    imageCaption.addEventListener("input", () => {
        const image = getBlockImage(state.selectedBlock)
        if (image) {
            image.dataset.caption = imageCaption.value
            const caption = state.selectedBlock.querySelector("figcaption")
            if (caption) {
                caption.textContent = imageCaption.value
                caption.hidden = caption.textContent.trim() === ""
            }
            onInput()
        }
    })
    imageCaption.addEventListener("change", onChange)
    imageAlt.addEventListener("input", () => {
        const image = getBlockImage(state.selectedBlock)
        if (image) {
            image.alt = imageAlt.value
        }
        onInput()
    })
    imageAlt.addEventListener("change", onChange)
    imageWidth.addEventListener("input", () => {
        if (getBlockImage(state.selectedBlock) && imageWidth.value !== "" && imageWidth.checkValidity()) {
            state.selectedBlock.style.width = imageWidth.value + "px"
        }
        onInput()
    })
    imageWidth.addEventListener("change", () => {
        onChange()
    })
    imageSource.addEventListener("change", () => {
        const image = getBlockImage(state.selectedBlock)
        if (image) {
            image.src = imageSource.value
            image.alt = imageSource.selectedOptions[0].textContent
            imageAlt.value = image.alt
        }
        onChange()
    })
    imageUpload.addEventListener("change", () => {
        const targetBlock = state.selectedBlock
        const targetImage = getBlockImage(targetBlock)
        if (!targetImage){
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
        const reader = new FileReader()
        reader.addEventListener("load", () => {
            targetImage.src = reader.result
            targetImage.alt = ""
            if (state.selectedBlock === targetBlock) {
                imageAlt.value = ""
                imageSource.value = ""
            }
            onChange()
        })
        reader.readAsDataURL(file)
    })
    imageAlign.addEventListener("change", () => {
        if (getBlockImage(state.selectedBlock)) {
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
    pageTheme.addEventListener("change", () => {
        applyPageTheme(pageTheme.value)
        if (state.selectedBlock) selectBlock(state.selectedBlock)
        onChange()
    })

    pageBackground.addEventListener("input", () => {
        canvas.style.backgroundColor = pageBackground.value
    })
    pageBackground.addEventListener("change", onChange)

    siteTitle.addEventListener("input", onInput)
    siteTitle.addEventListener("change", onChange)
}
