'use strict'
export class LigasService {
    static URL_BASE = 'http://localhost:7092/api/';

    async getLigas(token) {
        const url = LigasService.URL_BASE + 'ligas';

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

        return data.ligas;
    }

    async getLiga(token, ligaCode) {
        const url = LigasService.URL_BASE + 'liga/' + ligaCode;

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

        return data.liga;
    }

    async getCodigosEquipos(token, ligaCode) {
        const url = LigasService.URL_BASE + 'liga/' + ligaCode + '/equipos';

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
            throw new Error(`Cannot retrieve equipos: ${error}`);
        }

        if (!response.ok) {
            throw new Error(`Cannot retrieve equipos: [${response.status} ${response.statusText}]`);
        }

        let data;
        try {
            data = await response.json();
        } catch (error) {
            throw new Error(`Cannot retrieve equipos: ${error}`);
        }

        if (!data.ok) {
            throw new Error(`Cannot retrieve equipos: ${data.message}`);
        }

        return data.equipos;
    }

    /** @returns {Promise<{code, liga, name, city, stadium, founded, coach, description}>} */
    async getEquipo(token, equipoCode) {
        const url = LigasService.URL_BASE + 'equipo/' + equipoCode;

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
            throw new Error(`Cannot retrieve equipo: ${error}`);
        }

        if (!response.ok) {
            throw new Error(`Cannot retrieve equipo: [${response.status} ${response.statusText}]`);
        }

        let data;
        try {
            data = await response.json();
        } catch (error) {
            throw new Error(`Cannot retrieve equipo: ${error}`);
        }

        if (!data.ok) {
            throw new Error(`Cannot retrieve equipo: ${data.message}`);
        }

        return data.equipo;
    }

    /** @returns {Promise<Array<{id, dorsal, name, position, age}>>} */
    async getJugadores(token, equipoCode) {
        const url = LigasService.URL_BASE + 'equipo/' + equipoCode + '/jugadores';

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
            throw new Error(`Cannot retrieve jugadores: ${error}`);
        }

        if (!response.ok) {
            throw new Error(`Cannot retrieve jugadores: [${response.status} ${response.statusText}]`);
        }

        let data;
        try {
            data = await response.json();
        } catch (error) {
            throw new Error(`Cannot retrieve jugadores: ${error}`);
        }

        if (!data.ok) {
            throw new Error(`Cannot retrieve jugadores: ${data.message}`);
        }

        return data.jugadores;
    }
}