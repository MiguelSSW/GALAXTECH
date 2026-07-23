import { CircleX, Fingerprint, List, MapPin, Save, UserRound, Users } from "lucide-react"

import Button from "./Button"
import Input from "./Input"

function UsuarioForm({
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
                        <Users size={30} strokeWidth={2} />
                    </div>
                    <div>
                        <h2>
                            {registroEditando
                                ? `Editando usuario ${registroEditando.id_user}`
                                : "Informacion del Usuario"}
                        </h2>
                    </div>
                </div>
                <p>Completa los datos registrados en la tabla de usuarios.</p>
            </div>

            <form className="productos-grid" onSubmit={onSubmit}>
                <Input
                    label="ID Usuario *"
                    name="id_user"
                    icon={Fingerprint}
                    placeholder="Identificador del usuario"
                    value={valores.idUser}
                    onChange={(event) => acciones.setIdUser(event.target.value)}
                />

                <Input
                    label="Nombre *"
                    name="nombre"
                    icon={UserRound}
                    placeholder="Nombre del usuario"
                    value={valores.nombre}
                    onChange={(event) => acciones.setNombre(event.target.value)}
                />

                <Input
                    label="Apellido *"
                    name="apellido"
                    icon={UserRound}
                    placeholder="Apellido del usuario"
                    value={valores.apellido}
                    onChange={(event) => acciones.setApellido(event.target.value)}
                />

                <Input
                    label="Direccion *"
                    name="direccion"
                    icon={MapPin}
                    placeholder="Direccion del usuario"
                    value={valores.direccion}
                    onChange={(event) => acciones.setDireccion(event.target.value)}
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
                        text={registroEditando ? "Actualizar Usuario" : "Guardar Usuario"}
                        variant="primary"
                        icon={Save}
                    />
                    <Button
                        type="button"
                        text="Usuarios Anadidos"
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

export default UsuarioForm
