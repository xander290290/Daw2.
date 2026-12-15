'use strict';
import { setupHeader, checkToken } from "../lib/session.lib.js";
import { LigasService} from "../services/ligas.service.js"
import { openSpinner, closeSpinner } from "../lib/spinner.lib.js";

const token = checkToken();
if (token) {
    setupHeader(token);
    await setup();
}

async function setup() {
    const SelectLigas = document.getElementById('tSelLigas');
    const BotonEquipos = document.getElementById('tButEquipos')

    try {
        openSpinner();
        const ObjetosLigas = await new LigasService().getLigas(token);
        renderLigas(ObjetosLigas);
    } catch (error) {
        alert('Hay un problema: ' + error.message)
    } finally {
        closeSpinner();
    }

    SelectLigas.addEventListener('change', descripcion);

    BotonEquipos.addEventListener('click', () => {
        window.location = `./equipos.html?liga=${SelectLigas.value}`
    })
}

function renderLigas(ligas){
    const SelectLigas = document.getElementById('tSelLigas');
    SelectLigas.innerHTML = '<option value="" disabled selected>--Seleccione una liga--</option>'
    ligas.forEach(liga => {
        const nOption = document.createElement('option');
        nOption.value = liga.code;
        nOption.textContent = liga.name;
        SelectLigas.appendChild(nOption);
    })
}

async function descripcion(e) {
    const padre = e.target;
    const DivDescripcion = document.getElementById('tDivResumen');
    const BotonEquipos = document.getElementById('tButEquipos')

    if (!padre.value) {
        DivDescripcion.textContent = 'Seleccione una liga para ver su resumen.';
        BotonEquipos.textContent = 'Ver equipos';
        BotonEquipos.disabled = true;
        return;
    }

    try {
        openSpinner();
        const liga = await new LigasService().getLiga(token, padre.value);
        DivDescripcion.textContent = liga.description;
        BotonEquipos.textContent = `Ver equipos de la ${liga.name}`
        BotonEquipos.disabled = false;
    } catch (error) {
        alert('No se a podido añadir la descrpción: '+error.message)
    } finally {
        closeSpinner();
    }
}

