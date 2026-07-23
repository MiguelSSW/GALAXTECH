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

export async function obtenerRegistroSolicitudes() {
    const response = await fetch(`${API_URL}/registro-solicitudes`)

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al cargar registro de solicitudes"))
    }

    return await response.json()
}

export async function guardarRegistroSolicitud(registro) {
    const response = await fetch(`${API_URL}/registro-solicitudes`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(registro),
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al guardar registro de solicitud"))
    }

    return await response.json()
}

export async function actualizarRegistroSolicitud(idRegistro, registro) {
    const response = await fetch(`${API_URL}/registro-solicitudes/${idRegistro}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(registro),
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al actualizar registro de solicitud"))
    }

    return await response.json()
}

export async function eliminarRegistroSolicitud(idRegistro) {
    const response = await fetch(`${API_URL}/registro-solicitudes/${idRegistro}`, {
        method: "DELETE",
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al eliminar registro de solicitud"))
    }

    return await response.json()
}
