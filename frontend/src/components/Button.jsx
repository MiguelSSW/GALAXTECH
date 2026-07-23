function Button({
    text,
    onClick,
    type = "button",
    variant = "primary",
    icon: Icon,
    className = "",
}) {
    return (
        <button
            type={type}
            onClick={onClick}
            className={`button button--${variant} ${className}`.trim()}
        >
            {Icon ? <Icon size={18} strokeWidth={2.2} /> : null}
            <span>{text}</span>
        </button>
    )
}

export default Button
