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

export async function obtenerUsuarios() {
    const response = await fetch(`${API_URL}/usuarios`)

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al cargar usuarios"))
    }

    return await response.json()
}

export async function guardarUsuario(usuario) {
    const response = await fetch(`${API_URL}/usuarios`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(usuario),
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al guardar usuario"))
    }

    return await response.json()
}

export async function actualizarUsuario(idUser, usuario) {
    const response = await fetch(`${API_URL}/usuarios/${idUser}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(usuario),
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al actualizar usuario"))
    }

    return await response.json()
}

export async function eliminarUsuario(idUser) {
    const response = await fetch(`${API_URL}/usuarios/${idUser}`, {
        method: "DELETE",
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al eliminar usuario"))
    }

    return await response.json()
}
