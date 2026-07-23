import { useNavigate } from "react-router-dom"
import { ArrowRight, Boxes, ClipboardList, PackageCheck, UserCircle2 } from "lucide-react"
import DashboardCard from "../components/DashboardCard"
import DashboardLayout from "../components/DashboardLayout"
import "../css/InterfazInventarios.css"

const getUsuario = () => JSON.parse(localStorage.getItem("usuario") || "{}")

const cardItems = [
    {
        id: "productos",
        title: "Productos",
        text: "Consulta, registra y administra los productos del catálogo del sistema.",
        icon: Boxes,
        iconVariant: "primary",
        buttonText: "Ir a Productos",
        buttonVariant: "primary",
        route: "/productos",
    },
    {
        id: "inventario-total",
        title: "Inventario Total",
        text: "Visualiza y gestiona todos los elementos registrados en el inventario.",
        icon: ClipboardList,
        iconVariant: "success",
        buttonText: "Ir a Inventario Total",
        buttonVariant: "success",
        route: "/inventariototal",
    },
    {
        id: "solicitudes",
        title: "Registro de Solicitudes",
        text: "Consulta y administra las solicitudes de asignación de equipos y activos.",
        icon: PackageCheck,
        iconVariant: "warning",
        buttonText: "Ir a Solicitudes",
        buttonVariant: "warning",
        route: "/RegistroSolicitudes",
    },

    {
        id: "proveedores",
        title: "Registro de Proveedores",
        text: "Consulta y administra la información de los proveedores del sistema.",
        icon: PackageCheck,
        iconVariant: "warning",
        buttonText: "Ir a Proveedores",
        buttonVariant: "warning",
        route: "/RegistroProveedores",
    },

    {
        id: "usuarios",
        title: "Registro de Usuarios",
        text: "Consulta y administra la información de los usuarios del sistema.",
        icon: PackageCheck,
        iconVariant: "warning",
        buttonText: "Ir a Usuarios",
        buttonVariant: "warning",
        route: "/RegistroUsuarios",
    },



]

const logout = (navigate) => {
    localStorage.removeItem("usuario")
    navigate("/")
}

function InterfazInventarios() {
    const navigate = useNavigate()
    const usuario = getUsuario()

    return (
        <DashboardLayout
            brandSubtitle="Modulo de inventarios"
            footerText="Sistema GALAXTECH - Interfaz de Inventarios"
            title="Tablas del Sistema"
            subtitle="Selecciona una tabla para consultar y gestionar la información correspondiente."
            userName={usuario.nombre || "Ing. de Inventarios"}
            userRole={usuario.nivel || "inventarios"}
            topbarIcon={UserCircle2}
            onLogout={() => logout(navigate)}
        >
          

            <section className="interfaz-inventarios__grid">
                {cardItems.map((card) => (
                    <DashboardCard
                        key={card.id}
                        title={card.title}
                        text={card.text}
                        icon={card.icon}
                        iconVariant={card.iconVariant}
                        buttonText={card.buttonText}
                        buttonVariant={card.buttonVariant}
                        buttonIcon={ArrowRight}
                        onButtonClick={() => navigate(card.route)}
                    />
                ))}
            </section>
        </DashboardLayout>
    )
}

export default InterfazInventarios
