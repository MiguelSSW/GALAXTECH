import { ClipboardList, Eye, Pencil, Trash2 } from "lucide-react"
import DashboardLayout from "../components/DashboardLayout"
import ProductTable from "../components/ProductTable"
import RegistroSolicitudesForm from "../components/RegistroSolicitudesForm"
import useCrudActions from "../hooks/useCrudActions"
import useDashboardSession from "../hooks/useDashboardSession"
import useInventarioCatalogs from "../hooks/useInventarioCatalogs"
import useRegistroSolicitudesList from "../hooks/useRegistroSolicitudesList"
import useRegistroSolicitudesForm from "../hooks/useRegistroSolicitudesForm"
import {
    actualizarRegistroSolicitud,
    eliminarRegistroSolicitud,
    guardarRegistroSolicitud,
} from "../services/registroSolicitudesService"
import { registroSolicitudesColumns } from "../utils/RegistroSolicitudes"
import "../css/Productos.css"

const registroRequiredFields = [
    { key: "tipo_solicitud", label: "Tipo Solicitud" },
    { key: "serie", label: "Serie" },
    { key: "id_solicitante", label: "Solicitante" },
    { key: "id_user", label: "Usuario" },
    { key: "id_ingeniero", label: "Ingeniero" },
    { key: "ticket_entrega", label: "Ticket Entrega" },
    { key: "observacion", label: "Observacion" },
]

const validarRegistroSolicitud = (registro) => {
    const camposFaltantes = registroRequiredFields
        .filter((field) => {
            const valor = registro[field.key]

            if (typeof valor === "number") {
                return Number.isNaN(valor)
            }

            if (field.key === "serie") {
                return !String(registro.serie || registro.id_inventario || "").trim()
            }

            return !String(valor || "").trim()
        })
        .map((field) => field.label)

    if (camposFaltantes.length === 0) {
        return true
    }

    return `Falta completar: ${camposFaltantes.join(", ")}`
}

function RegistroSolicitudes() {
    const { usuario, handleLogout } = useDashboardSession()
    const lista = useRegistroSolicitudesList()
    const formulario = useRegistroSolicitudesForm(lista.registroSolicitudes)
    const { opcionesCatalogos, errorCatalogos } = useInventarioCatalogs()

    const {
        editarItem: handleEditarRegistro,
        eliminarItem: handleEliminarRegistro,
        guardarItem: handleSubmit,
    } = useCrudActions({
        lista,
        formulario,
        idKey: "id_registro",
        editingItem: formulario.registroEditando,
        setShowTable: lista.setMostrarTabla,
        createItem: guardarRegistroSolicitud,
        updateItem: actualizarRegistroSolicitud,
        deleteItem: eliminarRegistroSolicitud,
        getPayload: formulario.acciones.crearRegistroPayload,
        validatePayload: validarRegistroSolicitud,
        messages: {
            confirmDelete: (item) => `Deseas eliminar la solicitud ${item.id_registro}?`,
            requiredFields: "Todos los campos marcados con * son obligatorios",
            createSuccess: "Registro de solicitud guardado correctamente",
            updateSuccess: "Registro de solicitud actualizado correctamente",
            deleteSuccess: "Registro de solicitud eliminado correctamente",
            saveError: "Error al guardar la solicitud",
            deleteError: "Error al eliminar la solicitud",
        },
    })

    return (
        <DashboardLayout
            brandSubtitle="Modulo de inventarios"
            footerText="Sistema GALAXTECH - Registro de Solicitudes"
            title="Registro de Solicitudes"
            subtitle="Consulta y administra las solicitudes registradas en el sistema."
            userName={usuario.nombre || "Ing. de Inventarios"}
            userRole={usuario.nivel || "inventarios"}
            topbarIcon={ClipboardList}
            onLogout={handleLogout}
        >
            <section className="productos-formulario">
                {!lista.mostrarTabla ? (
                    <RegistroSolicitudesForm
                        registroEditando={formulario.registroEditando}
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
                        productos={lista.registroSolicitudes}
                        productosFiltrados={lista.registroSolicitudesFiltradas}
                        busqueda={lista.busqueda}
                        onBusquedaChange={lista.setBusqueda}
                        onNuevoRegistro={() => {
                            formulario.acciones.limpiarFormulario()
                            lista.limpiarMensajes()
                            lista.setMostrarTabla(false)
                        }}
                        title="Tabla de Registro de Solicitudes"
                        description="Consulta los registros cargados desde la tabla de solicitudes."
                        searchPlaceholder="Buscar solicitud..."
                        newButtonText="Nueva Solicitud"
                        emptyText="No hay solicitudes registradas"
                        rowKey="id_registro"
                        columns={registroSolicitudesColumns}
                        actions={[
                            {
                                title: "Ver solicitud",
                                icon: Eye,
                                onClick: handleEditarRegistro,
                            },
                            {
                                title: "Editar solicitud",
                                icon: Pencil,
                                onClick: handleEditarRegistro,
                            },
                            {
                                title: "Eliminar solicitud",
                                icon: Trash2,
                                variant: "danger",
                                onClick: handleEliminarRegistro,
                            },
                        ]}
                    />
                )}
            </section>
        </DashboardLayout>
    )
}

export default RegistroSolicitudes
