import { useNavigate } from "react-router-dom"
import { HardHat, UserCircle2 } from "lucide-react"
import DashboardCard from "../components/DashboardCard"
import DashboardLayout from "../components/DashboardLayout"

function Campo() {
    const navigate = useNavigate()
    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}")

    const handleLogout = () => {
        localStorage.removeItem("usuario")
        navigate("/")
    }

    return (
        <DashboardLayout
            brandSubtitle="Modulo de campo"
            footerText="Sistema GALAXTECH - Modulo de Campo"
            title="Bienvenido, Ingeniero de Campo"
            subtitle="Consulta las actividades operativas y el seguimiento de terreno."
            userName={usuario.nombre || "Ing. de Campo"}
            userRole={usuario.nivel || "campo"}
            topbarIcon={UserCircle2}
            onLogout={handleLogout}
        >
            <section className="stack">
                <DashboardCard
                    title="Tabla de Campo"
                    text="Consulta y gestiona la informacion operativa relacionada con brigadas, tareas y avances en campo."
                    icon={HardHat}
                    iconVariant="success"
                    buttonText="Ir a Campo"
                    onButtonClick={() => navigate("/interfazcampo")}
                    buttonVariant="success"
                    compact
                />
            </section>
        </DashboardLayout>
    )
}

export default Campo
