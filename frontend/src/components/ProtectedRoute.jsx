import { Navigate } from "react-router-dom";

function ProtectedRoute({children, allowedRoles = []}) { 
    const usuarioGuardado = localStorage.getItem("usuario")
    let usuario = null

    try {
        usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null
    } catch {
        localStorage.removeItem("usuario")
    }

    if (!usuario) {
        return <Navigate to="/" replace/>
    }

    const nivel = String(usuario.nivel || "").trim().toLowerCase()
    const rolesPermitidos = allowedRoles.map((rol) => String(rol).trim().toLowerCase())

    if(!rolesPermitidos.includes(nivel)){
        return <Navigate to="/" replace/>
    }
    return children
}

export default ProtectedRoute
