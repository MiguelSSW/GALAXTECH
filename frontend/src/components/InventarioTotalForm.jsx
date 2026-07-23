import {
    CircleX,
    ClipboardList,
    Laptop,
    List,
    PackagePlus,
    Save,
    Tag,
    Ticket,
    User,
    FileText,
} from "lucide-react"
import Button from "./Button"
import FormDateField from "./FormDateField"
import FormCreatableSelect from "./FormCreatableSelect"

const crearSeleccion = (valor, opciones = []) =>
    opciones.find((opcion) => opcion.value === String(valor)) || null

const crearCambioSelect = (setter) => (opcion) => setter(opcion?.value || "")

function ReadOnlyField({ label, value, icon: Icon }) {
    return (
        <label className="input-group">
            <span>{label}</span>
            <div className={Icon ? "text-field select-field--with-icon" : "text-field"}>
                {Icon ? <Icon className="text-field__icon" size={20} strokeWidth={2} /> : null}
                <input className="input-group__field" value={value || ""} disabled />
            </div>
        </label>
    )
}

function InventarioTotalForm({
    inventarioEditando,
    valores,
    acciones,
    opciones = {},
    seleccionados = {},
    opcionesCatalogos = {},
    mensajes,
    onSubmit,
    onMostrarTabla,
}) {
    const catalogos = {
        productos: opcionesCatalogos.productos || [],
        proveedores: opcionesCatalogos.proveedores || [],
        usuarios: opcionesCatalogos.usuarios || [],
        ingenieros: opcionesCatalogos.ingenieros || [],
        estadosSolicitud: opcionesCatalogos.estadosSolicitud || [],
    }

    const productoSeleccionado = crearSeleccion(valores.idProducto, catalogos.productos)
    const proveedorSeleccionado = crearSeleccion(valores.idProveedor, catalogos.proveedores)
    const usuarioSeleccionado = crearSeleccion(valores.idUser, catalogos.usuarios)
    const ingenieroSeleccionado = crearSeleccion(valores.idIngeniero, catalogos.ingenieros)

    return (
        <div className="productos-card">
            <div className="productos-card__header">
                <div className="productos-card__title">
                    <div className="productos-card__icon">
                        <ClipboardList size={30} strokeWidth={2} />
                    </div>
                    <div>
                        <h2>
                            {inventarioEditando
                                ? `Editando inventario #${inventarioEditando.id_inventario}`
                                : "Informacion del Inventario"}
                        </h2>
                    </div>
                </div>
                <p>Completa la informacion del activo y selecciona datos existentes de las tablas relacionadas.</p>
            </div>

            <form className="productos-grid" onSubmit={onSubmit}>
                <FormCreatableSelect
                    label="ID Producto *"
                    icon={Laptop}
                    options={catalogos.productos}
                    value={productoSeleccionado}
                    onChange={(opcion) => {
                        if (opcion?.item) {
                            acciones.cargarPorProducto(opcion.item)
                            return
                        }

                        acciones.setIdProducto(opcion?.value || "")
                    }}
                    placeholder="Seleccionar producto"
                    allowCreate={false}
                />

                <FormCreatableSelect
                    label="Proveedor *"
                    icon={PackagePlus}
                    options={catalogos.proveedores}
                    value={proveedorSeleccionado}
                    onChange={(opcion) => acciones.setIdProveedor(opcion?.value || "")}
                    placeholder="Seleccionar proveedor"
                    allowCreate={false}
                />

                <FormCreatableSelect
                    label="Serie *"
                    icon={Tag}
                    options={opciones.serie || []}
                    value={seleccionados.serie}
                    onChange={(opcion) => acciones.cargarPorSerie(opcion?.value || "")}
                    onCreateOption={acciones.cargarPorSerie}
                    placeholder="Seleccionar o escribir serie"
                />

                <FormDateField
                    name="fecha_recepcion"
                    label="Fecha Recepcion *"
                    value={valores.fechaRecepcion}
                    onChange={acciones.setFechaRecepcion}
                />

                <FormCreatableSelect
                    label="Orden Compra *"
                    icon={Tag}
                    options={opciones.ordenCompra || []}
                    value={seleccionados.ordenCompra}
                    onChange={crearCambioSelect(acciones.setOrdenCompra)}
                    onCreateOption={acciones.setOrdenCompra}
                    placeholder="Seleccionar o escribir orden"
                />

                <FormCreatableSelect
                    label="Estado *"
                    icon={ClipboardList}
                    options={opciones.estado || []}
                    value={seleccionados.estado}
                    onChange={crearCambioSelect(acciones.setEstado)}
                    onCreateOption={acciones.setEstado}
                    placeholder="Seleccionar o escribir estado"
                />

                <FormCreatableSelect
                    label="Hostname"
                    icon={Laptop}
                    options={opciones.hostname || []}
                    value={seleccionados.hostname}
                    onChange={crearCambioSelect(acciones.setHostname)}
                    onCreateOption={acciones.setHostname}
                    placeholder="Seleccionar o escribir hostname"
                />

                <FormCreatableSelect
                    label="Ticket Asignacion"
                    icon={Ticket}
                    options={opciones.ticketAsignacion || []}
                    value={seleccionados.ticketAsignacion}
                    onChange={crearCambioSelect(acciones.setTicketAsignacion)}
                    onCreateOption={acciones.setTicketAsignacion}
                    placeholder="Seleccionar o escribir ticket"
                />

                <FormCreatableSelect
                    label="Ticket Bodega"
                    icon={Ticket}
                    options={opciones.ticketBodega || []}
                    value={seleccionados.ticketBodega}
                    onChange={crearCambioSelect(acciones.setTicketBodega)}
                    onCreateOption={acciones.setTicketBodega}
                    placeholder="Seleccionar o escribir ticket"
                />

                <FormCreatableSelect
                    label="Usuario Entregado"
                    icon={User}
                    options={catalogos.usuarios}
                    value={usuarioSeleccionado}
                    onChange={(opcion) => {
                        acciones.setIdUser(opcion?.value || "")
                        acciones.setEntregadoAUsuario(
                            [opcion?.item?.nombre, opcion?.item?.apellido].filter(Boolean).join(" ") ||
                            opcion?.label ||
                            "",
                        )
                    }}
                    placeholder="Seleccionar usuario"
                    allowCreate={false}
                />

                <ReadOnlyField
                    label="Entregado A Usuario"
                    icon={User}
                    value={valores.entregadoAUsuario}
                />

                <FormDateField
                    name="fecha_asignacion"
                    label="Fecha Asignacion"
                    value={valores.fechaAsignacion}
                    onChange={acciones.setFechaAsignacion}
                />

                <FormCreatableSelect
                    label="Ingeniero"
                    icon={User}
                    options={catalogos.ingenieros}
                    value={ingenieroSeleccionado}
                    onChange={(opcion) => acciones.setIdIngeniero(opcion?.value || "")}
                    placeholder="Seleccionar ingeniero"
                    allowCreate={false}
                />

                <FormCreatableSelect
                    label="Estado Solicitud"
                    icon={ClipboardList}
                    options={catalogos.estadosSolicitud.length ? catalogos.estadosSolicitud : opciones.estadoSolicitud || []}
                    value={seleccionados.estadoSolicitud}
                    onChange={crearCambioSelect(acciones.setEstadoSolicitud)}
                    onCreateOption={acciones.setEstadoSolicitud}
                    placeholder="Seleccionar o escribir estado"
                />

                <FormCreatableSelect
                    label="Observacion"
                    icon={FileText}
                    options={opciones.observacion || []}
                    value={seleccionados.observacion}
                    onChange={crearCambioSelect(acciones.setObservacion)}
                    onCreateOption={acciones.setObservacion}
                    placeholder="Seleccionar o escribir observacion"
                />

                <div className="productos-actions">
                    <Button
                        type="button"
                        text={inventarioEditando ? "Cancelar edicion" : "Cancelar"}
                        variant="ghost"
                        icon={CircleX}
                        onClick={acciones.limpiarFormulario}
                    />
                    <Button
                        type="submit"
                        text={inventarioEditando ? "Actualizar Inventario" : "Guardar Inventario"}
                        variant="primary"
                        icon={Save}
                    />
                    <Button
                        type="button"
                        text="Inventario Anadido"
                        variant="ghost"
                        icon={List}
                        onClick={onMostrarTabla}
                    />
                </div>
            </form>

            {mensajes.error ? <p className="error-message">{mensajes.error}</p> : null}
            {mensajes.exito ? <p className="success-message">{mensajes.exito}</p> : null}
        </div>
    )
}

export default InventarioTotalForm
