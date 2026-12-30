const navigation = {
    ArrowLeft: document.querySelector(".work-navigation a[rel='prev']"),
    ArrowRight: document.querySelector(".work-navigation a[rel='next']"),
}

document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

    const link = navigation[event.key]
    if (!(link instanceof HTMLAnchorElement)) return

    event.preventDefault()
    link.click()
})
