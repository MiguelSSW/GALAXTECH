import { ClipboardList, Eye, PackagePlus, Pencil, Trash2 } from "lucide-react"
import DashboardLayout from "../components/DashboardLayout"
import InventarioTotalForm from "../components/InventarioTotalForm"
import ProductTable from "../components/ProductTable"
import useCrudActions from "../hooks/useCrudActions"
import useDashboardSession from "../hooks/useDashboardSession"
import useInventarioCatalogs from "../hooks/useInventarioCatalogs"
import useInventarioTotalForm from "../hooks/useInventarioTotalForm"
import useInventarioTotalList from "../hooks/UseInventarioTotalList"
import {
    actualizarInventarioTotal,
    eliminarInventarioTotal,
    guardarInventarioTotal,
    obtenerInventarioTotal,
} from "../services/inventarioTotalService"
import { inventarioTotalColumns } from "../utils/inventarioTotalTable"
import "../css/Productos.css"

const inventarioRequiredFields = [
    { key: "id_producto", label: "Producto" },
    { key: "serie", label: "Serie" },
    { key: "fecha_recepcion", label: "Fecha Recepcion" },
    { key: "orden_compra", label: "Orden Compra" },
    { key: "id_proveedor", label: "Proveedor" },
    { key: "estado", label: "Estado" },
]

const validarInventario = (inventario) => {
    const camposFaltantes = inventarioRequiredFields
        .filter((field) => !inventario[field.key])
        .map((field) => field.label)

    if (camposFaltantes.length === 0) {
        return true
    }

    return `Falta completar: ${camposFaltantes.join(", ")}`
}

function InventarioTotal() {
    const { navigate, usuario, handleLogout } = useDashboardSession()
    const lista = useInventarioTotalList(obtenerInventarioTotal)
    const formulario = useInventarioTotalForm(lista.inventarioTotal)
    const { opcionesCatalogos, errorCatalogos } = useInventarioCatalogs()

    const {
        editarItem: handleEditarInventario,
        eliminarItem: handleEliminarInventario,
        guardarItem: handleSubmit,
    } = useCrudActions({
        lista,
        formulario,
        idKey: "id_inventario",
        editingItem: formulario.inventarioEditando,
        setShowTable: lista.setMostrarTabla,
        createItem: guardarInventarioTotal,
        updateItem: actualizarInventarioTotal,
        deleteItem: eliminarInventarioTotal,
        getPayload: formulario.acciones.crearInventarioPayload,
        validatePayload: validarInventario,
        messages: {
            confirmDelete: (item) => `Deseas eliminar el registro de inventario ${item.serie}?`,
            requiredFields: "Todos los campos marcados con * son obligatorios",
            createSuccess: "Registro de inventario guardado correctamente",
            updateSuccess: "Registro de inventario actualizado correctamente",
            deleteSuccess: "Registro de inventario eliminado correctamente",
            saveError: "Error al guardar el inventario",
            deleteError: "Error al eliminar el inventario",
        },
    })

    return (
        <DashboardLayout
            brandSubtitle="Modulo de inventarios"
            footerText="Sistema GALAXTECH - Inventario Total"
            title="Inventario Total"
            subtitle="Consulta y administra los activos registrados en inventario_total."
            userName={usuario.nombre || "Ing. de Inventarios"}
            userRole={usuario.nivel || "inventarios"}
            topbarIcon={ClipboardList}
            onLogout={handleLogout}
        >
            <section className="productos-formulario">
                {!lista.mostrarTabla ? (
                    <InventarioTotalForm
                        inventarioEditando={formulario.inventarioEditando}
                        valores={formulario.valores}
                        acciones={formulario.acciones}
                        opciones={formulario.opciones}
                        seleccionados={formulario.seleccionados}
                        opcionesCatalogos={opcionesCatalogos}
                        mensajes={{
                            error: lista.error || errorCatalogos,
                            exito: lista.exito,
                        }}
                        onSubmit={handleSubmit}
                        onMostrarTabla={() => lista.setMostrarTabla(true)}
                    />
                ) : (
                    <ProductTable
                        productos={lista.inventarioTotal}
                        productosFiltrados={lista.inventarioFiltrado}
                        busqueda={lista.busqueda}
                        onBusquedaChange={lista.setBusqueda}
                        onNuevoRegistro={() => {
                            formulario.acciones.limpiarFormulario()
                            lista.limpiarMensajes()
                            lista.setMostrarTabla(false)
                        }}
                        title="Tabla de Inventario Total"
                        description="Consulta los registros cargados desde la tabla inventario_total."
                        searchPlaceholder="Buscar inventario..."
                        newButtonText="Nuevo Inventario"
                        emptyText="No hay registros de inventario"
                        rowKey="id_inventario"
                        columns={inventarioTotalColumns}
                        toolbarActions={[
                            {
                                text: "Modificacion Inventario",
                                icon: PackagePlus,
                                onClick: () => navigate("/elementos-inventario"),
                            },
                        ]}
                        actions={[
                            {
                                title: "Ver inventario",
                                icon: Eye,
                                onClick: handleEditarInventario,
                            },
                            {
                                title: "Editar inventario",
                                icon: Pencil,
                                onClick: handleEditarInventario,
                            },
                            {
                                title: "Eliminar inventario",
                                icon: Trash2,
                                variant: "danger",
                                onClick: handleEliminarInventario,
                            },
                        ]}
                    />
                )}
            </section>
        </DashboardLayout>
    )
}

export default InventarioTotal
