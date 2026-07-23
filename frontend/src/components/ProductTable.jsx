import { Eye, Filter, Pencil, Search, Trash2 } from "lucide-react"

const productColumns = [
    {
        key: "id_producto",
        header: "ID Producto",
        render: (producto) => `PROD-${String(producto.id_producto).padStart(4, "0")}`,
    },
    { key: "tipo_activo", header: "Tipo de Activo" },
    { key: "modelo", header: "Modelo" },
    { key: "marca", header: "Marca" },
    {
        key: "capacidad_ram",
        header: "Capacidad RAM",
        render: (producto) => producto.capacidad_ram || "-",
    },
    {
        key: "capacidad_disco",
        header: "Capacidad Disco",
        render: (producto) => producto.capacidad_disco || "-",
    },
    { key: "fecha_recepcion", header: "Fecha de Recepcion" },
]

const getCellValue = (item, column) => {
    if (column.render) {
        return column.render(item)
    }

    return item[column.key] || "-"
}

function ProductTable({
    productos,
    productosFiltrados,
    busqueda,
    onBusquedaChange,
    onNuevoRegistro,
    onEditar,
    onEliminar,
    title = "Tabla de Registro de Productos",
    description = "Consulta y gestion de los productos registrados en el sistema.",
    searchPlaceholder = "Buscar producto...",
    newButtonText = "Nuevo Registro",
    emptyText = "No hay productos registrados",
    rowKey = "id_producto",
    columns = productColumns,
    actions,
    showSearch = true,
    showFilterButton = true,
    showNewButton = true,
    showPagination = true,
    toolbarActions = [],
    onRowClick,
}) {
    const items = productos || []
    const filteredItems = productosFiltrados || items
    const tableActions = actions || [
        {
            title: "Ver producto",
            icon: Eye,
            onClick: onEditar,
        },
        {
            title: "Editar producto",
            icon: Pencil,
            onClick: onEditar,
        },
        {
            title: "Eliminar producto",
            icon: Trash2,
            variant: "danger",
            onClick: onEliminar,
        },
    ]
    const hasActions = tableActions.length > 0
    const colSpan = columns.length + (hasActions ? 1 : 0)

    return (
        <div className="productos-table-card">
            <div className="productos-table-card__header">
                <div>
                    <h2>{title}</h2>
                    {description ? <p>{description}</p> : null}
                </div>
                <div className="productos-table-toolbar">
                    {showSearch ? (
                        <label className="productos-search">
                            <input
                                type="search"
                                value={busqueda}
                                onChange={(event) => onBusquedaChange?.(event.target.value)}
                                placeholder={searchPlaceholder}
                            />
                            <Search size={17} strokeWidth={2} />
                        </label>
                    ) : null}
                    {showFilterButton ? (
                        <button className="productos-filter-button" type="button">
                            <Filter size={16} strokeWidth={2} />
                            <span>Filtros</span>
                        </button>
                    ) : null}
                    {toolbarActions.map((action) => {
                        const Icon = action.icon

                        return (
                            <button
                                className={action.className || "productos-link-button"}
                                type="button"
                                key={action.text}
                                onClick={action.onClick}
                            >
                                {Icon ? <Icon size={16} strokeWidth={2} /> : null}
                                <span>{action.text}</span>
                            </button>
                        )
                    })}
                    {showNewButton ? (
                        <button
                            className="productos-new-button"
                            type="button"
                            onClick={onNuevoRegistro}
                        >
                            <span>+</span>
                            {newButtonText}
                        </button>
                    ) : null}
                </div>
            </div>

            <div className="table-wrapper">
                <table className="productos-table">
                    <thead>
                        <tr>
                            {columns.map((column) => (
                                <th key={column.key}>{column.header}</th>
                            ))}
                            {hasActions ? <th>Acciones</th> : null}
                        </tr>
                    </thead>
                    <tbody>
                        {filteredItems.length === 0 ? (
                            <tr>
                                <td colSpan={colSpan}>{emptyText}</td>
                            </tr>
                        ) : (
                            filteredItems.map((item) => (
                                <tr
                                    key={typeof rowKey === "function" ? rowKey(item) : item[rowKey]}
                                    onClick={onRowClick ? () => onRowClick(item) : undefined}
                                    className={onRowClick ? "productos-table__row--clickable" : undefined}
                                >
                                    {columns.map((column) => (
                                        <td key={column.key}>{getCellValue(item, column)}</td>
                                    ))}
                                    {hasActions ? (
                                        <td>
                                            <div className="productos-table__actions">
                                                {tableActions.map((action) => {
                                                    const Icon = action.icon
                                                    const isDanger = action.variant === "danger"

                                                    return (
                                                        <button
                                                            className={`productos-icon-button ${isDanger ? "productos-icon-button--danger" : ""}`.trim()}
                                                            type="button"
                                                            title={action.title}
                                                            key={action.title}
                                                            onClick={(event) => {
                                                                event.stopPropagation()
                                                                action.onClick(item)
                                                            }}
                                                        >
                                                            <Icon size={15} strokeWidth={2} />
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        </td>
                                    ) : null}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showPagination ? (
                <div className="productos-table-footer">
                    <span>
                        Mostrando {filteredItems.length === 0 ? 0 : 1} a {filteredItems.length} de {items.length} resultados
                    </span>
                    <div className="productos-pagination">
                        <button type="button">{"<"}</button>
                        <button className="is-active" type="button">1</button>
                        <button type="button">2</button>
                        <button type="button">3</button>
                        <button type="button">{">"}</button>
                    </div>
                </div>
            ) : null}
        </div>
    )
}

export default ProductTable
