export const capitalizarPalabras = (valor) =>
    String(valor || "").replace(/(^|\s)(\S)/g, (coincidencia, espacio, letra) =>
        `${espacio}${letra.toUpperCase()}`,
    )

export const normalizarTextoFormulario = (valor) => capitalizarPalabras(valor)
