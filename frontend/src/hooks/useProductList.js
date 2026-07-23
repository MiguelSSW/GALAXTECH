import useEntityList from "./useEntityList"
import { filtrarProductos } from "../utils/productOptions"

function useProductList(obtenerProductos) {
    const lista = useEntityList({
        fetchItems: obtenerProductos,
        filterItems: filtrarProductos,
        loadErrorMessage: "No se pudo cargar la lista de productos",
    })

    return {
        ...lista,
        productos: lista.items,
        productosFiltrados: lista.itemsFiltrados,
        mostrarBandeja: lista.mostrarTabla,
        setMostrarBandeja: lista.setMostrarTabla,
        cargarProductos: lista.cargarItems,
    }
}

export default useProductList
