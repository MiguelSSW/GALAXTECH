import { useNavigate } from "react-router-dom"
import { ArrowRight, Boxes, HardHat, Home as HomeIcon, Sparkles } from "lucide-react"
import DashboardCard from "../components/DashboardCard"
import DashboardLayout from "../components/DashboardLayout"

function Home() {
    const navigate = useNavigate()
    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}")

    const cards = [
        {
            title: "Inicio",
            text: "Vista principal del sistema con accesos rapidos y resumen operativo.",
            icon: HomeIcon,
            variant: "primary",
            action: () => navigate("/"),
            actionText: "Actualizar vista",
        },
        {
            title: "Inventarios",
            text: "Accede al modulo de inventarios con tema azul y enfoque en trazabilidad.",
            icon: Boxes,
            variant: "primary",
            action: () => navigate("/inventarios"),
            actionText: "Ir a Inventarios",
        },
        {
            title: "Campo",
            text: "Accede al modulo de campo con acentos verdes y seguimiento operativo.",
            icon: HardHat,
            variant: "success",
            action: () => navigate("/campo"),
            actionText: "Ir a Campo",
        },
    ]

    return (
        <DashboardLayout
            brandSubtitle="Centro de control"
            footerText="Sistema GALAXTECH - Inicio"
            title="Bienvenido al centro de control"
            subtitle={`${
                usuario.nombre || "Usuario"
            } puede navegar por los modulos del sistema desde esta vista principal.`}
            userName={usuario.nivel || "usuario"}
            userRole="Sesion activa"
            topbarIcon={Sparkles}
        >
            <section className="card-grid">
                {cards.map((card) => (
                    <DashboardCard
                        key={card.title}
                        title={card.title}
                        text={card.text}
                        icon={card.icon}
                        iconVariant={card.variant}
                        buttonText={card.actionText}
                        onButtonClick={card.action}
                        buttonVariant={card.variant}
                        buttonIcon={ArrowRight}
                    />
                ))}
            </section>
        </DashboardLayout>
    )
}

export default Home
