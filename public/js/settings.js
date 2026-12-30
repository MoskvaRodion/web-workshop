import { state } from "./state.js"
import {
    blockText, blockColor, blockSize, blockFont, blockWidth, blockWidthValue, blockPosition, blockAlign,
    buttonLink, buttonDestination, buttonUrlSettings,
    columnRatio,
    imageSource, imageAlt, imageWidth, imageRadius, imageRadiusValue, imageUpload, imageAlign, imageCaption,
    greetingLabel, greetingMessage,
    canvas, editor, pageBackground, pageTheme, siteTitle,
} from "./elements.js"
import { findLinkedSection, getHttpUrl } from "./links.js"
import { getBlockImage, setImageRadius } from "./image-block.js"
import { selectBlock, supportsBlockLayout } from "./selection.js"
import { applyPageTheme } from "./themes.js"
import { setColumnRatio } from "./columns.js"

function setBlockPosition(block, position) {
    if (!["left", "center", "right"].includes(position)) return

    block.style.marginLeft = position === "left" ? "0" : "auto"
    block.style.marginRight = position === "right" ? "0" : "auto"
}

function setupImageSources(onChange) {
    const pendingReads = new WeakMap()

    function replaceImage(file, image) {
        if (!file.type.startsWith("image/")) {
            alert("Выберите файл изображения")
            return
        }
        if (file.size > 500 * 1024) {
            alert("Выберите изображение размером до 500 КБ")
            return
        }

        const reader = new FileReader()
        pendingReads.set(image, reader)
        reader.addEventListener("loadend", () => {
            if (pendingReads.get(image) !== reader) return
            pendingReads.delete(image)
            if (!canvas.contains(image)) return

            if (typeof reader.result !== "string") {
                alert("Не удалось прочитать изображение")
                return
            }

            image.src = reader.result
            image.alt = ""
            if (getBlockImage(state.selectedBlock) === image) {
                imageAlt.value = ""
                imageSource.value = ""
            }
            onChange()
        })
        reader.readAsDataURL(file)
    }

    imageSource.addEventListener("change", () => {
        const image = getBlockImage(state.selectedBlock)
        if (!image) return

        pendingReads.delete(image)
        image.src = imageSource.value
        image.alt = imageSource.selectedOptions[0].textContent
        imageAlt.value = image.alt
        onChange()
    })

    imageUpload.addEventListener("change", () => {
        const file = imageUpload.files[0]
        const image = getBlockImage(state.selectedBlock)
        imageUpload.value = ""
        if (file && image) replaceImage(file, image)
    })

    document.addEventListener("paste", event => {
        if (event.defaultPrevented || editor.classList.contains("preview-mode")) return

        const target = event.target
        if (target instanceof Element && (target.closest("input, textarea, select") || target.isContentEditable)) return

        const image = getBlockImage(state.selectedBlock)
        if (!image || !event.clipboardData) return

        const file = Array.from(event.clipboardData.files).find(file => file.type.startsWith("image/"))
        if (!file) return

        event.preventDefault()
        replaceImage(file, image)
    })
}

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
        if (!supportsBlockLayout(block)) return

        block.style.width = `${blockWidth.value}%`
        blockWidthValue.value = `${blockWidth.value} %`
        onInput()
    })
    blockWidth.addEventListener("change", () => {
        if (supportsBlockLayout(state.selectedBlock)) onChange()
    })
    blockPosition.addEventListener("change", () => {
        const block = state.selectedBlock
        if (!supportsBlockLayout(block)) return

        setBlockPosition(block, blockPosition.value)
        onChange()
    })
    blockAlign.addEventListener("change", () => {
        if (state.selectedBlock && state.selectedBlock.tagName === "BUTTON") {
            setBlockPosition(state.selectedBlock, blockAlign.value)
        } else if (state.selectedBlock) {
            state.selectedBlock.style.textAlign = blockAlign.value
        }
        onChange()
    })
    columnRatio.addEventListener("change", () => {
        const block = state.selectedBlock
        if (!block?.classList.contains("columns-block")) return

        setColumnRatio(block, columnRatio.value)
        onChange()
    })
    buttonDestination.addEventListener("change", () => {
        const button = state.selectedBlock
        if (button?.tagName !== "BUTTON") return

        const destination = buttonDestination.value
        const external = destination === "external"
        buttonUrlSettings.hidden = !external
        if (external) {
            buttonLink.value = getHttpUrl(button.dataset.link) ?? ""
            button.dataset.link = buttonLink.value
        } else {
            button.dataset.link = findLinkedSection(destination, canvas) ? destination : ""
        }
        onChange()
    })
    buttonLink.addEventListener("change", () => {
        const button = state.selectedBlock
        if (button?.tagName !== "BUTTON" || buttonDestination.value !== "external") return

        const address = buttonLink.value.trim()
        const link = address === "" ? "" : getHttpUrl(address)
        if (link === null) {
            buttonLink.value = getHttpUrl(button.dataset.link) ?? ""
            alert("Введите адрес сайта, например https://example.com")
            return
        }
        button.dataset.link = link
        onChange()
    })
    greetingLabel.addEventListener("input", () => {
        const block = state.selectedBlock
        if (block?.tagName !== "DETAILS") return

        block.querySelector("summary").textContent = greetingLabel.value.trim() || "Открыть поздравление"
        onInput()
    })
    greetingLabel.addEventListener("change", () => {
        if (state.selectedBlock?.tagName !== "DETAILS") return

        greetingLabel.value = state.selectedBlock.querySelector("summary").textContent
        onChange()
    })
    greetingMessage.addEventListener("input", () => {
        const block = state.selectedBlock
        if (block?.tagName !== "DETAILS") return

        block.querySelector(".greeting-message").textContent = greetingMessage.value
        onInput()
    })
    greetingMessage.addEventListener("change", onChange)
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
    imageRadius.addEventListener("input", () => {
        const image = getBlockImage(state.selectedBlock)
        if (!image) return

        setImageRadius(image, imageRadius.valueAsNumber)
        imageRadiusValue.value = `${imageRadius.value} %`
    })
    imageRadius.addEventListener("change", onChange)
    setupImageSources(onChange)
    imageAlign.addEventListener("change", () => {
        if (getBlockImage(state.selectedBlock)) {
            setBlockPosition(state.selectedBlock, imageAlign.value)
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
