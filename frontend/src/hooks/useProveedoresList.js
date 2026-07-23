import useEntityList from "./useEntityList"
import { obtenerProveedores } from "../services/proveedoresService"

function useProveedoresList() {
    const lista = useEntityList({
        fetchItems: obtenerProveedores,
        loadErrorMessage: "No se pudo cargar el registro de proveedores",
        initialShowTable: true,
    })

    return {
        ...lista,
        proveedores: lista.items,
        proveedoresFiltrados: lista.itemsFiltrados,
        cargarProveedores: lista.cargarItems,
    }
}

export default useProveedoresList
