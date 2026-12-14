export class AuthService {
    /**
     * Valida el usuario y devuelve un token si es correcto. Si no lanza una excepción.
     * @param {string} username Nombre del usuario.
     * @param {string} password Contraseña del usuario.
     * @returns {string} El token generado para el usuario.
     * @throws {Error}
     */
    async validateUser(username, password) {
        const url = 'http://192.168.0.102:7081/api/login_user';

        let response;
        try {
            response = await fetch(url, {
                method: 'post',
                headers: {
                    'content-type': 'application/json',
                    'accept': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
        } catch (error) {
            throw new Error(`Cannot validate user: ${error}`);
        }

        if (!response.ok) {
            throw new Error(`Cannot validate user: [${response.status} ${response.statusText}]`);
        }

        let data;
        try {
            data = await response.json();
        } catch (error) {
            throw new Error(`Cannot validate user: ${error}`);
        }

        if (!data.ok) {
            throw new Error(`Cannot validate user: ${data.message}`);
        }

        return data.accessToken;
    }
}