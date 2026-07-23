import { useNavigate } from "react-router-dom"
import Button from "../components/Button"


function Menu(){
    const navigate = useNavigate()
    const handleInventarios = () => {
        navigate("/interfazinventarios")
    }
    const handleCampo = () => {
        navigate("/interfazcampo")
    }

    return(
        <div>
            <Button onClick={handleInventarios} text="Ir a Inventarios" />
            <Button onClick={handleCampo} text="Ir a Campo" />    
        </div>
    )
}

export default Menu
