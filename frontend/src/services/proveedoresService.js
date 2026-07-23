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

export async function obtenerProveedores() {
    const response = await fetch(`${API_URL}/proveedores`)

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al cargar proveedores"))
    }

    return await response.json()
}

export async function guardarProveedor(proveedor) {
    const response = await fetch(`${API_URL}/proveedores`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(proveedor),
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al guardar proveedor"))
    }

    return await response.json()
}

export async function actualizarProveedor(idProveedor, proveedor) {
    const response = await fetch(`${API_URL}/proveedores/${idProveedor}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(proveedor),
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al actualizar proveedor"))
    }

    return await response.json()
}

export async function eliminarProveedor(idProveedor) {
    const response = await fetch(`${API_URL}/proveedores/${idProveedor}`, {
        method: "DELETE",
    })

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, "Error al eliminar proveedor"))
    }

    return await response.json()
}
