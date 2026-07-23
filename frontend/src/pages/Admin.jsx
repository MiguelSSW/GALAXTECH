import { useNavigate } from "react-router-dom"
import { ArrowRight, Boxes, HardHat, ShieldCheck, UserCircle2 } from "lucide-react"
import DashboardCard from "../components/DashboardCard"
import DashboardLayout from "../components/DashboardLayout"

function Admin() {
    const navigate = useNavigate()
    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}")

    const handleLogout = () => {
        localStorage.removeItem("usuario")
        navigate("/")
    }

    return (
        <DashboardLayout
            brandSubtitle="Panel administrativo"
            footerText="Sistema GALAXTECH - Portal de administracion"
            title="Bienvenido, Administrador"
            subtitle="Gestion centralizada para inventarios y operaciones de campo."
            userName={usuario.nombre || "Administrador"}
            userRole={usuario.nivel || "admin"}
            topbarIcon={UserCircle2}
            onLogout={handleLogout}
        >
            <section className="hero-card">
                <div className="login-visual__badge">
                    <ShieldCheck size={18} />
                    <span>Vista general del sistema</span>
                </div>
                <p>
                    Supervisa modulos clave, consulta accesos rapidos y dirige el flujo
                    de trabajo desde un panel oscuro, claro y consistente con la identidad
                    de GALAXTECH.
                </p>
            </section>

            <section className="card-grid">
                <DashboardCard
                    title="Tabla de Inventarios"
                    text="Gestiona y consulta inventarios del sistema con foco en disponibilidad, orden y trazabilidad."
                    icon={Boxes}
                    iconVariant="primary"
                    buttonText="Ir a Inventarios"
                    onButtonClick={() => navigate("/inventarios")}
                    buttonVariant="primary"
                    buttonIcon={ArrowRight}
                />

                <DashboardCard
                    title="Tabla de Campo"
                    text="Revisa y administra la informacion del personal y las actividades operativas de campo."
                    icon={HardHat}
                    iconVariant="success"
                    buttonText="Ir a Campo"
                    onButtonClick={() => navigate("/campo")}
                    buttonVariant="success"
                    buttonIcon={ArrowRight}
                />
            </section>
        </DashboardLayout>
    )
}

export default Admin
