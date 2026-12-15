'use strict'
import { TOKEN_KEY } from "../lib/session.lib.js"
import { decodeToken } from "../lib/decodeCode.lib.js"
import { obtenerPuertoSalida, getParam, obtenerPuertosLlegada } from "../lib/session.lib.js"
import { openSpinner, closeSpinner } from "../lib/spinner.lib.js"

const token = window.sessionStorage.getItem(TOKEN_KEY)
if (!token) {
    goToLogin('El usuario no ha sido autentificado. Sera redirigido a la pantalla de autentificación de usuarios')
}

const spanUsuario = document.getElementById('tSpnUser')
const [nombre, apellidos] = [decodeToken(token).firstname, decodeToken(token).lastname]
spanUsuario.textContent = `${nombre} ${apellidos}`

try {
    openSpinner();
    const codePort = getParam('portCode')
    const puertoSalida = await obtenerPuertoSalida(token, codePort);
    const nombrePuertoSalida = document.getElementById('tSpnPuertoSalida')
    nombrePuertoSalida.textContent = puertoSalida.result.puerto.nombre

    const divPuertosLlegada = document.getElementById('tDivPuertosLlegada')
    const puertosLlegada = await obtenerPuertosLlegada(token, codePort)
    const objetosPuertos = puertosLlegada.result.puertos
    console.log(objetosPuertos)
} catch (error) {
    alert('Se a producido un error al añadir puertos de llegada: '+error.message)
} finally {
    closeSpinner();
}


