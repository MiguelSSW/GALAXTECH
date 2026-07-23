import { useEffect, useMemo, useState } from "react"
import { obtenerCatalogoInventario, obtenerInventarioTotal } from "../services/inventarioTotalService"

const crearOpcionesCatalogo = (items, idKey, labelKey, getExtraLabel) =>
    items.map((item) => {
        const id = item[idKey]
        const labelBase = item[labelKey] || id
        const extraLabel = getExtraLabel?.(item)

        return {
            value: String(id),
            label: extraLabel ? `${id} - ${labelBase} (${extraLabel})` : `${id} - ${labelBase}`,
            item,
        }
    })

const crearOpcionesCampo = (items, key) =>
    Array.from(
        items.reduce((opciones, item) => {
            const valor = item?.[key]

            if (valor) {
                opciones.set(String(valor), item)
            }

            return opciones
        }, new Map()),
    ).map(([valor, item]) => ({
            value: String(valor),
            label: String(valor),
            item,
        }))

const crearClaveSerie = (item, origen, indice) => {
    if (item.id_inventario) {
        return String(item.id_inventario)
    }

    if (item.serie) {
        return `${origen}:serie:${item.serie}`
    }

    return `${origen}:registro:${item.id_registro || item.id_producto || indice}`
}

const crearOpcionesSerie = (inventarioItems = [], campoItems = []) => {
    const opcionesPorSerie = new Map()

    const agregarOpcion = (item, origen, indice) => {
        if (!item?.serie && !item?.id_inventario) {
            return
        }

        const origenReal = item.origen_serie || origen
        const serie = item.serie || item.id_inventario
        const claveSerie = String(serie).trim().toLowerCase()
        const extraLabel = [
            item.tipo_activo,
            item.marca,
            item.modelo,
            item.estado_solicitud || item.estado,
            origenReal,
        ].filter(Boolean).join(" - ")

        if (opcionesPorSerie.has(claveSerie) && origen !== "Inventario") {
            return
        }

        opcionesPorSerie.set(claveSerie, {
            value: crearClaveSerie(item, origen, indice),
            label: extraLabel ? `${serie} (${extraLabel})` : String(serie),
            item,
            origen: origenReal,
        })
    }

    inventarioItems.forEach((item, indice) => agregarOpcion(item, "Inventario", indice))
    campoItems.forEach((item, indice) => agregarOpcion(item, "Campo", indice))

    return Array.from(opcionesPorSerie.values())
}

function useInventarioCatalogs() {
    const [productos, setProductos] = useState([])
    const [proveedores, setProveedores] = useState([])
    const [usuarios, setUsuarios] = useState([])
    const [ingenieros, setIngenieros] = useState([])
    const [inventarioTotal, setInventarioTotal] = useState([])
    const [series, setSeries] = useState([])
    const [estadosSolicitud, setEstadosSolicitud] = useState([])
    const [errorCatalogos, setErrorCatalogos] = useState("")

    useEffect(() => {
        const cargarCatalogos = async () => {
            const resultados = await Promise.allSettled([
                obtenerCatalogoInventario("productos"),
                obtenerCatalogoInventario("proveedores"),
                obtenerCatalogoInventario("usuarios"),
                obtenerCatalogoInventario("ingenieros"),
                obtenerInventarioTotal(),
                obtenerCatalogoInventario("series"),
                obtenerCatalogoInventario("estados_solicitud"),
            ])
            const [
                productosData,
                proveedoresData,
                usuariosData,
                ingenierosData,
                inventarioTotalData,
                seriesData,
                estadosSolicitudData,
            ] = resultados

            if (productosData.status === "fulfilled") setProductos(productosData.value)
            if (proveedoresData.status === "fulfilled") setProveedores(proveedoresData.value)
            if (usuariosData.status === "fulfilled") setUsuarios(usuariosData.value)
            if (ingenierosData.status === "fulfilled") setIngenieros(ingenierosData.value)
            if (inventarioTotalData.status === "fulfilled") setInventarioTotal(inventarioTotalData.value)
            if (seriesData.status === "fulfilled") setSeries(seriesData.value)
            if (estadosSolicitudData.status === "fulfilled") setEstadosSolicitud(estadosSolicitudData.value)

            const errores = resultados
                .filter((resultado) => resultado.status === "rejected")
                .map((resultado) => resultado.reason?.message)
                .filter(Boolean)

            setErrorCatalogos(errores.join(" | "))
        }

        cargarCatalogos()
    }, [])

    const opcionesCatalogos = useMemo(
        () => ({
            productos: crearOpcionesCatalogo(
                productos,
                "id_producto",
                "modelo",
                (producto) =>
                    [
                        producto.tipo_activo,
                        producto.marca,
                        producto.serie,
                    ].filter(Boolean).join(" - "),
            ),
            proveedores: crearOpcionesCatalogo(proveedores, "id_proveedor", "nombre"),
            usuarios: crearOpcionesCatalogo(
                usuarios,
                "id_user",
                "nombre",
                (usuario) => [usuario.apellido, usuario.direccion].filter(Boolean).join(" - "),
            ),
            ingenieros: crearOpcionesCatalogo(
                ingenieros,
                "id_ingeniero",
                "nombre",
                (ingeniero) => ingeniero.nivel,
            ),
            inventarioTotal: crearOpcionesSerie(series, inventarioTotal),
            series: crearOpcionesSerie(series, inventarioTotal),
            estadosSolicitud: crearOpcionesCampo(estadosSolicitud, "estado_solicitud"),
        }),
        [estadosSolicitud, ingenieros, inventarioTotal, productos, proveedores, series, usuarios],
    )

    return {
        catalogos: {
            productos,
            proveedores,
            usuarios,
            ingenieros,
            inventarioTotal,
            series,
            estadosSolicitud,
        },
        opcionesCatalogos,
        errorCatalogos,
    }
}

export default useInventarioCatalogs
