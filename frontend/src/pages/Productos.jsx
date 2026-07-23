import { Boxes } from "lucide-react"
import DashboardLayout from "../components/DashboardLayout"
import ProductForm from "../components/ProductForm"
import ProductTable from "../components/ProductTable"
import useCrudActions from "../hooks/useCrudActions"
import useDashboardSession from "../hooks/useDashboardSession"
import useProductForm from "../hooks/useProductForm"
import useProductList from "../hooks/useProductList"
import {
    actualizarProducto,
    eliminarProducto,
    obtenerProductos,
    guardarProducto,
} from "../services/productService"
import "../css/Productos.css"

const productRequiredFields = [
    { key: "tipo_activo", label: "Tipo de Activo" },
    { key: "modelo", label: "Modelo" },
    { key: "marca", label: "Marca" },
    { key: "capacidad_ram", label: "RAM" },
    { key: "capacidad_disco", label: "Capacidad Disco" },
    { key: "fecha_recepcion", label: "Fecha de Recepcion" },
]

const validarProducto = (producto) => {
    const camposFaltantes = productRequiredFields
        .filter((field) => !producto[field.key])
        .map((field) => field.label)

    if (camposFaltantes.length === 0) {
        return true
    }

    return `Falta completar: ${camposFaltantes.join(", ")}`
}

function Productos() {
    const { usuario, handleLogout } = useDashboardSession()
    const lista = useProductList(obtenerProductos)
    const formulario = useProductForm(lista.productos)

    const {
        editarItem: cargarProductoParaEditar,
        eliminarItem: handleEliminarProducto,
        guardarItem: handleSubmit,
    } = useCrudActions({
        lista,
        formulario,
        idKey: "id_producto",
        editingItem: formulario.productoEditando,
        setShowTable: lista.setMostrarBandeja,
        createItem: guardarProducto,
        updateItem: actualizarProducto,
        deleteItem: eliminarProducto,
        getPayload: formulario.acciones.crearProductoPayload,
        validatePayload: validarProducto,
        messages: {
            confirmDelete: (producto) => `Deseas eliminar el producto ${producto.modelo}?`,
            requiredFields: "Todos los campos marcados con * son obligatorios",
            createSuccess: "Producto guardado correctamente",
            updateSuccess: "Producto actualizado correctamente",
            deleteSuccess: "Producto eliminado correctamente",
            saveError: "Error al guardar el producto",
            deleteError: "Error al eliminar el producto",
        },
    })

    return (
        <DashboardLayout
            brandSubtitle="Modulo de inventarios"
            footerText="Sistema GALAXTECH - Registro de Productos"
            title="Registrar Nuevo Producto"
            subtitle="Completa la informacion del producto para registrarlo en el sistema."
            userName={usuario.nombre || "Ing. de Campo"}
            userRole={usuario.nivel || "inventarios"}
            topbarIcon={Boxes}
            onLogout={handleLogout}
        >
            <section className="productos-formulario">
                {!lista.mostrarBandeja ? (
                    <ProductForm
                        productoEditando={formulario.productoEditando}
                        valores={{ fechaRecepcion: formulario.valores.fechaRecepcion }}
                        opciones={formulario.opciones}
                        seleccionados={formulario.seleccionados}
                        mensajes={lista.mensajes}
                        acciones={{
                            onSubmit: handleSubmit,
                            onModeloChange: formulario.acciones.handleModeloChange,
                            onLimpiar: formulario.acciones.limpiarFormulario,
                            onMostrarBandeja: () => lista.setMostrarBandeja(true),
                            setTipoActivo: formulario.acciones.setTipoActivo,
                            setModelo: formulario.acciones.setModelo,
                            setMarca: formulario.acciones.setMarca,
                            setCapacidadRam: formulario.acciones.setCapacidadRam,
                            setCapacidadDisco: formulario.acciones.setCapacidadDisco,
                            setFechaRecepcion: formulario.acciones.setFechaRecepcion,
                        }}
                    />
                ) : (
                    <ProductTable
                        productos={lista.productos}
                        productosFiltrados={lista.productosFiltrados}
                        busqueda={lista.busqueda}
                        onBusquedaChange={lista.setBusqueda}
                        onNuevoRegistro={() => {
                            formulario.acciones.limpiarFormulario()
                            lista.setMostrarBandeja(false)
                        }}
                        onEditar={cargarProductoParaEditar}
                        onEliminar={handleEliminarProducto}
                    />
                )}
            </section>
        </DashboardLayout>
    )
}

export default Productos
