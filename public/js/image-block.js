export function createImageBlock(image) {
    const newFigure = document.createElement("figure")
    newFigure.classList.add("image-block")
    const newFigcaption = document.createElement("figcaption")
    newFigcaption.textContent = image.dataset.caption ?? ""
    newFigcaption.hidden = newFigcaption.textContent.trim() === ""

    newFigure.append(image)
    newFigure.append(newFigcaption)

    return newFigure
}

export function getBlockImage(block) {
    if (block?.tagName === "IMG") return block
    if (block?.matches("figure.image-block")) return block.querySelector("img")
    return null
}
