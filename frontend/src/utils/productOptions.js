export const tiposActivoBase = ["Computadora", "Monitor", "Laptop"]

export const crearOpcion = (valor) => ({
    value: valor,
    label: valor,
})

const crearOpcionProducto = (producto) => ({
    value: producto.modelo,
    label: producto.modelo,
    producto,
})

export const crearOpcionesModeloUnicas = (productos) => {
    const modelosAgregados = new Set()

    return productos.reduce((opciones, producto) => {
        if (!producto.modelo || modelosAgregados.has(producto.modelo)) {
            return opciones
        }

        modelosAgregados.add(producto.modelo)
        opciones.push(crearOpcionProducto(producto))
        return opciones
    }, [])
}

export const crearOpcionesUnicas = (productos, campo, valoresBase = []) => {
    const valoresRegistrados = productos
        .map((producto) => producto[campo])
        .filter(Boolean)

    return Array.from(new Set([...valoresBase, ...valoresRegistrados]))
        .map(crearOpcion)
}

export const filtrarProductos = (productos, busqueda) => {
    const texto = busqueda.trim().toLowerCase()

    if (!texto) {
        return productos
    }

    return productos.filter((producto) =>
        [
            producto.id_producto,
            producto.tipo_activo,
            producto.modelo,
            producto.marca,
            producto.ram,
            producto.disco,
            producto.capacidad_ram,
            producto.capacidad_disco,
            producto.fecha_recepcion,
            producto.serie,
            producto.hostname,
        ].some((valor) => String(valor || "").toLowerCase().includes(texto)),
    )
}
