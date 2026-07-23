import { Component } from "react"

class AppErrorBoundary extends Component {
    constructor(props) {
        super(props)
        this.state = { error: null }
    }

    static getDerivedStateFromError(error) {
        return { error }
    }

    componentDidCatch(error, info) {
        console.error("Error renderizando la aplicacion:", error, info)
    }

    render() {
        if (!this.state.error) {
            return this.props.children
        }

        return (
            <main className="app-error">
                <section className="app-error__panel">
                    <h1>No se pudo cargar este apartado</h1>
                    <p>{this.state.error.message || "Ocurrio un error inesperado en la interfaz."}</p>
                    <button
                        type="button"
                        onClick={() => {
                            localStorage.removeItem("usuario")
                            window.location.href = "/"
                        }}
                    >
                        Volver al inicio
                    </button>
                </section>
            </main>
        )
    }
}

export default AppErrorBoundary
