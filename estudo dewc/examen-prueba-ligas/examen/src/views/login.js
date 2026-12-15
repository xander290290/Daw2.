"use strict";
import {openSpinner, closeSpinner} from '../lib/spinner.lib.js'
import {TOKEN_KEY} from '../lib/session.lib.js'
import { AuthService } from '../services/authService.service.js';

window.sessionStorage.removeItem('token-ligas');

const form = document.getElementById('tFrmLogin');

form.addEventListener('submit', async e => {
    e.preventDefault();

    const usernameSinTrim = document.getElementById('tTxtUsername').value;
    const username = usernameSinTrim.trim();
    const password = document.getElementById('tPwdPassword').value;
    const nError = document.getElementById('tDivError');
    nError.textContent = '';

    try {
        openSpinner()
        const token = await new AuthService().validateUser(username, password);
        window.sessionStorage.setItem(TOKEN_KEY, token);
        window.location = './index.html'
    } catch (error) {
        nError.textContent = 'No se ha podido iniciar sesión ' + error.message;
    } finally {
        closeSpinner();
    }
})