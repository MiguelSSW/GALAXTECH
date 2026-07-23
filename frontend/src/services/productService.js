const API_URL = "http://127.0.0.1:8000"

export async function obtenerProductos() {
    const response = await fetch(`${API_URL}/productos`)
    if (!response.ok) {
        throw new Error("Error al cargar productos")
    }
    return await response.json()
}

export async function guardarProducto(producto) {
    const response = await fetch(`${API_URL}/productos`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(producto),
    })

    if (!response.ok) {
        let message = "Error al guardar el producto"

        try {
            const data = await response.json()
            if (typeof data.detail === "string") {
                message = data.detail
            }
        } catch {
            // Si el backend no devuelve JSON, mantenemos el mensaje general.
        }

        throw new Error(message)
    }

    return await response.json()
}

export async function actualizarProducto(idProducto, producto) {
    const response = await fetch(`${API_URL}/productos/${idProducto}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(producto),
    })

    if (!response.ok) {
        let message = "Error al actualizar el producto"

        try {
            const data = await response.json()
            if (typeof data.detail === "string") {
                message = data.detail
            }
        } catch {
            // Si el backend no devuelve JSON, mantenemos el mensaje general.
        }

        throw new Error(message)
    }

    return await response.json()
}

export async function eliminarProducto(idProducto) {
    const response = await fetch(`${API_URL}/productos/${idProducto}`, {
        method: "DELETE",
    })

    if (!response.ok) {
        let message = "Error al eliminar el producto"

        try {
            const data = await response.json()
            if (typeof data.detail === "string") {
                message = data.detail
            }
        } catch {
            // Si el backend no devuelve JSON, mantenemos el mensaje general.
        }

        throw new Error(message)
    }

    return await response.json()
}
