import { useMemo, useState } from "react"
import { crearOpcion, crearOpcionesUnicas } from "../utils/productOptions"

const numeroONull = (valor) => {
    const texto = String(valor ?? "").trim()
    return texto ? Number(texto) : null
}

function useInventarioTotalForm(inventarioTotal = []) {
    const [idProducto, setIdProducto] = useState("")
    const [serie, setSerie] = useState("")
    const [fechaRecepcion, setFechaRecepcion] = useState("")
    const [ordenCompra, setOrdenCompra] = useState("")
    const [idProveedor, setIdProveedor] = useState("")
    const [estado, setEstado] = useState("")
    const [hostname, setHostname] = useState("")
    const [ticketAsignacion, setTicketAsignacion] = useState("")
    const [ticketBodega, setTicketBodega] = useState("")
    const [entregadoAUsuario, setEntregadoAUsuario] = useState("")
    const [fechaAsignacion, setFechaAsignacion] = useState("")
    const [idUser, setIdUser] = useState("")
    const [idIngeniero, setIdIngeniero] = useState("")
    const [estadoSolicitud, setEstadoSolicitud] = useState("")
    const [observacion, setObservacion] = useState("")
    const [inventarioEditando, setInventarioEditando] = useState(null)

    const opciones = {
        serie: useMemo(
            () => crearOpcionesUnicas(inventarioTotal, "serie"),
            [inventarioTotal],
        ),
        ordenCompra: useMemo(
            () => crearOpcionesUnicas(inventarioTotal, "orden_compra"),
            [inventarioTotal],
        ),
        estado: useMemo(
            () => crearOpcionesUnicas(inventarioTotal, "estado"),
            [inventarioTotal],
        ),
        hostname: useMemo(
            () => crearOpcionesUnicas(inventarioTotal, "hostname"),
            [inventarioTotal],
        ),
        ticketAsignacion: useMemo(
            () => crearOpcionesUnicas(inventarioTotal, "ticket_asignacion"),
            [inventarioTotal],
        ),
        ticketBodega: useMemo(
            () => crearOpcionesUnicas(inventarioTotal, "ticket_bodega"),
            [inventarioTotal],
        ),
        entregadoAUsuario: useMemo(
            () => crearOpcionesUnicas(inventarioTotal, "entregado_a_usuario"),
            [inventarioTotal],
        ),
        estadoSolicitud: useMemo(
            () => crearOpcionesUnicas(inventarioTotal, "estado_solicitud"),
            [inventarioTotal],
        ),
        observacion: useMemo(
            () => crearOpcionesUnicas(inventarioTotal, "observacion"),
            [inventarioTotal],
        ),
    }

    const seleccionados = {
        serie: serie ? crearOpcion(serie) : null,
        ordenCompra: ordenCompra ? crearOpcion(ordenCompra) : null,
        estado: estado ? crearOpcion(estado) : null,
        hostname: hostname ? crearOpcion(hostname) : null,
        ticketAsignacion: ticketAsignacion ? crearOpcion(ticketAsignacion) : null,
        ticketBodega: ticketBodega ? crearOpcion(ticketBodega) : null,
        entregadoAUsuario: entregadoAUsuario ? crearOpcion(entregadoAUsuario) : null,
        estadoSolicitud: estadoSolicitud ? crearOpcion(estadoSolicitud) : null,
        observacion: observacion ? crearOpcion(observacion) : null,
    }

    const limpiarFormulario = () => {
        setIdProducto("")
        setSerie("")
        setFechaRecepcion("")
        setOrdenCompra("")
        setIdProveedor("")
        setEstado("")
        setHostname("")
        setTicketAsignacion("")
        setTicketBodega("")
        setEntregadoAUsuario("")
        setFechaAsignacion("")
        setIdUser("")
        setIdIngeniero("")
        setEstadoSolicitud("")
        setObservacion("")
        setInventarioEditando(null)
    }

    const cargarProductoRelacionado = (producto = {}) => {
        setIdProducto(String(producto.id_producto || ""))
        setSerie(producto.serie || "")
        setFechaRecepcion(producto.fecha_recepcion || "")
        setHostname(producto.hostname || "")
    }

    const cargarInventarioParaEditar = (inventario) => {
        setInventarioEditando(inventario)
        setIdProducto(String(inventario.id_producto || ""))
        setSerie(inventario.serie || "")
        setFechaRecepcion(inventario.fecha_recepcion || "")
        setOrdenCompra(String(inventario.orden_compra || ""))
        setIdProveedor(String(inventario.id_proveedor || ""))
        setEstado(inventario.estado || "")
        setHostname(inventario.hostname || "")
        setTicketAsignacion(inventario.ticket_asignacion || "")
        setTicketBodega(inventario.ticket_bodega || "")
        setEntregadoAUsuario(inventario.entregado_a_usuario || "")
        setFechaAsignacion(inventario.fecha_asignacion || "")
        setIdUser(inventario.id_user || "")
        setIdIngeniero(inventario.id_ingeniero || "")
        setEstadoSolicitud(inventario.estado_solicitud || "")
        setObservacion(inventario.observacion || "")
    }

    const cargarPorProducto = (producto = {}) => {
        const inventarioRelacionado = inventarioTotal.find(
            (inventario) => String(inventario.id_producto) === String(producto.id_producto),
        )

        if (inventarioRelacionado) {
            cargarInventarioParaEditar(inventarioRelacionado)
            return
        }

        setInventarioEditando(null)
        cargarProductoRelacionado(producto)
    }

    const cargarPorSerie = (serieSeleccionada) => {
        const inventarioRelacionado = inventarioTotal.find(
            (inventario) => String(inventario.serie) === String(serieSeleccionada),
        )

        if (inventarioRelacionado) {
            cargarInventarioParaEditar(inventarioRelacionado)
            return
        }

        setSerie(serieSeleccionada || "")
    }

    const crearInventarioPayload = () => ({
        id_producto: numeroONull(idProducto),
        serie: serie.trim(),
        fecha_recepcion: fechaRecepcion,
        orden_compra: numeroONull(ordenCompra),
        id_proveedor: numeroONull(idProveedor),
        estado: estado.trim(),
        hostname: hostname.trim() || null,
        ticket_asignacion: ticketAsignacion.trim() || null,
        ticket_bodega: ticketBodega.trim() || null,
        entregado_a_usuario: entregadoAUsuario.trim() || null,
        fecha_asignacion: fechaAsignacion || null,
        id_user: idUser.trim() || null,
        id_ingeniero: idIngeniero.trim() || null,
        estado_solicitud: estadoSolicitud.trim() || null,
        observacion: observacion.trim() || null,
    })

    return {
        valores: {
            idProducto,
            serie,
            fechaRecepcion,
            ordenCompra,
            idProveedor,
            estado,
            hostname,
            ticketAsignacion,
            ticketBodega,
            entregadoAUsuario,
            fechaAsignacion,
            idUser,
            idIngeniero,
            estadoSolicitud,
            observacion,
        },
        acciones: {
            setIdProducto,
            setSerie,
            setFechaRecepcion,
            setOrdenCompra,
            setIdProveedor,
            setEstado,
            setHostname,
            setTicketAsignacion,
            setTicketBodega,
            setEntregadoAUsuario,
            setFechaAsignacion,
            setIdUser,
            setIdIngeniero,
            setEstadoSolicitud,
            setObservacion,
            limpiarFormulario,
            cargarPorProducto,
            cargarPorSerie,
            cargarInventarioParaEditar,
            cargarParaEditar: cargarInventarioParaEditar,
            crearInventarioPayload,
        },
        opciones,
        seleccionados,
        inventarioEditando,
        setInventarioEditando,
    }
}

export default useInventarioTotalForm
