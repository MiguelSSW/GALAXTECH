import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
    ArrowLeft,
    ArrowRight,
    Check,
    ClipboardList,
    PackageCheck,
    SearchCheck,
    Send,
    UserCircle2,
} from "lucide-react"
import Button from "../components/Button"
import DashboardCard from "../components/DashboardCard"
import DashboardLayout from "../components/DashboardLayout"
import ProductTable from "../components/ProductTable"
import {
    actualizarElementoAsignado,
    actualizarEnvioBodega,
    obtenerConsultaElementos,
    obtenerElementosAsignados,
    obtenerElementosBodega,
} from "../services/campoService"
import { filtrarPorTexto } from "../utils/tableFilters"
import { normalizarTextoFormulario } from "../utils/textFormat"
import "../css/InterfazInventarios.css"
import "../css/Productos.css"

const asignadosColumns = [
    { key: "ticket_entrega", header: "Ticket Entrega" },
    { key: "tipo_activo", header: "Tipo Activo" },
    { key: "marca", header: "Marca" },
    { key: "modelo", header: "Modelo" },
    { key: "capacidad_ram", header: "RAM" },
    { key: "capacidad_disco", header: "Disco Duro" },
    { key: "hostname", header: "Hostname" },
    {
        key: "id_solicitante",
        header: "Solicitante",
        render: (item) => item.solicitante_nombre || item.id_solicitante || "-",
    },
    {
        key: "id_usuario",
        header: "Usuario",
        render: (item) => item.usuario_nombre || item.id_usuario || "-",
    },
    { key: "estado_solicitud", header: "Estado Solicitud" },
    { key: "tipo_solicitud", header: "Accion" },
]

const bodegaColumns = [
    { key: "tipo_activo", header: "Tipo Activo" },
    { key: "marca", header: "Marca" },
    { key: "modelo", header: "Modelo" },
    { key: "capacidad_ram", header: "RAM" },
    { key: "capacidad_disco", header: "Disco Duro" },
    { key: "hostname", header: "Hostname" },
    {
        key: "id_solicitante",
        header: "Solicitante",
        render: (item) => item.solicitante_nombre || item.id_solicitante || "-",
    },
    {
        key: "id_usuario",
        header: "Usuario",
        render: (item) => item.usuario_nombre || item.id_usuario || "-",
    },
    { key: "estado_solicitud", header: "Estado Solicitud" },
    { key: "tipo_solicitud", header: "Accion" },
    { key: "observaciones", header: "Observacion" },
]

const consultaColumns = [
    ...asignadosColumns,
    { key: "observaciones", header: "Observaciones" },
]

const bodegaFormColumns = [
    { key: "tipo_activo", header: "Tipo Activo" },
    { key: "marca", header: "Marca" },
    { key: "modelo", header: "Modelo" },
    { key: "capacidad_ram", header: "RAM" },
    { key: "capacidad_disco", header: "Disco Duro" },
    { key: "hostname", header: "Hostname" },
    { key: "estado_solicitud", header: "Estado Solicitud" },
    { key: "observaciones", header: "Observacion" },
]

const menuItems = [
    {
        id: "asignados",
        title: "Elementos asignados",
        text: "Gestiona la entrega de elementos asignados y actualiza hostname y estado.",
        icon: PackageCheck,
        iconVariant: "success",
        buttonText: "Abrir",
    },
    {
        id: "bodega",
        title: "Envio a bodega",
        text: "Consulta elementos entregados y registra su envio a bodega con observacion.",
        icon: Send,
        iconVariant: "primary",
        buttonText: "Abrir",
    },
    {
        id: "consulta",
        title: "Consulta elementos",
        text: "Valida el estado de elementos entregados a usuarios sin modificar informacion.",
        icon: SearchCheck,
        iconVariant: "warning",
        buttonText: "Consultar",
    },
]

const crearFormBodega = (item) => ({
    tipo_activo: item?.tipo_activo || "",
    marca: item?.marca || "",
    modelo: item?.modelo || "",
    capacidad_ram: item?.capacidad_ram || "",
    capacidad_disco: item?.capacidad_disco || "",
    hostname: item?.hostname || "",
    estado_solicitud: "enviar elemento a bodega",
    observacion: item?.observaciones || "",
})

const obtenerValorColumna = (item, column) => {
    if (!item) {
        return ""
    }

    if (column.render) {
        return column.render(item)
    }

    return item[column.key] || ""
}

function TableEditableField({ value, onChange, type = "text", children, ariaLabel }) {
    return (
        <div className="productos-table-field">
            {children || (
                <input
                    aria-label={ariaLabel}
                    type={type}
                    value={value}
                    onChange={(event) => onChange?.(
                        type === "text"
                            ? normalizarTextoFormulario(event.target.value)
                            : event.target.value,
                    )}
                />
            )}
        </div>
    )
}

