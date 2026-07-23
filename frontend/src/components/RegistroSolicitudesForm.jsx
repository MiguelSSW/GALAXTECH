import {
    CircleX,
    ClipboardList,
    Cpu,
    FileText,
    HardDrive,
    Laptop,
    List,
    Save,
    Tag,
    Ticket,
    User,
} from "lucide-react"
import Button from "./Button"
import FormCreatableSelect from "./FormCreatableSelect"

const crearSeleccion = (valor, opciones = []) =>
    opciones.find((opcion) =>
        opcion.value === String(valor) ||
        String(opcion.item?.id_inventario || "") === String(valor),
    ) || null

const crearSeleccionSerie = (idInventario, serie, opciones = []) =>
    crearSeleccion(idInventario, opciones) ||
    opciones.find((opcion) => String(opcion.item?.serie || opcion.label || "") === String(serie)) ||
    null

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

function RegistroSolicitudesForm({
    registroEditando,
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
        usuarios: opcionesCatalogos.usuarios || [],
        ingenieros: opcionesCatalogos.ingenieros || [],
        inventarioTotal: opcionesCatalogos.series || opcionesCatalogos.inventarioTotal || [],
        estadosSolicitud: opcionesCatalogos.estadosSolicitud || [],
    }

    const solicitanteSeleccionado = crearSeleccion(valores.idSolicitante, catalogos.usuarios)
    const usuarioSeleccionado = crearSeleccion(valores.idUser, catalogos.usuarios)
    const ingenieroSeleccionado = crearSeleccion(valores.idIngeniero, catalogos.ingenieros)
    const serieSeleccionada = crearSeleccionSerie(
        valores.idInventario,
        valores.serie,
        catalogos.inventarioTotal,
    )
    const inventarioSeleccionado = serieSeleccionada?.item || {}

    return (
        <div className="productos-card">
            <div className="productos-card__header">
                <div className="productos-card__title">
                    <div className="productos-card__icon">
                        <ClipboardList size={30} strokeWidth={2} />
                    </div>
                    <div>
                        <h2>
                            {registroEditando
                                ? `Editando solicitud #${registroEditando.id_registro}`
                                : "Informacion de la Solicitud"}
                        </h2>
                    </div>
                </div>
                <p>Completa la solicitud y selecciona datos existentes de las tablas relacionadas.</p>
            </div>

            <form className="productos-grid" onSubmit={onSubmit}>
                <FormCreatableSelect
                    label="Accion *"
                    icon={List}
                    options={opciones.tipoSolicitud || []}
                    value={seleccionados.tipoSolicitud}
                    onChange={crearCambioSelect(acciones.setTipoSolicitud)}
                    onCreateOption={acciones.setTipoSolicitud}
                    placeholder="Seleccionar o escribir tipo"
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
                    label="Serie *"
                    icon={Tag}
                    options={catalogos.inventarioTotal}
                    value={serieSeleccionada}
                    onChange={(opcion) => {
                        acciones.setIdInventario(String(opcion?.item?.id_inventario || ""))
                        acciones.setSerie(String(opcion?.item?.serie || ""))
                        acciones.setOrdenDeCompra(String(
                            opcion?.item?.orden_compra ||
                            opcion?.item?.orden_de_compra ||
                            "",
                        ))
                    }}
                    placeholder="Seleccionar serie"
                    allowCreate={false}
                />

                <ReadOnlyField
                    label="Tipo Activo"
                    icon={Laptop}
                    value={inventarioSeleccionado.tipo_activo}
                />

                <ReadOnlyField
                    label="Marca"
                    icon={Tag}
                    value={inventarioSeleccionado.marca}
                />

                <ReadOnlyField
                    label="Modelo"
                    icon={Laptop}
                    value={inventarioSeleccionado.modelo}
                />

                <ReadOnlyField
                    label="RAM"
                    icon={Cpu}
                    value={inventarioSeleccionado.capacidad_ram || inventarioSeleccionado.ram}
                />

                <ReadOnlyField
                    label="Disco"
                    icon={HardDrive}
                    value={inventarioSeleccionado.capacidad_disco || inventarioSeleccionado.disco}
                />

                <FormCreatableSelect
                    label="Solicitante *"
                    icon={User}
                    options={catalogos.usuarios}
                    value={solicitanteSeleccionado}
                    onChange={(opcion) => acciones.setIdSolicitante(opcion?.value || "")}
                    placeholder="Seleccionar solicitante"
                    allowCreate={false}
                />

                <FormCreatableSelect
                    label="Usuario *"
                    icon={User}
                    options={catalogos.usuarios}
                    value={usuarioSeleccionado}
                    onChange={(opcion) => acciones.setIdUser(opcion?.value || "")}
                    placeholder="Seleccionar usuario"
                    allowCreate={false}
                />

                <FormCreatableSelect
                    label="Ingeniero *"
                    icon={User}
                    options={catalogos.ingenieros}
                    value={ingenieroSeleccionado}
                    onChange={(opcion) => acciones.setIdIngeniero(opcion?.value || "")}
                    placeholder="Seleccionar ingeniero"
                    allowCreate={false}
                />

                <FormCreatableSelect
                    label="Ticket Entrega *"
                    icon={Ticket}
                    options={opciones.ticketEntrega || []}
                    value={seleccionados.ticketEntrega}
                    onChange={crearCambioSelect(acciones.setTicketEntrega)}
                    onCreateOption={acciones.setTicketEntrega}
                    placeholder="Seleccionar o escribir ticket"
                />

                <FormCreatableSelect
                    label="Observacion *"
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
                        text={registroEditando ? "Cancelar edicion" : "Cancelar"}
                        variant="ghost"
                        icon={CircleX}
                        onClick={acciones.limpiarFormulario}
                    />
                    <Button
                        type="submit"
                        text={registroEditando ? "Actualizar Solicitud" : "Guardar Solicitud"}
                        variant="primary"
                        icon={Save}
                    />
                    <Button
                        type="button"
                        text="Solicitudes Anadidas"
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

export default RegistroSolicitudesForm
