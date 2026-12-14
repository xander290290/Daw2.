import { decodeToken } from '../lib/decode-token.lib.js';

showUser();

function showUser() {
    const token = window.localStorage.getItem('token-playmobil');
    const decodedToken = decodeToken(token);
    tDivUser.textContent = `${decodedToken.firstname} ${decodedToken.lastname}`;
    tButLogin.textContent = 'Cerrar sesión';
}