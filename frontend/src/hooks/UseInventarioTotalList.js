import useEntityList from "./useEntityList"
import { filtrarPorTexto } from "../utils/tableFilters"

function useInventarioTotalList(obtenerInventarioTotal) {
    const lista = useEntityList({
        fetchItems: obtenerInventarioTotal,
        filterItems: filtrarPorTexto,
        loadErrorMessage: "No se pudo cargar el inventario total",
        initialShowTable: true,
    })

    return {
        ...lista,
        inventarioTotal: lista.items,
        inventarioFiltrado: lista.itemsFiltrados,
        cargarInventarioTotal: lista.cargarItems,
    }
}

export default useInventarioTotalList
