export function updateLikeButton(button, liked, count) {
    button.dataset.liked = String(liked)
    button.querySelector("[data-like-label]").textContent = liked ? "Снять лайк" : "Нравится"
    button.querySelector("[data-like-count]").textContent = count
}

document.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-like-url]")
    if (!button || button.disabled) return

    const removing = button.dataset.liked === "true"
    const errorMessage = button.closest(".work-like").querySelector("[data-like-error]")
    errorMessage.hidden = true
    button.disabled = true
    button.setAttribute("aria-busy", "true")

    try {
        const token = document.querySelector('meta[name="csrf-token"]').content
        const response = await fetch(button.dataset.likeUrl, {
            method: removing ? "DELETE" : "POST",
            headers: { "Accept": "application/json", "X-CSRF-TOKEN": token },
        })
        if (!response.ok) throw new Error("Ошибка HTTP " + response.status)

        const result = await response.json()
        updateLikeButton(button, result.liked, result.likes_count)
    } catch (error) {
        console.error(error)
        errorMessage.textContent = removing
            ? "Не удалось снять лайк. Попробуй ещё раз."
            : "Не удалось поставить лайк. Попробуй ещё раз."
        errorMessage.hidden = false
    } finally {
        button.disabled = false
        button.removeAttribute("aria-busy")
    }
})
