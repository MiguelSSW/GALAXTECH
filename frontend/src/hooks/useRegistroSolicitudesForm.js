import { useMemo, useState } from "react"
import { crearOpcion, crearOpcionesUnicas } from "../utils/productOptions"

const getToday = () => new Date().toISOString().slice(0, 10)

function useRegistroSolicitudesForm(registroSolicitudes = []) {
    const [fechaRegistro, setFechaRegistro] = useState("")
    const [tipoSolicitud, setTipoSolicitud] = useState("")
    const [ordenDeCompra, setOrdenDeCompra] = useState("")
    const [descripcionSolicitud, setDescripcionSolicitud] = useState("")
    const [serie, setSerie] = useState("")
    const [idSolicitante, setIdSolicitante] = useState("")
    const [idUser, setIdUser] = useState("")
    const [idIngeniero, setIdIngeniero] = useState("")
    const [idInventario, setIdInventario] = useState("")
    const [ticketEntrega, setTicketEntrega] = useState("")
    const [ticketBodega, setTicketBodega] = useState("")
    const [estadoSolicitud, setEstadoSolicitud] = useState("")
    const [observacion, setObservacion] = useState("")
    const [registroEditando, setRegistroEditando] = useState(null)

    const opciones = {
        tipoSolicitud: useMemo(
            () => crearOpcionesUnicas(registroSolicitudes, "tipo_solicitud"),
            [registroSolicitudes],
        ),
        ordenDeCompra: useMemo(
            () => crearOpcionesUnicas(registroSolicitudes, "orden_de_compra"),
            [registroSolicitudes],
        ),
        descripcionSolicitud: useMemo(
            () => crearOpcionesUnicas(registroSolicitudes, "descripcion_solicitud"),
            [registroSolicitudes],
        ),
        ticketEntrega: useMemo(
            () => crearOpcionesUnicas(registroSolicitudes, "ticket_entrega"),
            [registroSolicitudes],
        ),
        ticketBodega: useMemo(
            () => crearOpcionesUnicas(registroSolicitudes, "ticket_bodega"),
            [registroSolicitudes],
        ),
        estadoSolicitud: useMemo(
            () => crearOpcionesUnicas(registroSolicitudes, "estado_solicitud"),
            [registroSolicitudes],
        ),
        observacion: useMemo(
            () => crearOpcionesUnicas(registroSolicitudes, "observacion"),
            [registroSolicitudes],
        ),
    }

    const seleccionados = {
        tipoSolicitud: tipoSolicitud ? crearOpcion(tipoSolicitud) : null,
        ordenDeCompra: ordenDeCompra ? crearOpcion(ordenDeCompra) : null,
        descripcionSolicitud: descripcionSolicitud ? crearOpcion(descripcionSolicitud) : null,
        ticketEntrega: ticketEntrega ? crearOpcion(ticketEntrega) : null,
        ticketBodega: ticketBodega ? crearOpcion(ticketBodega) : null,
        estadoSolicitud: estadoSolicitud ? crearOpcion(estadoSolicitud) : null,
        observacion: observacion ? crearOpcion(observacion) : null,
    }

    const limpiarFormulario = () => {
        setFechaRegistro("")
        setTipoSolicitud("")
        setOrdenDeCompra("")
        setDescripcionSolicitud("")
        setSerie("")
        setIdSolicitante("")
        setIdUser("")
        setIdIngeniero("")
        setIdInventario("")
        setTicketEntrega("")
        setTicketBodega("")
        setEstadoSolicitud("")
        setObservacion("")
        setRegistroEditando(null)
    }

    const cargarRegistroParaEditar = (registro) => {
        setRegistroEditando(registro)
        setFechaRegistro(registro.fecha_registro || "")
        setTipoSolicitud(registro.tipo_solicitud || "")
        setOrdenDeCompra(String(registro.orden_de_compra || ""))
        setDescripcionSolicitud(registro.descripcion_solicitud || "")
        setSerie(registro.serie || "")
        setIdSolicitante(String(registro.id_solicitante || ""))
        setIdUser(String(registro.id_user || ""))
        setIdIngeniero(String(registro.id_ingeniero || ""))
        setIdInventario(String(registro.id_inventario || ""))
        setTicketEntrega(registro.ticket_entrega || "")
        setTicketBodega(registro.ticket_bodega || "")
        setEstadoSolicitud(registro.estado_solicitud || "")
        setObservacion(registro.observacion || "")
    }

    const crearRegistroPayload = () => ({
        fecha_registro: fechaRegistro || getToday(),
        tipo_solicitud: tipoSolicitud.trim(),
        orden_de_compra: Number(ordenDeCompra) || 0,
        descripcion_solicitud: descripcionSolicitud.trim() || tipoSolicitud.trim(),
        serie: serie.trim(),
        id_solicitante: idSolicitante.trim(),
        id_user: idUser.trim(),
        id_ingeniero: idIngeniero.trim(),
        id_inventario: idInventario.trim() || "0",
        ticket_entrega: ticketEntrega.trim(),
        ticket_bodega: ticketBodega.trim() || "",
        estado_solicitud: estadoSolicitud.trim() || "pendiente",
        observacion: observacion.trim(),
    })

    return {
        valores: {
            fechaRegistro,
            tipoSolicitud,
            ordenDeCompra,
            descripcionSolicitud,
            serie,
            idSolicitante,
            idUser,
            idIngeniero,
            idInventario,
            ticketEntrega,
            ticketBodega,
            estadoSolicitud,
            observacion,
        },
        acciones: {
            setFechaRegistro,
            setTipoSolicitud,
            setOrdenDeCompra,
            setDescripcionSolicitud,
            setSerie,
            setIdSolicitante,
            setIdUser,
            setIdIngeniero,
            setIdInventario,
            setTicketEntrega,
            setTicketBodega,
            setEstadoSolicitud,
            setObservacion,
            limpiarFormulario,
            cargarRegistroParaEditar,
            cargarParaEditar: cargarRegistroParaEditar,
            crearRegistroPayload,
        },
        opciones,
        seleccionados,
        registroEditando,
        setRegistroEditando,
    }
}

export default useRegistroSolicitudesForm
