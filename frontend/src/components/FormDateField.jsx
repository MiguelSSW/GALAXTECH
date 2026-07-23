import { CalendarDays } from "lucide-react"

function FormDateField({ name, label, value, onChange, icon: Icon = CalendarDays }) {
    return (
        <label className="input-group">
            <span>{label}</span>
            <div className="date-field">
                {Icon ? <Icon className="date-field__icon" size={20} strokeWidth={2} /> : null}
                <input
                    className="input-group__field"
                    type="date"
                    name={name}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                />
            </div>
        </label>
    )
}

export default FormDateField
