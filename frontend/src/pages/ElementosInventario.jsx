import { Boxes, CircleX, List, Save } from "lucide-react"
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
import { elementosInventarioColumns } from "../utils/elementosInventarioTable"
import "../css/Productos.css"

const camposRequeridos = [
    { key: "tipo_activo", label: "Tipo de Activo" },
    { key: "modelo", label: "Modelo" },
    { key: "marca", label: "Marca" },
    { key: "capacidad_ram", label: "RAM" },
    { key: "capacidad_disco", label: "Capacidad Disco" },
    { key: "fecha_recepcion", label: "Fecha de Recepcion" },
    { key: "serie", label: "Serie" },
]

const validarElemento = (elemento) => {
    const faltantes = camposRequeridos
        .filter((campo) => !elemento[campo.key])
        .map((campo) => campo.label)

    return faltantes.length === 0 || `Falta completar: ${faltantes.join(", ")}`
}

function ElementosInventario() {
    const { usuario, handleLogout } = useDashboardSession()
    const lista = useProductList(obtenerProductos)
    const formulario = useProductForm(lista.productos)
    const opcionesProducto = lista.productos.map((producto) => ({
        value: String(producto.id_producto),
        label: `PROD-${String(producto.id_producto).padStart(4, "0")} - ${producto.modelo}`,
        producto,
    }))
    const productoSeleccionado = formulario.productoEditando
        ? opcionesProducto.find(
            (opcion) => opcion.value === String(formulario.productoEditando.id_producto),
        ) || null
        : null

    const {
        editarItem: cargarElementoParaEditar,
        eliminarItem: handleEliminarElemento,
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
        validatePayload: validarElemento,
        messages: {
            confirmDelete: (producto) => `Deseas eliminar el elemento ${producto.modelo}?`,
            requiredFields: "Todos los campos marcados con * son obligatorios",
            createSuccess: "Elemento guardado correctamente",
            updateSuccess: "Elemento actualizado correctamente",
            deleteSuccess: "Elemento eliminado correctamente",
            saveError: "Error al guardar el elemento",
            deleteError: "Error al eliminar el elemento",
        },
    })

    const campos = [
        {
            name: "id_producto",
            label: "ID Producto",
            options: opcionesProducto,
            value: productoSeleccionado,
            onChange: (opcion) => {
                if (!opcion?.producto) {
                    formulario.acciones.limpiarFormulario()
                    return
                }

                formulario.acciones.cargarProductoParaEditar(opcion.producto)
                lista.limpiarMensajes()
            },
            placeholder: "Seleccionar producto existente",
            allowCreate: false,
        },
        {
            name: "tipo_activo",
            label: "Tipo de Activo *",
            options: formulario.opciones.tipoActivo,
            value: formulario.seleccionados.tipoActivo,
            onChange: (opcion) => formulario.acciones.setTipoActivo(opcion?.value || ""),
            onCreateOption: formulario.acciones.setTipoActivo,
            placeholder: "Seleccionar o escribir tipo",
        },
        {
            name: "modelo",
            label: "Modelo *",
            options: formulario.opciones.modelo,
            value: formulario.seleccionados.modelo,
            onChange: formulario.acciones.handleModeloChange,
            onCreateOption: formulario.acciones.setModelo,
            placeholder: "Seleccionar o escribir modelo",
        },
        {
            name: "marca",
            label: "Marca *",
            options: formulario.opciones.marca,
            value: formulario.seleccionados.marca,
            onChange: (opcion) => formulario.acciones.setMarca(opcion?.value || ""),
            onCreateOption: formulario.acciones.setMarca,
            placeholder: "Seleccionar o escribir marca",
        },
        {
            name: "serie",
            label: "Serie *",
            options: formulario.opciones.serie,
            value: formulario.seleccionados.serie,
            onChange: (opcion) => formulario.acciones.setSerie(opcion?.value || ""),
            onCreateOption: formulario.acciones.setSerie,
            placeholder: "Seleccionar o escribir serie",
        },
        {
            name: "capacidad_ram",
            label: "RAM *",
            options: formulario.opciones.ram,
            value: formulario.seleccionados.ram,
            onChange: (opcion) => formulario.acciones.setCapacidadRam(opcion?.value || ""),
            onCreateOption: formulario.acciones.setCapacidadRam,
            placeholder: "Seleccionar o escribir RAM",
        },
        {
            name: "capacidad_disco",
            label: "Capacidad Disco *",
            options: formulario.opciones.disco,
            value: formulario.seleccionados.disco,
            onChange: (opcion) => formulario.acciones.setCapacidadDisco(opcion?.value || ""),
            onCreateOption: formulario.acciones.setCapacidadDisco,
            placeholder: "Seleccionar o escribir disco",
        },
        {
            type: "date",
            name: "fecha_recepcion",
            label: "Fecha de Recepcion *",
            value: formulario.valores.fechaRecepcion,
            onChange: formulario.acciones.setFechaRecepcion,
        },
    ]

    return (
        <DashboardLayout
            brandSubtitle="Modulo de inventarios"
            footerText="Sistema GALAXTECH - Elementos de Inventario"
            title="Elementos Inventario"
            subtitle="Registra elementos con datos de producto, serie y hostname."
            userName={usuario.nombre || "Ing. de Inventarios"}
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
                        fields={campos}
                        title="Informacion del Elemento"
                        editTitle={`Editando elemento #${formulario.productoEditando?.id_producto}`}
                        description="Completa la informacion del producto, serie y hostname del elemento."
                        actionButtons={[
                            {
                                type: "button",
                                text: formulario.productoEditando ? "Cancelar edicion" : "Cancelar",
                                variant: "ghost",
                                icon: CircleX,
                                onClick: formulario.acciones.limpiarFormulario,
                            },
                            {
                                type: "submit",
                                text: formulario.productoEditando ? "Actualizar Elemento" : "Guardar Elemento",
                                variant: "primary",
                                icon: Save,
                            },
                            {
                                type: "button",
                                text: "Elementos Anadidos",
                                variant: "ghost",
                                icon: List,
                                onClick: () => lista.setMostrarBandeja(true),
                            },
                        ]}
                        acciones={{
                            onSubmit: handleSubmit,
                            onLimpiar: formulario.acciones.limpiarFormulario,
                            onMostrarBandeja: () => lista.setMostrarBandeja(true),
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
                        onEditar={cargarElementoParaEditar}
                        onEliminar={handleEliminarElemento}
                        onRowClick={(producto) => {
                            cargarElementoParaEditar(producto)
                            lista.setMostrarBandeja(false)
                        }}
                        title="Tabla de Elementos de Inventario"
                        description="Consulta elementos con informacion de producto, serie y hostname."
                        searchPlaceholder="Buscar elemento..."
                        newButtonText="Nuevo Elemento"
                        emptyText="No hay elementos registrados"
                        columns={elementosInventarioColumns}
                    />
                )}
            </section>
        </DashboardLayout>
    )
}

export default ElementosInventario
