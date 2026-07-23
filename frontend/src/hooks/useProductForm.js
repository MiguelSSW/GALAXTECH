import { useMemo, useState } from "react"
import {
    crearOpcion,
    crearOpcionesModeloUnicas,
    crearOpcionesUnicas,
    tiposActivoBase,
} from "../utils/productOptions"

function useProductForm(productos = []) {
    const [tipoActivo, setTipoActivo] = useState("")
    const [modelo, setModelo] = useState("")
    const [marca, setMarca] = useState("")
    const [capacidadRam, setCapacidadRam] = useState("")
    const [capacidadDisco, setCapacidadDisco] = useState("")
    const [fechaRecepcion, setFechaRecepcion] = useState("")
    const [serie, setSerie] = useState("")
    const [hostname, setHostname] = useState("")
    const [productoEditando, setProductoEditando] = useState(null)

    const opciones = {
        tipoActivo: useMemo(
            () => crearOpcionesUnicas(productos, "tipo_activo", tiposActivoBase),
            [productos],
        ),
        modelo: useMemo(
            () => crearOpcionesModeloUnicas(productos),
            [productos],
        ),
        marca: useMemo(
            () => crearOpcionesUnicas(productos, "marca"),
            [productos],
        ),
        ram: useMemo(
            () => crearOpcionesUnicas(productos, "capacidad_ram"),
            [productos],
        ),
        disco: useMemo(
            () => crearOpcionesUnicas(productos, "capacidad_disco"),
            [productos],
        ),
        serie: useMemo(
            () => crearOpcionesUnicas(productos, "serie"),
            [productos],
        ),
        hostname: useMemo(
            () => crearOpcionesUnicas(productos, "hostname"),
            [productos],
        ),
    }

    const seleccionados = {
        tipoActivo: tipoActivo ? crearOpcion(tipoActivo) : null,
        modelo: modelo ? crearOpcion(modelo) : null,
        marca: marca ? crearOpcion(marca) : null,
        ram: capacidadRam ? crearOpcion(capacidadRam) : null,
        disco: capacidadDisco ? crearOpcion(capacidadDisco) : null,
        serie: serie ? crearOpcion(serie) : null,
        hostname: hostname ? crearOpcion(hostname) : null,
    }

    const limpiarFormulario = () => {
        setTipoActivo("")
        setModelo("")
        setMarca("")
        setCapacidadRam("")
        setCapacidadDisco("")
        setFechaRecepcion("")
        setSerie("")
        setHostname("")
        setProductoEditando(null)
    }

    const autocompletarPorProducto = (producto) => {
        setTipoActivo(producto.tipo_activo || "")
        setModelo(producto.modelo || "")
        setMarca(producto.marca || "")
        setCapacidadRam(producto.capacidad_ram || "")
        setCapacidadDisco(producto.capacidad_disco || "")
        setSerie(producto.serie || "")
        setHostname(producto.hostname || "")
    }

    const handleModeloChange = (opcion) => {
        if (!opcion) {
            setModelo("")
            return
        }

        if (opcion.producto) {
            autocompletarPorProducto(opcion.producto)
            return
        }

        setModelo(opcion.value || "")
    }

    const cargarProductoParaEditar = (producto) => {
        setProductoEditando(producto)
        setTipoActivo(producto.tipo_activo || "")
        setModelo(producto.modelo || "")
        setMarca(producto.marca || "")
        setCapacidadRam(producto.capacidad_ram || "")
        setCapacidadDisco(producto.capacidad_disco || "")
        setFechaRecepcion(producto.fecha_recepcion || "")
        setSerie(producto.serie || "")
        setHostname(producto.hostname || "")
    }

    const crearProductoPayload = () => ({
        tipo_activo: tipoActivo.trim(),
        modelo: modelo.trim(),
        marca: marca.trim(),
        capacidad_ram: capacidadRam.trim(),
        capacidad_disco: capacidadDisco.trim(),
        fecha_recepcion: fechaRecepcion,
        serie: serie.trim() || null,
        hostname: hostname.trim() || null,
    })

    return {
        valores: {
            tipoActivo,
            modelo,
            marca,
            capacidadRam,
            capacidadDisco,
            fechaRecepcion,
            serie,
            hostname,
        },
        acciones: {
            setTipoActivo,
            setModelo,
            setMarca,
            setCapacidadRam,
            setCapacidadDisco,
            setFechaRecepcion,
            setSerie,
            setHostname,
            limpiarFormulario,
            handleModeloChange,
            cargarProductoParaEditar,
            cargarParaEditar: cargarProductoParaEditar,
            crearProductoPayload,
        },
        opciones,
        seleccionados,
        productoEditando,
        setProductoEditando,
    }
}

export default useProductForm
