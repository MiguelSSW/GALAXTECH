import { useState } from "react"

function useProveedorForm() {
    const [nombre, setNombre] = useState("")
    const [direccion, setDireccion] = useState("")
    const [contacto, setContacto] = useState("")
    const [registroEditando, setRegistroEditando] = useState(null)

    const limpiarFormulario = () => {
        setNombre("")
        setDireccion("")
        setContacto("")
        setRegistroEditando(null)
    }

    const cargarParaEditar = (proveedor) => {
        setRegistroEditando(proveedor)
        setNombre(proveedor.nombre || "")
        setDireccion(proveedor.direccion || "")
        setContacto(proveedor.contacto || "")
    }

    const crearProveedorPayload = () => ({
        nombre: nombre.trim(),
        direccion: direccion.trim(),
        contacto: contacto.trim(),
    })

    return {
        valores: {
            nombre,
            direccion,
            contacto,
        },
        acciones: {
            setNombre,
            setDireccion,
            setContacto,
            limpiarFormulario,
            cargarParaEditar,
            crearProveedorPayload,
        },
        registroEditando,
        setRegistroEditando,
    }
}

export default useProveedorForm
