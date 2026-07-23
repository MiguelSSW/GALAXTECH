import { normalizarTextoFormulario } from "../utils/textFormat"

function Input({
    type = "text",
    label,
    placeholder,
    value,
    onChange,
    name,
    icon: Icon,
    normalizeText = true,
}) {
    return (
        <label className="input-group">
            {label ? <span>{label}</span> : null}
            {Icon ? <Icon size={18} strokeWidth={2} className="input-group__icon" /> : null}
            <input
                className="input-group__field"
                type={type}
                name={name}
                placeholder={placeholder}
                value={value}
                onChange={(event) => {
                    if (!onChange) {
                        return
                    }

                    const siguienteEvento = {
                        ...event,
                        target: {
                            ...event.target,
                            name: event.target.name,
                            value: type === "text" && normalizeText
                                ? normalizarTextoFormulario(event.target.value)
                                : event.target.value,
                        },
                    }
                    onChange(siguienteEvento)
                }}
            />
        </label>
    )
}

export default Input
