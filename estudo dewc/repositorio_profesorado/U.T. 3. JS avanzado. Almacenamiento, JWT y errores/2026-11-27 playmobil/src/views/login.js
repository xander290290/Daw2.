import { closeSpinner, openSpinner } from "../lib/spinner.lib.js";
import { AuthService } from "../services/auth-service.js";

if (window.localStorage.getItem('token-playmobil')) {
    window.localStorage.removeItem('token-playmobil');
}

tFrmLogin.addEventListener('submit', async e => {
    //compobar la contraseña y si no es correcta no hacemos el submit
    e.preventDefault();

    const username = tTxtUsername.value;
    const password = tPwdPassword.value;

    try {
        openSpinner();
        const service = new AuthService();
        const token = await service.validateUser(username, password);
        window.localStorage.setItem('token-playmobil', token);
        window.location.href = './index.html';
    } catch (error) {
        alert('Hay un problema con el login: ' + error.message);
    } finally {
        closeSpinner();
    }
});
