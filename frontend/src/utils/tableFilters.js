export const filtrarPorTexto = (items, busqueda, campos) => {
    const texto = busqueda.trim().toLowerCase()

    if (!texto) {
        return items
    }

    return items.filter((item) => {
        const valores = campos ? campos.map((campo) => item[campo]) : Object.values(item)

        return valores.some((valor) =>
            String(valor || "").toLowerCase().includes(texto),
        )
    })
}
