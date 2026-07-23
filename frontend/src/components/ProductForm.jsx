import { createElement } from "react"
import {
    Box,
    CalendarDays,
    CircleX,
    HardDrive,
    List,
    MemoryStick,
    Package,
    Save,
    ShieldCheck,
    Tag,
} from "lucide-react"
import Button from "./Button"
import FormDateField from "./FormDateField"
import FormCreatableSelect from "./FormCreatableSelect"

const renderFormField = (field) => {
    if (field.render) {
        return field.render(field)
    }

    if (field.type === "date") {
        return (
            <FormDateField
                key={field.name}
                name={field.name}
                label={field.label}
                value={field.value}
                onChange={field.onChange}
                icon={field.icon}
            />
        )
    }

    return (
        <FormCreatableSelect
            key={field.name}
            label={field.label}
            icon={field.icon}
            options={field.options}
            value={field.value}
            onChange={field.onChange}
            onCreateOption={field.onCreateOption}
            placeholder={field.placeholder}
            allowCreate={field.allowCreate}
        />
    )
}

function ProductForm({
    productoEditando,
    valores = {},
    opciones = {},
    seleccionados = {},
    acciones = {},
    mensajes = {},
    title,
    editTitle,
    description = "Completa la informacion del producto que deseas registrar en el sistema.",
    icon,
    fields,
    actionButtons,
}) {
    const defaultFields = [
        {
            name: "tipo_activo",
            label: "Tipo de Activo *",
            icon: Tag,
            options: opciones.tipoActivo || [],
            value: seleccionados.tipoActivo,
            onChange: (opcion) => acciones.setTipoActivo(opcion?.value || ""),
            onCreateOption: acciones.setTipoActivo,
            placeholder: "Seleccionar o escribir tipo",
        },
        {
            name: "modelo",
            label: "Modelo *",
            icon: Box,
            options: opciones.modelo || [],
            value: seleccionados.modelo,
            onChange: acciones.onModeloChange,
            onCreateOption: acciones.setModelo,
            placeholder: "Seleccionar o escribir modelo",
        },
        {
            name: "marca",
            label: "Marca *",
            icon: ShieldCheck,
            options: opciones.marca || [],
            value: seleccionados.marca,
            onChange: (opcion) => acciones.setMarca(opcion?.value || ""),
            onCreateOption: acciones.setMarca,
            placeholder: "Seleccionar o escribir marca",
        },
        {
            name: "capacidad_ram",
            label: "RAM *",
            icon: MemoryStick,
            options: opciones.ram || [],
            value: seleccionados.ram,
            onChange: (opcion) => acciones.setCapacidadRam(opcion?.value || ""),
            onCreateOption: acciones.setCapacidadRam,
            placeholder: "Seleccionar o escribir RAM",
        },
        {
            name: "capacidad_disco",
            label: "Capacidad Disco *",
            icon: HardDrive,
            options: opciones.disco || [],
            value: seleccionados.disco,
            onChange: (opcion) => acciones.setCapacidadDisco(opcion?.value || ""),
            onCreateOption: acciones.setCapacidadDisco,
            placeholder: "Seleccionar o escribir disco",
        },
        {
            type: "date",
            name: "fecha_recepcion",
            label: "Fecha de Recepcion *",
            icon: CalendarDays,
            value: valores.fechaRecepcion,
            onChange: acciones.setFechaRecepcion,
        },
    ]

    const formFields = fields || defaultFields
    const buttons = actionButtons || [
        {
            type: "button",
            text: productoEditando ? "Cancelar edicion" : "Cancelar",
            variant: "ghost",
            icon: CircleX,
            onClick: acciones.onLimpiar,
        },
        {
            type: "submit",
            text: productoEditando ? "Actualizar Producto" : "Guardar Producto",
            variant: "primary",
            icon: Save,
        },
        {
            type: "button",
            text: "Productos Anadidos",
            variant: "ghost",
            icon: List,
            onClick: acciones.onMostrarBandeja,
        },
    ]
    const currentTitle = productoEditando
        ? editTitle || `Editando producto #${productoEditando.id_producto}`
        : title || "Informacion del Producto"
    const HeaderIcon = icon || Package

    return (
        <div className="productos-card">
            <div className="productos-card__header">
                <div className="productos-card__title">
                    <div className="productos-card__icon">
                        {createElement(HeaderIcon, { size: 30, strokeWidth: 2 })}
                    </div>
                    <div>
                        <h2>{currentTitle}</h2>
                    </div>
                </div>
                {description ? <p>{description}</p> : null}
            </div>

            <form className="productos-grid" onSubmit={acciones.onSubmit}>
                {formFields.map(renderFormField)}

                <div className="productos-actions">
                    {buttons.map((button) => (
                        <Button
                            key={button.text}
                            type={button.type}
                            text={button.text}
                            variant={button.variant}
                            icon={button.icon}
                            onClick={button.onClick}
                            className={button.className}
                        />
                    ))}
                </div>
            </form>

            {mensajes.error ? <p className="error-message">{mensajes.error}</p> : null}
            {mensajes.exito ? <p className="success-message">{mensajes.exito}</p> : null}
        </div>
    )
}

export default ProductForm
