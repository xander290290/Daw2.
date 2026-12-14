const token = window.sessionStorage.getItem('tokenSession')
if (!token) {
    window.location = './index.html'
}
const des = decodeToken(token)
const nNombre = document.createElement('p')
nNombre.textContent = `${des['firstname']} ${des['lastname']}`
const nIdentidad = document.getElementById('nombreCompleto')
nIdentidad.appendChild(nNombre)

const cajaPartidos = document.getElementById('partidos')
const partidos = obtenerPartidos(token)
for (let partido in partidos){
    console.log(partido)
    const nOption = document.createElement('option')
    nOption.setAttribute('value', partido['nombreCorto'])
    nOption.textContent = partido['nombreLargo']
    cajaPartidos.appendChild(nOption)
}

cajaPartidos.addEventListener('change', function (e) {
    const padre = e.target
    const id = padre.value
    const caja = document.getElementById('reseña')
    caja.textContent = `RESEÑA:`
})



async function obtenerPartidos(token) {
    const url = 'http://192.168.2.169:3002/api/partidos';

    // Comprueba si el servidor está encendido
    let response;
    try {
        const headers = new Headers();
        headers.append('Authorization', `Bearer ${token}`);
        headers.append('Content-Type', 'application/x-www-form-urlencoded');

        response = await fetch(url, {
            method: 'get',
            headers
        });
    } catch (error) {
        throw new Error(`Cannot retrieve series: ${error}`);
    }

    // Comprueba si el fetch fue correcto
    if (!response.ok) {
        throw new Error(`Cannot retrieve series: [${response.status} ${response.statusText}]`);
    }

    // Comprueba si estoy recibiendo JSON
    let data;
    try {
        data = await response.json();
    } catch (error) {
        throw new Error(`Cannot retrieve series: ${error}`);
    }

    // Comprueba si el data es correcto
    if (!data.ok) {
        throw new Error(`Cannot retrieve series: ${data.message}`);
    }
    return data['resultado']['partidos'];
}


function decodeToken(token) {
    const parseJwt = token => {
        try {
            return JSON.parse(atob(token.split('.')[1]));
        } catch (error) {
            throw new Error(`Problem decoding token "${token}": ${error.message}.`);
        }
    }
    const tokenDecodificado = parseJwt(token);
    return tokenDecodificado;
}

