const API_URL = "http://127.0.0.1:8000"

async function getErrorMessage(response, fallbackMessage) {
    try {
        const data = await response.json()
        if (typeof data.detail === "string") {
            return data.detail
        }
    } catch {
        // Mantenemos el mensaje general si el backend no responde JSON.
    }

    return fallbackMessage
}

async function requestJson(path, options, fallbackMessage) {
    const response = await fetch(`${API_URL}${path}`, options)

    if (!response.ok) {
        throw new Error(await getErrorMessage(response, fallbackMessage))
    }

    return await response.json()
}

const withIngeniero = (path, idIngeniero) => {
    if (!idIngeniero) {
        return path
    }

    return `${path}?id_ingeniero=${encodeURIComponent(idIngeniero)}`
}

export function obtenerElementosAsignados(idIngeniero) {
    return requestJson(
        withIngeniero("/campo/elementos-asignados", idIngeniero),
        undefined,
        "Error al cargar elementos asignados",
    )
}

export function actualizarElementoAsignado(idRegistro, datos) {
    return requestJson(
        `/campo/elementos-asignados/${idRegistro}`,
        {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos),
        },
        "Error al actualizar el elemento asignado",
    )
}

export function obtenerElementosBodega(idIngeniero) {
    return requestJson(
        withIngeniero("/campo/envio-bodega", idIngeniero),
        undefined,
        "Error al cargar elementos para bodega",
    )
}

export function actualizarEnvioBodega(idRegistro, datos) {
    return requestJson(
        `/campo/envio-bodega/${idRegistro}`,
        {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(datos),
        },
        "Error al enviar elemento a bodega",
    )
}

export function obtenerConsultaElementos(idIngeniero) {
    return requestJson(
        withIngeniero("/campo/consulta-elementos", idIngeniero),
        undefined,
        "Error al cargar consulta de elementos",
    )
}
