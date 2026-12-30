const DATABASE = "web-workshop"
const STORE = "drafts"
let connection

function openDraftDatabase() {
    if (!connection) {
        connection = new Promise((resolve, reject) => {
            const request = indexedDB.open(DATABASE, 1)
            request.addEventListener("upgradeneeded", () => request.result.createObjectStore(STORE))
            request.addEventListener("error", () => reject(request.error))
            request.addEventListener("success", () => {
                const database = request.result
                database.addEventListener("versionchange", () => {
                    database.close()
                    connection = undefined
                })
                database.addEventListener("close", () => {
                    connection = undefined
                })
                resolve(database)
            })
        }).catch(error => {
            connection = undefined
            throw error
        })
    }

    return connection
}

async function draftTransaction(mode, operation) {
    const database = await openDraftDatabase()
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE, mode)
        const request = operation(transaction.objectStore(STORE))
        transaction.addEventListener("complete", () => resolve(request.result))
        transaction.addEventListener("abort", () => reject(transaction.error ?? new Error("Сохранение прервано")))
    })
}

export function readDraft(key) {
    return draftTransaction("readonly", store => store.get(key))
}

export function writeDraft(key, project) {
    return draftTransaction("readwrite", store => store.put(project, key))
}
