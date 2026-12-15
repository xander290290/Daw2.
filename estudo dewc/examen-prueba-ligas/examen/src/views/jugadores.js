'use strict';
import { closeSpinner, openSpinner } from '../lib/spinner.lib.js';
import { checkToken, getParam, setupHeader } from '../lib/session.lib.js';
import { LigasService } from '../services/ligas.service.js';

const FAVORITES_KEY = 'favoritos-ligas';

const token = checkToken();
if (token) {
    setupHeader(token);
    await setup(token);
}

async function setup(token) {
    const equipoCode = getParam('equipo');
    if (!equipoCode) {
        alert('No se ha indicado ningun equipo.');
        window.location = './index.html';
        return;
    }

    const volverHandler = () => {
        window.location = './index.html';
    };
    const volverButton = document.querySelector('#tButVolver');
    volverButton.addEventListener('click', volverHandler);

    const positionSelect = document.querySelector('#tSelPosicion');
    positionSelect.addEventListener('change', () => renderJugadores(jugadores, positionSelect.value));

    let jugadores = [];
    const service = new LigasService();

    try {
        openSpinner();

        const [equipo, plantilla] = await Promise.all([
            service.getEquipo(token, equipoCode),
            service.getJugadores(token, equipoCode),
        ]);

        jugadores = plantilla;
        document.querySelector('#tH2Equipo').textContent = `Plantilla de ${equipo.name}`;
        volverButton.removeEventListener('click', volverHandler);
        volverButton.addEventListener('click', () => {
            window.location = `./equipos.html?liga=${equipo.liga}`;
        });

        renderJugadores(jugadores, positionSelect.value);
    } catch (error) {
        alert('Hay un problema:\n' + error.message + '\nRefresque la pagina.');
    } finally {
        closeSpinner();
    }
}

function renderJugadores(jugadores, posicion) {
    const tbody = document.querySelector('#tTabJugadores tbody');
    tbody.innerHTML = '';

    const mostrados = posicion
        ? jugadores.filter(jugador => jugador.position === posicion)
        : jugadores;

    [...mostrados]
        .sort((a, b) => a.dorsal - b.dorsal)
        .forEach(jugador => {
            const row = document.createElement('tr');
            const favorites = getFavorites();
            const favorite = favorites.has(jugador.id);
            if (favorite) {
                row.classList.add('favorito');
            }

            const dorsal = document.createElement('td');
            dorsal.textContent = jugador.dorsal;

            const name = document.createElement('td');
            name.textContent = jugador.name;

            const position = document.createElement('td');
            position.textContent = jugador.position;

            const age = document.createElement('td');
            age.textContent = jugador.age;

            const favoriteCell = document.createElement('td');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = favorite;
            checkbox.setAttribute('aria-label', `Marcar a ${jugador.name} como favorito`);
            checkbox.addEventListener('change', () => {
                toggleFavorite(jugador.id);
                row.classList.toggle('favorito', checkbox.checked);
            });
            favoriteCell.appendChild(checkbox);

            row.append(dorsal, name, position, age, favoriteCell);
            tbody.appendChild(row);
        });

    document.querySelector('#tSpnTotal').textContent = mostrados.length;
}

function getFavorites() {
    try {
        return new Set(JSON.parse(window.sessionStorage.getItem(FAVORITES_KEY) || '[]'));
    } catch {
        return new Set();
    }
}

function toggleFavorite(jugadorId) {
    const favorites = getFavorites();
    if (favorites.has(jugadorId)) {
        favorites.delete(jugadorId);
    } else {
        favorites.add(jugadorId);
    }
    window.sessionStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
}
