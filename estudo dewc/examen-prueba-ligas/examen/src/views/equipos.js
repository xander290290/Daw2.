'use strict';
import { closeSpinner, openSpinner } from '../lib/spinner.lib.js';
import { checkToken, getParam, setupHeader } from '../lib/session.lib.js';
import { LigasService } from '../services/ligas.service.js';

/** Equipos ya descargados, por código, para no volver a pedirlos al cambiar el select */
const equiposPorCodigo = new Map();

const token = checkToken();
if (token) {
    setupHeader(token);
    await setup(token);
}

async function setup(token) {
    document.querySelector('#tButVolver').addEventListener('click', () => {
        window.location = './index.html';
    });

    const ligaCode = getParam('liga');
    if (!ligaCode) {
        alert('No se ha indicado ninguna liga.');
        window.location = './index.html';
        return;
    }

    const service = new LigasService();
    try {
        openSpinner();

        // 1) Liga y códigos de sus equipos a la vez
        const [liga, codigos] = await Promise.all([
            service.getLiga(token, ligaCode),
            service.getCodigosEquipos(token, ligaCode),
        ]);

        // 2) El detalle de todos los equipos a la vez
        const equipos = await Promise.all(codigos.map(codigo => service.getEquipo(token, codigo)));

        document.querySelector('#tH2Liga').textContent = `Equipos de la ${liga.name}`;
        renderEquipos(equipos);
    } catch (error) {
        alert('Hay un problema:\n' + error.message + '\nRefresque la página.');
    } finally {
        closeSpinner();
    }

    document.querySelector('#tSelEquipos').addEventListener('change', showEquipo);

    document.querySelector('#tButJugadores').addEventListener('click', () => {
        const equipoCode = document.querySelector('#tSelEquipos').value;
        window.location = `./jugadores.html?equipo=${equipoCode}`;
    });
}

function renderEquipos(equipos) {
    const nSelect = document.querySelector('#tSelEquipos');
    nSelect.innerHTML = '<option value="">-- Elija un equipo --</option>';

    // Ordenados alfabéticamente
    [...equipos]
        .sort((a, b) => a.name.localeCompare(b.name))
        .forEach(equipo => {
            equiposPorCodigo.set(equipo.code, equipo);

            const nOption = nSelect.appendChild(document.createElement('option'));
            nOption.value = equipo.code;
            nOption.textContent = equipo.name;
        });
}

function showEquipo(e) {
    const nResumen = document.querySelector('#tDivResumen');
    const nButton = document.querySelector('#tButJugadores');
    const equipo = equiposPorCodigo.get(e.target.value);

    if (!equipo) {
        nResumen.textContent = 'Seleccione un equipo para ver su resumen.';
        nButton.textContent = 'Ver jugadores';
        nButton.disabled = true;
        return;
    }

    nResumen.innerHTML = `
        <h3>${equipo.name}</h3>
        <p><strong>Ciudad:</strong> ${equipo.city}</p>
        <p><strong>Estadio:</strong> ${equipo.stadium}</p>
        <p><strong>Fundado en:</strong> ${equipo.founded}</p>
        <p><strong>Entrenador/a:</strong> ${equipo.coach}</p>
        <p>${equipo.description}</p>
    `;
    nButton.textContent = `Ver jugadores de ${equipo.name}`;
    nButton.disabled = false;
}