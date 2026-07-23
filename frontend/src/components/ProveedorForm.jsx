import { Building2, CircleX, List, MapPin, Phone, Save, UserRound } from "lucide-react"

import Button from "./Button"
import Input from "./Input"

function ProveedorForm({
    registroEditando,
    valores,
    acciones,
    mensajes,
    onSubmit,
    onMostrarTabla,
}) {
    return (
        <div className="productos-card">
            <div className="productos-card__header">
                <div className="productos-card__title">
                    <div className="productos-card__icon">
                        <Building2 size={30} strokeWidth={2} />
                    </div>
                    <div>
                        <h2>
                            {registroEditando
                                ? `Editando proveedor #${registroEditando.id_proveedor}`
                                : "Informacion del Proveedor"}
                        </h2>
                    </div>
                </div>
                <p>Completa los datos registrados en la tabla de proveedores.</p>
            </div>

            <form className="productos-grid" onSubmit={onSubmit}>
                <Input
                    label="Nombre *"
                    name="nombre"
                    icon={UserRound}
                    placeholder="Nombre del proveedor"
                    value={valores.nombre}
                    onChange={(event) => acciones.setNombre(event.target.value)}
                />

                <Input
                    label="Direccion *"
                    name="direccion"
                    icon={MapPin}
                    placeholder="Direccion del proveedor"
                    value={valores.direccion}
                    onChange={(event) => acciones.setDireccion(event.target.value)}
                />

                <Input
                    label="Contacto *"
                    name="contacto"
                    icon={Phone}
                    placeholder="Telefono, correo o contacto"
                    value={valores.contacto}
                    onChange={(event) => acciones.setContacto(event.target.value)}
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
                        text={registroEditando ? "Actualizar Proveedor" : "Guardar Proveedor"}
                        variant="primary"
                        icon={Save}
                    />
                    <Button
                        type="button"
                        text="Proveedores Anadidos"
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

export default ProveedorForm
