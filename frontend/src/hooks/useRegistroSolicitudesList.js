import useEntityList from "./useEntityList"
import { obtenerRegistroSolicitudes } from "../services/registroSolicitudesService"
import { filtrarPorTexto } from "../utils/tableFilters"

function useRegistroSolicitudesList() {
    const lista = useEntityList({
        fetchItems: obtenerRegistroSolicitudes,
        filterItems: filtrarPorTexto,
        loadErrorMessage: "No se pudo cargar el registro de solicitudes",
        initialShowTable: true,
    })

    return {
        ...lista,
        registroSolicitudes: lista.items,
        registroSolicitudesFiltradas: lista.itemsFiltrados,
        cargarRegistroSolicitudes: lista.cargarItems,
    }
}

export default useRegistroSolicitudesList
