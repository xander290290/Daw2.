import { decodeToken } from './decodeToken.lib.js';

export const TOKEN_KEY = 'token-ligas';

/**
 * Devuelve el token si existe y no ha caducado.
 * Si no, lo borra, avisa y manda al login devolviendo null.
 * @returns {string|null}
 */
export function checkToken() {
    const token = window.sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
        goToLogin('Debes iniciar sesión.');
        return null;
    }

    let decodedToken;
    try {
        decodedToken = decodeToken(token);
    } catch (error) {
        goToLogin('La sesión no es válida.');
        return null;
    }

    // exp viene en SEGUNDOS y Date.now() en MILISEGUNDOS
    if (decodedToken.exp * 1000 < Date.now()) {
        goToLogin('La sesión ha caducado. Vuelve a iniciar sesión.');
        return null;
    }

    return token;
}

function goToLogin(message) {
    window.sessionStorage.removeItem(TOKEN_KEY);
    alert(message);
    window.location = './login.html';
}

/**
 * Pinta el nombre del usuario y prepara el botón de cerrar sesión.
 * @param {string} token
 */
export function setupHeader(token) {
    const { firstname, lastname } = decodeToken(token);
    document.querySelector('#tSpnUser').textContent = `${firstname} ${lastname}`;

    document.querySelector('#tButLogout').addEventListener('click', () => {
        window.sessionStorage.removeItem(TOKEN_KEY);
        window.location = './login.html';
    });
}

/**
 * Lee un parámetro de la URL (?nombre=valor).
 * @param {string} name
 * @returns {string|null}
 */
export function getParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}