import { Users } from "lucide-react"

import DashboardLayout from "../components/DashboardLayout"
import ProductTable from "../components/ProductTable"
import UsuarioForm from "../components/UsuarioForm"
import useCrudActions from "../hooks/useCrudActions"
import useDashboardSession from "../hooks/useDashboardSession"
import useUsuarioForm from "../hooks/useUsuarioForm"
import useUsuariosList from "../hooks/useUsuariosList"
import {
    actualizarUsuario,
    eliminarUsuario,
    guardarUsuario,
} from "../services/usuariosService"
import { usuariosColumns } from "../utils/usuariosTable"
import "../css/Productos.css"

const usuarioRequiredFields = [
    { key: "id_user", label: "ID Usuario" },
    { key: "nombre", label: "Nombre" },
    { key: "apellido", label: "Apellido" },
    { key: "direccion", label: "Direccion" },
]

const validarUsuario = (usuario) => {
    const camposFaltantes = usuarioRequiredFields
        .filter((field) => !usuario[field.key])
        .map((field) => field.label)

    if (camposFaltantes.length === 0) {
        return true
    }

    return `Falta completar: ${camposFaltantes.join(", ")}`
}

function RegistroUsuarios() {
    const { usuario, handleLogout } = useDashboardSession()
    const lista = useUsuariosList()
    const formulario = useUsuarioForm()

    const { guardarItem: handleSubmit } = useCrudActions({
        lista,
        formulario,
        idKey: "id_user",
        editingItem: formulario.registroEditando,
        setShowTable: lista.setMostrarTabla,
        createItem: guardarUsuario,
        updateItem: actualizarUsuario,
        deleteItem: eliminarUsuario,
        getPayload: formulario.acciones.crearUsuarioPayload,
        validatePayload: validarUsuario,
        messages: {
            confirmDelete: (item) => `Deseas eliminar el usuario ${item.id_user}?`,
            requiredFields: "Todos los campos marcados con * son obligatorios",
            createSuccess: "Usuario guardado correctamente",
            updateSuccess: "Usuario actualizado correctamente",
            deleteSuccess: "Usuario eliminado correctamente",
            saveError: "Error al guardar el usuario",
            deleteError: "Error al eliminar el usuario",
        },
    })

    return (
        <DashboardLayout
            brandSubtitle="Modulo de inventarios"
            footerText="Sistema GALAXTECH - Registro de Usuarios"
            title="Registro de Usuarios"
            subtitle="Consulta y administra los usuarios registrados en el sistema."
            userName={usuario.nombre || "Ing. de Inventarios"}
            userRole={usuario.nivel || "inventarios"}
            topbarIcon={Users}
            onLogout={handleLogout}
        >
            <section className="productos-formulario">
                {!lista.mostrarTabla ? (
                    <UsuarioForm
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
                        productos={lista.usuarios}
                        productosFiltrados={lista.usuariosFiltrados}
                        busqueda={lista.busqueda}
                        onBusquedaChange={lista.setBusqueda}
                        onNuevoRegistro={() => {
                            formulario.acciones.limpiarFormulario()
                            lista.limpiarMensajes()
                            lista.setMostrarTabla(false)
                        }}
                        title="Tabla de Registro de Usuarios"
                        description="Consulta los registros cargados desde la tabla de usuarios."
                        searchPlaceholder="Buscar usuario..."
                        newButtonText="Nuevo Usuario"
                        emptyText="No hay usuarios registrados"
                        rowKey="id_user"
                        columns={usuariosColumns}
                        actions={[]}
                    />
                )}
            </section>
        </DashboardLayout>
    )
}

export default RegistroUsuarios
