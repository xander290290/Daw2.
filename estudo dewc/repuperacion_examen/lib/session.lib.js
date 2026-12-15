'use strict'
export const TOKEN_KEY = 'crucero_token'

export function goToLogin(message) {
    alert(message)
    window.location = './index.html'
}

export async function obtenerPuertosSalida(token) {
    const url = 'http://192.168.0.102:3002/api/cruceros/puertos';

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

    return data.result.puertos;
}

export async function obtenerPuertoSalida(token, codePuerto) {
    const url = 'http://192.168.0.102:3002/api/cruceros/puerto/' + codePuerto;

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

    return data;
}

export async function obtenerPuertosLlegada (token, codePuertoSalida) {
    const url = 'http://192.168.0.102:3002/api/cruceros/puerto-salida/' + codePuertoSalida + '/puertos-llegada';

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

    return data;
}

export function getParam (parametro) {
    const params = new URLSearchParams(window.location.search);
    return params.get(parametro);
}