import { useCallback, useEffect, useMemo, useState } from "react"
import { filtrarPorTexto } from "../utils/tableFilters"

function useEntityList({
    fetchItems,
    filterItems = filtrarPorTexto,
    loadErrorMessage = "No se pudo cargar la informacion",
    initialShowTable = false,
}) {
    const [items, setItems] = useState([])
    const [error, setError] = useState("")
    const [exito, setExito] = useState("")
    const [busqueda, setBusqueda] = useState("")
    const [mostrarTabla, setMostrarTabla] = useState(initialShowTable)

    const limpiarMensajes = () => {
        setError("")
        setExito("")
    }

    const cargarItems = useCallback(async () => {
        try {
            const data = await fetchItems()
            setItems(data)
        } catch {
            setError(loadErrorMessage)
        }
    }, [fetchItems, loadErrorMessage])

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        cargarItems()
    }, [cargarItems])

    const itemsFiltrados = useMemo(
        () => filterItems(items, busqueda),
        [busqueda, filterItems, items],
    )

    return {
        items,
        itemsFiltrados,
        busqueda,
        setBusqueda,
        error,
        setError,
        exito,
        setExito,
        mensajes: { error, exito },
        limpiarMensajes,
        mostrarTabla,
        setMostrarTabla,
        cargarItems,
    }
}

export default useEntityList
