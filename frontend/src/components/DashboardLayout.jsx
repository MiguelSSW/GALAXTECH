import { Home, LogOut, Orbit } from "lucide-react"
import Button from "./Button"

function DashboardLayout({
    brandSubtitle,
    footerText,
    title,
    subtitle,
    userName,
    userRole,
    topbarIcon,
    onLogout,
    children,
}) {
    const TopbarIcon = topbarIcon
    return (
        <main className="dashboard">
            <aside className="sidebar">
                <div className="sidebar__top">
                    <div className="sidebar__brand">
                        <div className="brand-mark">
                            <Orbit size={20} />
                        </div>
                        <div>
                            <strong>GALAXTECH</strong>
                            <span>{brandSubtitle}</span>
                        </div>
                    </div>

                    <nav className="sidebar__nav">
                        <button className="nav-link nav-link--active" type="button">
                            <Home size={18} />
                            <span>Inicio</span>
                        </button>
                    </nav>
                </div>

                <div className="sidebar__bottom">
                    {onLogout ? (
                        <Button
                            text="Cerrar sesion"
                            onClick={onLogout}
                            variant="ghost"
                            icon={LogOut}
                            className="sidebar__logout"
                        />
                    ) : null}
                    <p className="sidebar__footer">{footerText}</p>
                </div>
            </aside>

            <section className="dashboard-main">
                <header className="topbar">
                    <div className="topbar__title">
                        <h1>{title}</h1>
                        <p>{subtitle}</p>
                    </div>

                    <div className="topbar__user">
                        <TopbarIcon size={22} />
                        <div>
                            <strong>{userName}</strong>
                            <span>{userRole}</span>
                        </div>
                    </div>
                </header>

                <div className="dashboard-content">{children}</div>

                <footer className="dashboard-footer">{footerText}</footer>
            </section>
        </main>
    )
}

export default DashboardLayout
