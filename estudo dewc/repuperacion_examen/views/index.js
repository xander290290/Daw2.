'use strict'
import { AuthService } from "../services/auth.service.js"
import { openSpinner, closeSpinner } from "../lib/spinner.lib.js"
import { TOKEN_KEY } from "../lib/session.lib.js"

const botonEnviar = document.getElementById('tButEnviar')
window.sessionStorage.removeItem(TOKEN_KEY)

botonEnviar.addEventListener('click', validarUsuario)

async function validarUsuario() {
    const nombre = document.getElementById('tInpName');
    const contraseña = document.getElementById('tInpPwd');
    try {
        openSpinner();
        const token = await AuthService(nombre.value, contraseña.value);
        window.sessionStorage.setItem(TOKEN_KEY, token)
        window.location = './elegir-puerto-salida.html'
    } catch (error) {
        alert('No se ha podido autentificar al usaurio: ' + error.message)
    } finally {
        closeSpinner();
    }
}
