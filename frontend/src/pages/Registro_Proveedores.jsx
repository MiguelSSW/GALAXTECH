import { Building2 } from "lucide-react"

import DashboardLayout from "../components/DashboardLayout"
import ProductTable from "../components/ProductTable"
import ProveedorForm from "../components/ProveedorForm"
import useCrudActions from "../hooks/useCrudActions"
import useDashboardSession from "../hooks/useDashboardSession"
import useProveedorForm from "../hooks/useProveedorForm"
import useProveedoresList from "../hooks/useProveedoresList"
import {
    actualizarProveedor,
    eliminarProveedor,
    guardarProveedor,
} from "../services/proveedoresService"
import { proveedoresColumns } from "../utils/proveedoresTable"
import "../css/Productos.css"

const proveedorRequiredFields = [
    { key: "nombre", label: "Nombre" },
    { key: "direccion", label: "Direccion" },
    { key: "contacto", label: "Contacto" },
]

const validarProveedor = (proveedor) => {
    const camposFaltantes = proveedorRequiredFields
        .filter((field) => !proveedor[field.key])
        .map((field) => field.label)

    if (camposFaltantes.length === 0) {
        return true
    }

    return `Falta completar: ${camposFaltantes.join(", ")}`
}

function RegistroProveedores() {
    const { usuario, handleLogout } = useDashboardSession()
    const lista = useProveedoresList()
    const formulario = useProveedorForm()

    const { guardarItem: handleSubmit } = useCrudActions({
        lista,
        formulario,
        idKey: "id_proveedor",
        editingItem: formulario.registroEditando,
        setShowTable: lista.setMostrarTabla,
        createItem: guardarProveedor,
        updateItem: actualizarProveedor,
        deleteItem: eliminarProveedor,
        getPayload: formulario.acciones.crearProveedorPayload,
        validatePayload: validarProveedor,
        messages: {
            confirmDelete: (item) => `Deseas eliminar el proveedor ${item.id_proveedor}?`,
            requiredFields: "Todos los campos marcados con * son obligatorios",
            createSuccess: "Proveedor guardado correctamente",
            updateSuccess: "Proveedor actualizado correctamente",
            deleteSuccess: "Proveedor eliminado correctamente",
            saveError: "Error al guardar el proveedor",
            deleteError: "Error al eliminar el proveedor",
        },
    })

    return (
        <DashboardLayout
            brandSubtitle="Modulo de inventarios"
            footerText="Sistema GALAXTECH - Registro de Proveedores"
            title="Registro de Proveedores"
            subtitle="Consulta y administra los proveedores registrados en el sistema."
            userName={usuario.nombre || "Ing. de Inventarios"}
            userRole={usuario.nivel || "inventarios"}
            topbarIcon={Building2}
            onLogout={handleLogout}
        >
            <section className="productos-formulario">
                {!lista.mostrarTabla ? (
                    <ProveedorForm
                        registroEditando={formulario.registroEditando}
                        valores={formulario.valores}
                        acciones={formulario.acciones}
                        mensajes={{
                            error: lista.error,
                            exito: lista.exito,
                        }}
                        onSubmit={handleSubmit}
                        onMostrarTabla={() => lista.setMostrarTabla(true)}
                    />
                ) : (
                    <ProductTable
                        productos={lista.proveedores}
                        productosFiltrados={lista.proveedoresFiltrados}
                        busqueda={lista.busqueda}
                        onBusquedaChange={lista.setBusqueda}
                        onNuevoRegistro={() => {
                            formulario.acciones.limpiarFormulario()
                            lista.limpiarMensajes()
                            lista.setMostrarTabla(false)
                        }}
                        title="Tabla de Registro de Proveedores"
                        description="Consulta los registros cargados desde la tabla de proveedores."
                        searchPlaceholder="Buscar proveedor..."
                        newButtonText="Nuevo Proveedor"
                        emptyText="No hay proveedores registrados"
                        rowKey="id_proveedor"
                        columns={proveedoresColumns}
                        actions={[]}
                    />
                )}
            </section>
        </DashboardLayout>
    )
}

export default RegistroProveedores
