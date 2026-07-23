export const elementosInventarioColumns = [
    {
        key: "id_producto",
        header: "ID Producto",
        render: (producto) => `PROD-${String(producto.id_producto).padStart(4, "0")}`,
    },
    { key: "serie", header: "Serie" },
    { key: "tipo_activo", header: "Tipo de Activo" },
    { key: "marca", header: "Marca" },
    { key: "modelo", header: "Modelo" },
    {
        key: "ram",
        header: "RAM",
        render: (producto) => producto.ram || producto.capacidad_ram || "-",
    },
    {
        key: "disco",
        header: "Disco",
        render: (producto) => producto.disco || producto.capacidad_disco || "-",
    },
    { key: "fecha_recepcion", header: "Fecha Recepcion" },
]
