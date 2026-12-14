import { closeSpinner, openSpinner } from "../lib/spinner.lib.js";
import { PlaymobilService } from "../services/playmobil-service.js";

await setup();

async function setup() {
    const token = window.localStorage.getItem('token-playmobil');

    const params = new URLSearchParams(window.location.search);
    const serieUuid = params.get('serie');

    try {
        openSpinner();
        const service = new PlaymobilService();
        const boxes = await service.getBoxesBySerie(token, serieUuid);
        await renderBoxes(boxes);
    } catch (error) {
        alert('Hay un error: ' + error.message);
    } finally {
        closeSpinner();
    }

}


async function renderBoxes(boxesIds) {
    const token = window.localStorage.getItem('token-playmobil');

    const service = new PlaymobilService();
    const promises = boxesIds.map(boxId => service.getBoxById(token, boxId));
    const boxes = await Promise.all(promises);

    boxes.forEach(addArticle);
}

function showDescription(e) {
    const nArticle = e.currentTarget;
    const description = nArticle.dataset.description;
    document.querySelector('#tDivDescription').textContent = description;
    document.querySelector('#tButGotoFigures').textContent = 'Ver figuras de la caja ' 
        + nArticle.querySelector('header').textContent;
    
    document.querySelector('#tButGotoFigures').addEventListener('click', _ => 
        window.location.href = './figures.html?box=' + nArticle.dataset.boxId
    );
}

function addArticle(box) {
    const nSection = document.querySelector('#tSctBoxes');
    nSection.insertAdjacentHTML('beforeend', `
            <article id="tArt${box.uuid}" data-box-id=${box.uuid} data-description="${box.description}">
                <header>${box.denomination}</header>
                <img src="http://192.168.0.102:7082/assets/${box.image}">
                <div>${box.price}€</div>
            </article>
        `);

    const nArticle = nSection.querySelector(`#tArt${box.uuid}`);
    nArticle.addEventListener('click', showDescription);
}