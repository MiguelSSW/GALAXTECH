function useCrudActions({
    lista,
    formulario,
    idKey,
    editingItem,
    setShowTable,
    createItem,
    updateItem,
    deleteItem,
    getPayload,
    validatePayload,
    messages,
}) {
    const editarItem = (item) => {
        formulario.acciones.cargarParaEditar(item)
        lista.limpiarMensajes()
        setShowTable(false)
    }

    const eliminarItem = async (item) => {
        const confirmar = window.confirm(messages.confirmDelete(item))

        if (!confirmar) {
            return
        }

        try {
            lista.limpiarMensajes()
            await deleteItem(item[idKey])
            lista.setExito(messages.deleteSuccess)

            if (editingItem?.[idKey] === item[idKey]) {
                formulario.acciones.limpiarFormulario()
            }

            lista.cargarItems()
        } catch (err) {
            lista.setError(err.message || messages.deleteError)
        }
    }

    const guardarItem = async (event) => {
        event.preventDefault()
        lista.limpiarMensajes()

        const payload = getPayload()

        const validationResult = validatePayload(payload)

        if (validationResult !== true) {
            lista.setError(
                typeof validationResult === "string"
                    ? validationResult
                    : messages.requiredFields,
            )
            return
        }

        try {
            if (editingItem) {
                await updateItem(editingItem[idKey], payload)
                lista.setExito(messages.updateSuccess)
            } else {
                await createItem(payload)
                lista.setExito(messages.createSuccess)
            }

            formulario.acciones.limpiarFormulario()
            lista.cargarItems()
            setShowTable(true)
        } catch (err) {
            lista.setError(err.message || messages.saveError)
        }
    }

    return {
        editarItem,
        eliminarItem,
        guardarItem,
    }
}

export default useCrudActions
