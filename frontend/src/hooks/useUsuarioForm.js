import { useState } from "react"

function useUsuarioForm() {
    const [idUser, setIdUser] = useState("")
    const [nombre, setNombre] = useState("")
    const [apellido, setApellido] = useState("")
    const [direccion, setDireccion] = useState("")
    const [registroEditando, setRegistroEditando] = useState(null)

    const limpiarFormulario = () => {
        setIdUser("")
        setNombre("")
        setApellido("")
        setDireccion("")
        setRegistroEditando(null)
    }

    const cargarParaEditar = (usuario) => {
        setRegistroEditando(usuario)
        setIdUser(usuario.id_user || "")
        setNombre(usuario.nombre || "")
        setApellido(usuario.apellido || "")
        setDireccion(usuario.direccion || "")
    }

    const crearUsuarioPayload = () => ({
        id_user: idUser.trim(),
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        direccion: direccion.trim(),
    })

    return {
        valores: {
            idUser,
            nombre,
            apellido,
            direccion,
        },
        acciones: {
            setIdUser,
            setNombre,
            setApellido,
            setDireccion,
            limpiarFormulario,
            cargarParaEditar,
            crearUsuarioPayload,
        },
        registroEditando,
        setRegistroEditando,
    }
}

export default useUsuarioForm
