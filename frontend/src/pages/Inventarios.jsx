import { useNavigate } from "react-router-dom"
import { Boxes, UserCircle2 } from "lucide-react"
import DashboardCard from "../components/DashboardCard"
import DashboardLayout from "../components/DashboardLayout"

function Inventarios() {
    const navigate = useNavigate()
    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}")

    
    const handleLogout = () => {
        localStorage.removeItem("usuario")
        navigate("/")
    }

    return (
        <DashboardLayout
            brandSubtitle="Modulo de inventarios"
            footerText="Sistema GALAXTECH - Modulo de Inventarios"
            title="Bienvenido, Ingeniero de Inventarios"
            subtitle="Consulta existencias, paquetes y trazabilidad del sistema."
            userName={usuario.nombre || "Ing. de Inventarios"}
            userRole={usuario.nivel || "inventarios"}
            topbarIcon={UserCircle2}
            onLogout={handleLogout}
        >
            <section className="stack">
                <DashboardCard
                    title="Tabla de Inventarios"
                    text="Consulta y administra el inventario del sistema con una visual mas enfocada en el color azul y el control del stock."
                    icon={Boxes}
                    iconVariant="primary"
                    buttonText="Ir a Inventarios"
                    onButtonClick={() => navigate("/interfazinventarios")}
                    buttonVariant="primary"
                    compact
                />
            </section>
        </DashboardLayout>
    )
}

export default Inventarios
