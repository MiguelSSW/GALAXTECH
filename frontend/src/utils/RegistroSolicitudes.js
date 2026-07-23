export const registroSolicitudesColumns = [
    {
        key: "id_registro",
        header: "ID Registro",
        render: (item) => `REG-${String(item.id_registro).padStart(4, "0")}`,
    },
    { key: "tipo_solicitud", header: "Accion" },
    {
        key: "id_user",
        header: "Usuario",
        render: (item) => item.id_user || "-",
    },
    {
        key: "id_solicitante",
        header: "Solicitante",
        render: (item) => item.solicitante_nombre || item.id_solicitante || "-",
    },
    {
        key: "id_ingeniero",
        header: "Ingeniero",
        render: (item) => item.id_ingeniero || item.ingeniero_nombre || "-",
    },
    { key: "ticket_entrega", header: "Ticket Entrega" },
    { key: "observacion", header: "Observacion" },
]
