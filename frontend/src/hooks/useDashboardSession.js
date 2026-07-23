import { useNavigate } from "react-router-dom"

function useDashboardSession() {
    const navigate = useNavigate()
    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}")

    const handleLogout = () => {
        localStorage.removeItem("usuario")
        navigate("/")
    }

    return {
        navigate,
        usuario,
        handleLogout,
    }
}

export default useDashboardSession
