import useEntityList from "./useEntityList"
import { obtenerUsuarios } from "../services/usuariosService"

function useUsuariosList() {
    const lista = useEntityList({
        fetchItems: obtenerUsuarios,
        loadErrorMessage: "No se pudo cargar el registro de usuarios",
        initialShowTable: true,
    })

    return {
        ...lista,
        usuarios: lista.items,
        usuariosFiltrados: lista.itemsFiltrados,
        cargarUsuarios: lista.cargarItems,
    }
}

export default useUsuariosList
