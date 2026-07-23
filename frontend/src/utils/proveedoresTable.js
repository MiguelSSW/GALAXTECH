export const proveedoresColumns = [
    {
        key: "id_proveedor",
        header: "ID Proveedor",
        render: (item) => `PROV-${String(item.id_proveedor).padStart(4, "0")}`,
    },
    { key: "nombre", header: "Nombre" },
    { key: "direccion", header: "Direccion" },
    { key: "contacto", header: "Contacto" },
]
