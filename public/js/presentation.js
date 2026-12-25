const navigation = {
    ArrowLeft: document.querySelector(".presentation-navigation a[rel='prev']"),
    ArrowRight: document.querySelector(".presentation-navigation a[rel='next']"),
    Escape: document.getElementById("exit-presentation"),
}

document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

    const link = navigation[event.key]
    if (!(link instanceof HTMLAnchorElement)) return

    event.preventDefault()
    link.click()
})
