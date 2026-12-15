'use strict'
import { decodeToken } from "../lib/decodeCode.lib.js"
import { TOKEN_KEY, obtenerPuertosSalida, obtenerPuertoSalida, goToLogin } from "../lib/session.lib.js"
import { closeSpinner, openSpinner } from "../lib/spinner.lib.js"

const token = window.sessionStorage.getItem(TOKEN_KEY)
if (!token) {
    goToLogin('El usuario no ha sido autentificado. Sera redirigido a la pantalla de autentificación de usuarios')
}

const spanUsuario = document.getElementById('tSpnUser')
const [nombre, apellidos] = [decodeToken(token).firstname, decodeToken(token).lastname]
spanUsuario.textContent = `${nombre} ${apellidos}`

try {
    openSpinner();
    const objetosPuertos = await obtenerPuertosSalida(token)
    const divPuertos = document.getElementById('tDivPuertos')
    objetosPuertos.forEach(puerto => {
        const nInput = document.createElement('input')
        nInput.setAttribute('type', 'radio')
        nInput.setAttribute('name', 'puerto')
        nInput.setAttribute('value', puerto.uuid)
        divPuertos.appendChild(nInput)

        const nLabel = document.createElement('label')
        nLabel.setAttribute('for', 'puerto')
        nLabel.textContent = puerto.nombre
        divPuertos.appendChild(nLabel)
    });

    
    divPuertos.addEventListener('change', añadirDescripcionPuerto)
    const botonPuerto = document.getElementById('tButElegirPuerto')
    botonPuerto.addEventListener('click', verPuertoSeleccionado)


} catch (error) {
    alert('No se han podido recuperar los purtos.'+error.message)
} finally {
    closeSpinner();
}

async function añadirDescripcionPuerto (e){
    const uuidPuerto = e.target.value
    window.sessionStorage.setItem('puerto-salida',uuidPuerto)
    const token = window.sessionStorage.getItem(TOKEN_KEY)
    const puerto = await obtenerPuertoSalida(token, uuidPuerto);
    const descripcion = await puerto.result.puerto.reseñaCiudad

    const PDescripcion = document.getElementById('tPDescripcion')
    alert(descripcion)

    const botonPuerto = document.getElementById('tButElegirPuerto')
    botonPuerto.disabled = false
    botonPuerto.innerText = `Ir a seleccionar el puerto de destino con salida desde ${puerto.result.puerto.nombre}`
}

function verPuertoSeleccionado() {
    window.location = `./elegir-puerto-llegada.html?portCode=${window.sessionStorage.getItem('puerto-salida')}`
}










