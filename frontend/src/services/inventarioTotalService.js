const API_URL = "http://127.0.0.1:8000"

async function getErrorMessage(response, fallbackMessage) {
    try {
        const data = await response.json()
        if (typeof data.detail === "string") {
            return data.detail
        }
    } catch {
        // Si el backend no devuelve JSON, mantenemos el mensaje general.
    }

    return fallbackMessage
}

export async function obtenerInventarioTotal() {
    const response = await fetch(`${API_URL}/inventario-total`)

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al cargar inventario total"))
    }

    return await response.json()
}

export async function obtenerCatalogoInventario(nombreCatalogo) {
    const response = await fetch(`${API_URL}/catalogos/${nombreCatalogo}`)

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, `Error al cargar ${nombreCatalogo}`))
    }

    return await response.json()
}

export async function guardarInventarioTotal(inventario) {
    const response = await fetch(`${API_URL}/inventario-total`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(inventario),
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al guardar inventario"))
    }

    return await response.json()
}

export async function actualizarInventarioTotal(idInventario, inventario) {
    const response = await fetch(`${API_URL}/inventario-total/${idInventario}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(inventario),
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al actualizar inventario"))
    }

    return await response.json()
}

export async function eliminarInventarioTotal(idInventario) {
    const response = await fetch(`${API_URL}/inventario-total/${idInventario}`, {
        method: "DELETE",
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al eliminar inventario"))
    }

    return await response.json()
}
