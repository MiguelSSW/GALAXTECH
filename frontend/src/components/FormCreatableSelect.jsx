import { useState } from "react"
import CreatableSelect from "react-select/creatable"
import { normalizarTextoFormulario } from "../utils/textFormat"

const menuPortalStyles = {
    menuPortal: (base) => ({
        ...base,
        zIndex: 9999,
    }),
}

function FormCreatableSelect({
    label,
    options,
    value,
    onChange,
    onCreateOption,
    placeholder,
    allowCreate = true,
    icon: Icon,
}) {
    const [inputValue, setInputValue] = useState("")
    const menuPortalTarget = typeof document === "undefined" ? undefined : document.body
    const guardarTextoEscrito = () => {
        const texto = normalizarTextoFormulario(inputValue.trim())

        if (allowCreate && texto && onCreateOption) {
            onCreateOption(texto)
            setInputValue("")
        }
    }

    return (
        <label className="input-group">
            <span>{label}</span>
            <div className={Icon ? "select-field select-field--with-icon" : "select-field"}>
                {Icon ? <Icon className="select-field__icon" size={20} strokeWidth={2} /> : null}
                <CreatableSelect
                    className="tipo-activo-select"
                    classNamePrefix="tipo-activo-select"
                    isClearable
                    options={options}
                    value={value}
                    inputValue={inputValue}
                    onChange={onChange}
                    onInputChange={(nuevoValor, actionMeta) => {
                        if (actionMeta.action === "input-change") {
                            const texto = normalizarTextoFormulario(nuevoValor)
                            setInputValue(texto)

                            if (allowCreate && onCreateOption) {
                                onCreateOption(texto)
                            }
                        }
                    }}
                    onCreateOption={
                        allowCreate && onCreateOption
                            ? (texto) => onCreateOption(normalizarTextoFormulario(texto))
                            : undefined
                    }
                    onBlur={guardarTextoEscrito}
                    isValidNewOption={allowCreate ? undefined : () => false}
                    placeholder={placeholder}
                    formatCreateLabel={(valor) => `Crear "${valor}"`}
                    noOptionsMessage={() => "Sin opciones"}
                    menuPlacement="bottom"
                    menuPosition="fixed"
                    menuPortalTarget={menuPortalTarget}
                    menuShouldScrollIntoView={false}
                    styles={menuPortalStyles}
                />
            </div>
        </label>
    )
}

export default FormCreatableSelect