function InterfazCampo() {
    const navigate = useNavigate()
    const usuario = JSON.parse(localStorage.getItem("usuario") || "{}")
    const [vista, setVista] = useState("menu")
    const [items, setItems] = useState([])
    const [busqueda, setBusqueda] = useState("")
    const [seleccionado, setSeleccionado] = useState(null)
    const [hostname, setHostname] = useState("")
    const [estadoEntrega, setEstadoEntrega] = useState("pendiente")
    const [formBodega, setFormBodega] = useState(crearFormBodega())
    const [error, setError] = useState("")
    const [exito, setExito] = useState("")
    const [cargando, setCargando] = useState(false)

    const handleLogout = () => {
        localStorage.removeItem("usuario")
        navigate("/")
    }

    const cargarVista = async (nuevaVista = vista) => {
        const fetchers = {
            asignados: () => obtenerElementosAsignados(usuario.id_ingeniero),
            bodega: () => obtenerElementosBodega(usuario.id_ingeniero),
            consulta: () => obtenerConsultaElementos(usuario.id_ingeniero),
        }

        if (!fetchers[nuevaVista]) {
            return
        }

        setCargando(true)
        setError("")
        setExito("")

        try {
            const data = await fetchers[nuevaVista]()
            setItems(data)
        } catch (err) {
            setError(err.message)
            setItems([])
        } finally {
            setCargando(false)
        }
    }

    useEffect(() => {
        cargarVista(vista)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [vista])

    const itemsFiltrados = useMemo(
        () => filtrarPorTexto(items, busqueda),
        [busqueda, items],
    )

    const abrirVista = (nuevaVista) => {
        setVista(nuevaVista)
        setBusqueda("")
        setSeleccionado(null)
        setError("")
        setExito("")
    }

    const volverATabla = () => {
        setSeleccionado(null)
        setVista(vista === "asignado-form" ? "asignados" : "bodega")
    }

    const abrirEntrega = (item) => {
        setSeleccionado(item)
        setHostname(item.hostname || "")
        setEstadoEntrega(item.estado_solicitud || "pendiente")
        setVista("asignado-form")
        setError("")
        setExito("")
    }

    const abrirBodega = (item) => {
        setSeleccionado(item)
        setFormBodega(crearFormBodega(item))
        setVista("bodega-form")
        setError("")
        setExito("")
    }

    const guardarEntrega = async (event) => {
        event.preventDefault()

        if (!estadoEntrega.trim()) {
            setError("Estado de solicitud es obligatorio")
            return
        }

        try {
            await actualizarElementoAsignado(seleccionado.id_registro, {
                hostname: hostname.trim(),
                estado_solicitud: estadoEntrega,
            })
            setExito("Cambios guardados correctamente")
            setVista("asignados")
            setSeleccionado(null)
            await cargarVista("asignados")
        } catch (err) {
            setError(err.message)
        }
    }

    const guardarBodega = async (event) => {
        event.preventDefault()
        const faltantes = Object.entries(formBodega)
            .filter(([key, value]) => key !== "hostname" && !String(value).trim())
            .map(([key]) => key)

        if (faltantes.length > 0) {
            setError("Todos los campos son obligatorios")
            return
        }

        try {
            await actualizarEnvioBodega(seleccionado.id_registro, formBodega)
            setExito("Elemento enviado a bodega correctamente")
            setVista("bodega")
            setSeleccionado(null)
            await cargarVista("bodega")
        } catch (err) {
            setError(err.message)
        }
    }

    const renderMenu = () => (
        <section className="interfaz-inventarios__grid">
            {menuItems.map((card) => (
                <DashboardCard
                    key={card.id}
                    title={card.title}
                    text={card.text}
                    icon={card.icon}
                    iconVariant={card.iconVariant}
                    buttonText={card.buttonText}
                    buttonVariant={card.iconVariant}
                    buttonIcon={ArrowRight}
                    onButtonClick={() => abrirVista(card.id)}
                />
            ))}
        </section>
    )

    const renderTabla = ({ title, description, columns, emptyText, action }) => (
        <section className="productos-formulario">
            <ProductTable
                productos={items}
                productosFiltrados={itemsFiltrados}
                busqueda={busqueda}
                onBusquedaChange={setBusqueda}
                title={title}
                description={description}
                searchPlaceholder="Buscar elemento..."
                emptyText={cargando ? "Cargando elementos..." : emptyText}
                rowKey="id_registro"
                columns={columns}
                showNewButton={false}
                showFilterButton={false}
                toolbarActions={[
                    {
                        text: "Volver",
                        icon: ArrowLeft,
                        onClick: () => abrirVista("menu"),
                    },
                ]}
                actions={action ? [
                    {
                        title: "Gestionar elemento",
                        icon: Check,
                        onClick: action,
                    },
                ] : []}
            />
        </section>
    )

    const renderEntregaCell = (column) => {
        if (column.key === "hostname") {
            return (
                <TableEditableField
                    ariaLabel="Hostname"
                    value={hostname}
                    onChange={setHostname}
                />
            )
        }

        if (column.key === "estado_solicitud") {
            return (
                <TableEditableField>
                    <select
                        aria-label="Estado Solicitud"
                        value={estadoEntrega}
                        onChange={(event) => setEstadoEntrega(event.target.value)}
                    >
                        <option value="pendiente">pendiente</option>
                        <option value="entregado">entregado</option>
                    </select>
                </TableEditableField>
            )
        }

        return obtenerValorColumna(seleccionado, column) || "-"
    }

    const renderBodegaCell = (column) => {
        const formKey = column.key === "observaciones" ? "observacion" : column.key

        return (
            <TableEditableField
                ariaLabel={column.header}
                value={formBodega[formKey] || ""}
                onChange={(value) =>
                    setFormBodega((actual) => ({ ...actual, [formKey]: value }))
                }
            />
        )
    }

    const renderEntregaForm = () => (
        <section className="productos-formulario">
            <form className="productos-table-card productos-table-card--editor" onSubmit={guardarEntrega}>
                <div className="productos-table-card__header">
                    <div>
                        <h2>Entrega de elemento</h2>
                        <p>Actualiza el hostname y el estado de la solicitud seleccionada.</p>
                    </div>
                    <div className="productos-table-toolbar">
                        <button className="productos-link-button" type="button" onClick={volverATabla}>
                            <ArrowLeft size={16} strokeWidth={2} />
                            <span>Volver</span>
                        </button>
                    </div>
                </div>

                <div className="table-wrapper">
                    <table className="productos-table productos-table--editor">
                        <thead>
                            <tr>
                                {asignadosColumns.map((column) => (
                                    <th key={column.key}>{column.header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                {asignadosColumns.map((column) => (
                                    <td key={column.key}>{renderEntregaCell(column)}</td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div className="productos-table-footer productos-table-footer--actions">
                    <span>Los cambios se aplicaran al registro seleccionado.</span>
                    <div className="productos-table-form-actions">
                        <Button
                            type="submit"
                            text="Guardar cambios"
                            variant="primary"
                            icon={Check}
                        />
                        <Button
                            text="Cancelar"
                            variant="ghost"
                            icon={ArrowLeft}
                            onClick={volverATabla}
                        />
                    </div>
                </div>
            </form>
        </section>
    )

    const renderBodegaForm = () => (
        <section className="productos-formulario">
            <form className="productos-table-card productos-table-card--editor" onSubmit={guardarBodega}>
                <div className="productos-table-card__header">
                    <div>
                        <h2>Envio a bodega</h2>
                        <p>Registra la informacion del elemento que sera enviado a bodega.</p>
                    </div>
                    <div className="productos-table-toolbar">
                        <button className="productos-link-button" type="button" onClick={volverATabla}>
                            <ArrowLeft size={16} strokeWidth={2} />
                            <span>Volver</span>
                        </button>
                    </div>
                </div>

                <div className="table-wrapper">
                    <table className="productos-table productos-table--editor">
                        <thead>
                            <tr>
                                {bodegaFormColumns.map((column) => (
                                    <th key={column.key}>{column.header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                {bodegaFormColumns.map((column) => (
                                    <td key={column.key}>{renderBodegaCell(column)}</td>
                                ))}
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div className="productos-table-footer productos-table-footer--actions">
                    <span>Los campos del registro se guardaran en la solicitud seleccionada.</span>
                    <div className="productos-table-form-actions">
                        <Button
                            type="submit"
                            text="Guardar cambios"
                            variant="primary"
                            icon={Check}
                        />
                        <Button
                            text="Cancelar"
                            variant="ghost"
                            icon={ArrowLeft}
                            onClick={volverATabla}
                        />
                    </div>
                </div>
            </form>
        </section>
    )

    return (
        <DashboardLayout
            brandSubtitle="Modulo de campo"
            footerText="Sistema GALAXTECH - Interfaz Campo"
            title="Interfaz Campo"
            subtitle="Gestiona entregas, envios a bodega y consultas de elementos."
            userName={usuario.nombre || "Ing. de Campo"}
            userRole={usuario.nivel || "campo"}
            topbarIcon={UserCircle2}
            onLogout={handleLogout}
        >
            {error ? <p className="error-message">{error}</p> : null}
            {exito ? <p className="success-message">{exito}</p> : null}

            {vista === "menu" ? renderMenu() : null}
            {vista === "asignados"
                ? renderTabla({
                    title: "Elementos asignados",
                    description: "Consulta elementos pendientes y registra la entrega.",
                    columns: asignadosColumns,
                    emptyText: "No hay elementos pendientes por entregar",
                    action: abrirEntrega,
                })
                : null}
            {vista === "bodega"
                ? renderTabla({
                    title: "Envio a bodega",
                    description: "Solo se muestran elementos con estado entregado.",
                    columns: bodegaColumns,
                    emptyText: "No hay elementos entregados disponibles para bodega",
                    action: abrirBodega,
                })
                : null}
            {vista === "consulta"
                ? renderTabla({
                    title: "Consulta elementos",
                    description: "Valida el estado de elementos entregados a usuarios.",
                    columns: consultaColumns,
                    emptyText: "No hay elementos registrados para consultar",
                    action: null,
                })
                : null}
            {vista === "asignado-form" ? renderEntregaForm() : null}
            {vista === "bodega-form" ? renderBodegaForm() : null}
        </DashboardLayout>
    )
}

export default InterfazCampo
