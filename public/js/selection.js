import { state } from "./state.js";
import { getBlockImage, getImageRadius } from "./image-block.js"
import { findLinkedSection, getHttpUrl } from "./links.js"
import {
    editor, canvas, blockText, blockSize, blockColor, blockAlign,
    blockFont, blockFontSettings,
    blockWidth, blockWidthValue, blockLayoutSettings, blockPosition,
    columnRatio, columnRatioSettings,
    imageAlt, imageWidth, imageRadius, imageRadiusValue, imageSource,
    textSettings, imageSettings, settingsHint, blockActions,
    buttonDeleteBlock, buttonDuplicateBlock, buttonMoveUp, buttonMoveDown,
    imageAlign,
    blockAlignLabel,
    buttonLinkSettings, buttonLink, buttonDestination, buttonSections, buttonUrlSettings,
    imageCaption,
    greetingSettings, greetingLabel, greetingMessage,
} from "./elements.js"

export function setBlockKeyboardMode(element, editing) {
    if (element.matches("button, details")) return

    if (editing) {
        element.tabIndex = 0
    } else if (element.matches("h2[id], h3[id]")) {
        element.tabIndex = -1
    } else {
        element.removeAttribute("tabindex")
    }
}

export function setupBlockSelection(element) {
    setBlockKeyboardMode(element, !editor.classList.contains("preview-mode"))
    const focusTarget = element.querySelector(":scope > summary") ?? element

    function activate() {
        if (state.selectedBlock !== element) selectBlock(element)
    }

    focusTarget.addEventListener("focus", activate)
    focusTarget.addEventListener("keydown", event => {
        if (event.key !== "Enter" || event.target.isContentEditable || editor.classList.contains("preview-mode")) return

        event.preventDefault()
        activate()
        if (!imageSettings.hidden) imageAlt.focus()
        else if (!greetingSettings.hidden) greetingLabel.focus()
        else if (!textSettings.hidden) blockText.focus()
        else blockWidth.focus()
    })

    element.addEventListener("click", (event) => {
        const target = event.target instanceof Element ? event.target : event.target.parentElement
        if (target?.closest("#canvas > *, .column > *") === element) {
            activate()
        }
    })
}

function getBlockPosition(element) {
    const leftMargin = element.style.marginLeft
    const rightMargin = element.style.marginRight
    if (leftMargin === "auto" && rightMargin === "auto") {
        return "center"
    }
    if (leftMargin === "auto") {
        return "right"
    }
    return "left"
}

export function supportsBlockLayout(element) {
    return element?.matches("p, h2, h3, ul, blockquote, hr, .columns-block") ?? false
}

function showButtonDestination(button) {
    const headings = canvas.querySelectorAll("h2[id], h3[id]")
    const names = new Map()
    const options = Array.from(headings, heading => {
        const name = heading.textContent.trim() || "Заголовок без текста"
        const count = (names.get(name) ?? 0) + 1
        names.set(name, count)
        return new Option(count === 1 ? name : `${name} (${count})`, `#${heading.id}`)
    })
    buttonSections.replaceChildren(...options)
    buttonSections.hidden = options.length === 0

    const link = button.dataset.link ?? ""
    const external = getHttpUrl(link) !== null
    buttonDestination.value = external ? "external" : (findLinkedSection(link, canvas) ? link : "")
    buttonUrlSettings.hidden = !external
    buttonLink.value = external ? link : ""
}

export function selectBlock(element) {
    if (editor.classList.contains("preview-mode")) return
    if (state.selectedBlock) {
        state.selectedBlock.classList.remove("selected")
    }
    state.selectedBlock = element
    state.selectedBlock.classList.add("selected")
    if (state.selectedBlock.tagName === "UL"){
        blockText.value = Array.from(element.children, item => item.textContent).join("\n")
    }
    else {
        blockText.value = state.selectedBlock.textContent
    }
    const currentStyle = getComputedStyle(state.selectedBlock)

    blockSize.value = parseFloat(currentStyle.fontSize)
    const colorParts = currentStyle.color.match(/\d+/g)

    blockFontSettings.hidden = !element.matches("p, h2, h3")
    if (!blockFontSettings.hidden) {
        blockFont.value = element.style.fontFamily.replace(/['"]/g, "")
        if (blockFont.selectedIndex === -1) blockFont.selectedIndex = 0
    }

    blockLayoutSettings.hidden = !supportsBlockLayout(element)
    columnRatioSettings.hidden = !element.classList.contains("columns-block")
    if (!columnRatioSettings.hidden) {
        columnRatio.value = element.dataset.columnRatio ?? "equal"
    }
    if (!blockLayoutSettings.hidden) {
        blockWidth.value = element.style.width.endsWith("%") ? parseFloat(element.style.width) : 100
        blockWidthValue.value = `${blockWidth.value} %`
        blockPosition.value = getBlockPosition(element)
    }

    if (element.tagName === "BUTTON") {
        blockAlign.value = getBlockPosition(element)
        showButtonDestination(element)
    }
    else {
        blockAlign.value = currentStyle.textAlign === "start" ? "left" : currentStyle.textAlign
    }

    const redHex = Number(colorParts[0]).toString(16).padStart(2, "0")
    const greenHex = Number(colorParts[1]).toString(16).padStart(2, "0")
    const blueHex = Number(colorParts[2]).toString(16).padStart(2, "0")
    const hexColor = "#" + redHex + greenHex + blueHex
    blockColor.value = hexColor

    const image = getBlockImage(element)
    const isImage = Boolean(image)
    const isGreeting = element.tagName === "DETAILS"
    blockAlignLabel.textContent = (element.tagName === "BUTTON") ? "Положение кнопки" : "Выравнивание текста"
    buttonLinkSettings.hidden = element.tagName !== "BUTTON"
    blockText.disabled = isImage
    blockColor.disabled = isImage
    blockSize.disabled = isImage
    blockAlign.disabled = isImage

    imageAlt.disabled = !isImage
    imageWidth.disabled = !isImage
    imageSource.disabled = !isImage

    textSettings.hidden = isImage || isGreeting || element.tagName === "DIV" || element.tagName === "HR"
    imageSettings.hidden = !isImage
    greetingSettings.hidden = !isGreeting
    if (isGreeting) {
        greetingLabel.value = element.querySelector("summary").textContent
        greetingMessage.value = element.querySelector(".greeting-message").textContent
    }
    settingsHint.hidden = true
    blockActions.hidden = false

    buttonDeleteBlock.disabled = false
    buttonDuplicateBlock.disabled = false
    buttonMoveUp.disabled = false
    buttonMoveDown.disabled = false

    if (isImage) {
        imageAlt.value = image.alt
        imageCaption.value = image.dataset.caption ?? ""
        imageAlign.value = getBlockPosition(element)
        imageWidth.value = parseFloat(currentStyle.width)
        imageRadius.value = getImageRadius(image)
        imageRadiusValue.value = `${imageRadius.value} %`
        if (image.getAttribute("src") === "images/placeholder.jpg") {
            imageSource.value = ""
        }
        else {
            imageSource.value = image.getAttribute("src")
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
    blockFontSettings.hidden = true
    blockLayoutSettings.hidden = true
    imageSettings.hidden = true
    greetingSettings.hidden = true
    settingsHint.hidden = false
    blockActions.hidden = true
    buttonLinkSettings.hidden = true
}
