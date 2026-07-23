import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Lock, Orbit, User } from "lucide-react"
import Button from "../components/Button"
import Input from "../components/Input"

function Login() {
    const [IDingeniero, setIDIngeniero] = useState("")
    const [password, setPassword] = useState("")
    const [error, sentError] = useState("")
    const navigate = useNavigate()

    const handleLogin = async (event) => {
        event.preventDefault()

        if (!IDingeniero || !password) {
            sentError("Todos los campos son obligatorios")
            return
        }

        try {
            sentError("")

            const response = await fetch("http://127.0.0.1:8000/login", {
                method: "POST",
                headers: {
                    "content-Type": "application/json",
                },
                body: JSON.stringify({
                    id_ingeniero: IDingeniero,
                    password: password,
                }),
            })

            if (!response.ok) {
                sentError("Credenciales incorrectas")
                return
            }

            const data = await response.json()
            localStorage.setItem("usuario", JSON.stringify(data))

            if (data.nivel === "admin") {
                navigate("/admin")
                return
            }

            if (data.nivel === "inventarios") {
                navigate("/inventarios")
                return
            }

            if (data.nivel === "campo") {
                navigate("/campo")
                return
            }

            navigate("/home")
        } catch (loginError) {
            console.error("Error de conexion:", loginError)
            sentError("No fue posible conectar con el servidor")
        }
    }

    return (
        <main className="login-page">
            <section className="login-panel">
                <div className="login-visual">
                    <div className="login-visual__badge">
                        <div className="brand-mark">
                            <Orbit size={22} />
                        </div>
                        <div className="brand-text">
                            <strong>GALAXTECH</strong>
                            <span>Tecnologia que conecta el futuro</span>
                        </div>
                    </div>

                    <div className="login-visual__copy">
                        <h1>Control inteligente para cada operacion.</h1>
                        <p>
                            Accede al sistema y administra inventarios, actividades de
                            campo y decisiones operativas desde una misma plataforma.
                        </p>
                    </div>
                </div>

                <div className="login-card">
                    <div className="login-card__content">
                        <div className="login-card__header">
                            <div className="login-card__logo">
                                <Orbit size={38} />
                            </div>
                            <h2 className="login-card__title">iniciar sesion</h2>
                            <p className="login-card__subtitle">
                                Usa tus credenciales para ingresar al panel de GALAXTECH.
                            </p>
                        </div>

                        <form className="login-form" onSubmit={handleLogin}>
                            <Input
                                type="text"
                                name="id_ingeniero"
                                placeholder="Usuario"
                                value={IDingeniero}
                                onChange={(event) => setIDIngeniero(event.target.value)}
                                icon={User}
                                normalizeText={false}
                            />

                            <Input
                                type="password"
                                name="password"
                                placeholder="Contrasena"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                icon={Lock}
                            />

                            <Button text="Ingresar" type="submit" variant="primary" />
                        </form>

                        {error ? <p className="error-message">{error}</p> : null}
                    </div>
                </div>
            </section>
        </main>
    )
}

export default Login
