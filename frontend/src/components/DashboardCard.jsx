import Button from "./Button"

function DashboardCard({
    title,
    text,
    icon,
    iconVariant = "primary",
    buttonText,
    onButtonClick,
    buttonVariant = "primary",
    buttonIcon,
    compact = false,
}) {
    const Icon = icon
    const cardClassName = compact
        ? "dashboard-card dashboard-card--compact"
        : "dashboard-card"

    const iconClassName =
        iconVariant === "success"
            ? "dashboard-card__icon dashboard-card__icon--success"
            : "dashboard-card__icon dashboard-card__icon--primary"

    return (
        <article className={cardClassName}>
            <div className={iconClassName}>
                <Icon size={28} />
            </div>
            <div>
                <h2 className="dashboard-card__title">{title}</h2>
                <p className="dashboard-card__text">{text}</p>
            </div>
            <Button
                text={buttonText}
                onClick={onButtonClick}
                variant={buttonVariant}
                icon={buttonIcon}
            />
        </article>
    )
}

export default DashboardCard
