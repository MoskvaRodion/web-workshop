export function createColumnsBlock() {
    const newDiv = document.createElement("div")
    newDiv.classList.add("columns-block")
    const divRight = document.createElement("div")
    divRight.classList.add("column")
    divRight.dataset.placeholder = "Правая колонка"
    const divLeft = document.createElement("div")
    divLeft.classList.add("column")
    divLeft.dataset.placeholder = "Левая колонка"
    newDiv.append(divLeft, divRight)
    return newDiv
}