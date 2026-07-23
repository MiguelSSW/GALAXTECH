import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import ProtectedRoute from "./components/ProtectedRoute"
import Admin from "./pages/Admin"
import Campo from "./pages/Campo"
import Home from "./pages/Home"
import Inventarios from "./pages/Inventarios"
import InterfazInventarios from "./pages/InterfazInventarios"
import InterfazCampo from "./pages/interfazcampo"
import Productos from "./pages/Productos"
import InventarioTotal from "./pages/InventarioTotal"
import ElementosInventario from "./pages/ElementosInventario"
import RegistroProveedores from "./pages/Registro_Proveedores"
import RegistroSolicitudes from "./pages/Registro_Solicitudes"
import RegistroUsuarios from "./pages/Registro_Usuarios"
import Login from "./pages/Login"

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute allowedRoles={["admin"]}>
                            <Admin />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/inventarios"
                    element={
                        <ProtectedRoute allowedRoles={["inventarios", "admin"]}>
                            <Inventarios />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/interfazinventarios"
                    element={
                        <ProtectedRoute allowedRoles={["inventarios", "admin"]}>
                            <InterfazInventarios />
                        </ProtectedRoute>
                    }
                />

                <Route 
                    path="/productos"
                    element={
                        <ProtectedRoute allowedRoles={["inventarios", "admin"]}>
                            <Productos/>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/inventariototal"
                    element={
                        <ProtectedRoute allowedRoles={["inventarios", "admin"]}>
                            <InventarioTotal />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/elementos-inventario"
                    element={
                        <ProtectedRoute allowedRoles={["inventarios", "admin"]}>
                            <ElementosInventario />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/RegistroSolicitudes"
                    element={
                        <ProtectedRoute allowedRoles={["inventarios", "admin"]}>
                            <RegistroSolicitudes />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/registro-solicitudes"
                    element={
                        <ProtectedRoute allowedRoles={["inventarios", "admin"]}>
                            <RegistroSolicitudes />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/RegistroProveedores"
                    element={
                        <ProtectedRoute allowedRoles={["inventarios", "admin"]}>
                            <RegistroProveedores />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/RegistroUsuarios"
                    element={
                        <ProtectedRoute allowedRoles={["inventarios", "admin"]}>
                            <RegistroUsuarios />
                        </ProtectedRoute>
                    }
                />
               

                <Route
                    path="/campo"
                    element={
                        <ProtectedRoute allowedRoles={["campo", "admin"]}>
                            <Campo />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/interfazcampo"
                    element={
                        <ProtectedRoute allowedRoles={["campo", "admin"]}>
                            <InterfazCampo />
                        </ProtectedRoute>
                    }
                />
                
                <Route
                    path="/home"
                    element={
                        <ProtectedRoute allowedRoles={["admin", "inventarios", "campo"]}>
                            <Home />
                        </ProtectedRoute>
                    }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
