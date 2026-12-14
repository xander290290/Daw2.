# Examen de prueba DWEC – Ligas de fútbol (Login JWT + promesas + varias páginas)

**Módulo:** Desarrollo Web en Entorno Cliente · **Duración orientativa:** 2 h · **Puntuación:** 10 puntos (+1 extra)

---

## 0. Antes de empezar (preparación del entorno)

1. Arranca el servidor simulado (necesitas Node, no hace falta instalar nada):

   ```bash
   cd examen-prueba-ligas
   node servidor/server.mjs
   ```

   Levanta dos servicios, igual que el `docker-compose` de Playmobil:

   | Servicio        | URL base                     |
   |-----------------|------------------------------|
   | Autenticación   | `http://localhost:7091/api/` |
   | API de ligas    | `http://localhost:7092/api/` |

2. Abre `examen/src/views/login.html` con **Live Server** (los módulos ES no funcionan abriendo el archivo con doble clic).

3. Tienes a tu disposición:
   - `examen/src/views/*.html` y `style.css` → **ya hechos, no hay que tocarlos**.
   - `examen/src/lib/spinner.lib.js` → ya hecho (`openSpinner()` / `closeSpinner()`).
   - `examen/trozos de código para examen.txt` → los trozos de código del profesor.
   - `examen/endpoints.rest` → los endpoints con ejemplos de respuesta.

**Usuario válido:** `ana.torres` · **Contraseña:** `1234`
(otro usuario: `luis.romero` / `abcd`)

### Endpoints

Todas las respuestas tienen la forma `{ ok: true, ... }` o, si hay error, `{ ok: false, message: "..." }` con estado 401 o 404.

| Método | URL | Devuelve |
|---|---|---|
| POST | `http://localhost:7091/api/login_user` (body JSON `{ username, password }`) | `{ ok, accessToken }` |
| GET  | `http://localhost:7092/api/ligas` | `{ ok, ligas: [ { code, name } ] }` |
| GET  | `http://localhost:7092/api/liga/{codigoLiga}` | `{ ok, liga: { code, name, region, founded, numTeams, description } }` |
| GET  | `http://localhost:7092/api/liga/{codigoLiga}/equipos` | `{ ok, equipos: [ "N01", "N02", ... ] }` ← **solo códigos** |
| GET  | `http://localhost:7092/api/equipo/{codigoEquipo}` | `{ ok, equipo: { code, liga, name, city, stadium, founded, coach, description } }` |
| GET  | `http://localhost:7092/api/equipo/{codigoEquipo}/jugadores` | `{ ok, jugadores: [ { id, dorsal, name, position, age } ] }` |

Todos los GET necesitan la cabecera `Authorization: Bearer <token>`.

El token es un JWT; su payload contiene `{ username, firstname, lastname, iat, exp }` (`iat` y `exp` en **segundos**).

### Archivos que debes crear

```
examen/src/
├── lib/
│   ├── decode-token.lib.js      (Ej. 2)
│   └── session.lib.js           (Ej. 2)
├── services/
│   ├── auth.service.js          (Ej. 1)
│   └── ligas.service.js         (Ej. 3, 4 y 5)
└── views/
    ├── login.js                 (Ej. 1)
    ├── index.js                 (Ej. 3)
    ├── equipos.js               (Ej. 4)
    └── jugadores.js             (Ej. 5 y extra)
```

**Normas generales (se valoran en todos los ejercicios):**
- Usar `async/await` y capturar los errores con `try/catch`, mostrando un mensaje al usuario.
- Mostrar el spinner mientras se esperan las respuestas del servidor (`openSpinner` / `closeSpinner` en un `finally`).
- Código organizado en módulos (`import` / `export`) y servicios en clases.
- El token se guarda en **`sessionStorage`** con la clave **`token-ligas`**.

---

## Ejercicio 1 – Login (2 puntos)

Página: `login.html` · Crea `services/auth.service.js` y `views/login.js`.

1. Crea la clase `AuthService` con el método asíncrono `validateUser(username, password)` que hace la petición **POST** al endpoint de login y devuelve el `accessToken`. Si algo falla debe **lanzar** un `Error`.
2. Al cargar `login.html` se debe **borrar** cualquier token anterior de `sessionStorage` (entrar en el login = cerrar sesión).
3. Al enviar el formulario `#tFrmLogin`:
   - Evita el envío normal del formulario.
   - Lee `#tTxtUsername` y `#tPwdPassword` y valida el usuario con el servicio.
   - Si es correcto, guarda el token en `sessionStorage` (clave `token-ligas`) y redirige a `./index.html`.
   - Si es incorrecto, **no uses `alert`**: muestra el mensaje de error dentro de `#tDivError`.

---

## Ejercicio 2 – Sesión y cabecera (1,5 puntos)

Crea `lib/decode-token.lib.js` y `lib/session.lib.js`. Este módulo lo usarán las tres páginas privadas (`index`, `equipos`, `jugadores`).

1. `decodeToken(token)`: devuelve el payload del token decodificado.
2. `checkToken()`: devuelve el token si es válido. Si **no existe** o **ha caducado** (`exp`), lo borra, avisa al usuario y redirige a `./login.html`, devolviendo `null`.
   > Pista: `exp` está en segundos y `Date.now()` en milisegundos.
3. `setupHeader(token)`: muestra el nombre completo del usuario (`firstname lastname`) en `#tSpnUser` y hace que el botón `#tButLogout` cierre la sesión (borra el token y lleva al login).
4. `getParam(nombre)`: devuelve el valor de un parámetro de la URL (`?liga=NORTE` → `getParam('liga')` → `"NORTE"`).

> Para probar la caducidad puedes pedir un token de 1 minuto añadiendo `expiresInMins: 1` al body del login.

---

## Ejercicio 3 – Página principal: ligas (2,5 puntos)

Página: `index.html` · Crea `services/ligas.service.js` (clase `LigasService`) y `views/index.js`.

1. Al cargar la página, comprueba la sesión con `checkToken()` y prepara la cabecera con `setupHeader()`. Si no hay token, no se debe hacer nada más.
2. Añade a `LigasService` los métodos `getLigas(token)` y `getLiga(token, codigoLiga)`.
3. Rellena el `<select id="tSelLigas">` con todas las ligas. La primera opción será `-- Elija una liga --` con valor vacío. El `value` de cada opción es el `code` de la liga y el texto su `name`.
4. Al **cambiar** la liga seleccionada, pide su detalle al servidor (`/api/liga/{code}`) y muestra en la caja `#tDivResumen`: nombre, región, año de fundación, número de equipos y descripción.
5. El botón `#tButEquipos` está deshabilitado al inicio. Se habilita cuando hay una liga seleccionada y su texto pasa a ser `Ver equipos de la <nombre de la liga>`. Si se vuelve a elegir la opción vacía, se deshabilita y se limpia el resumen.
6. Al pulsar el botón, navega a `./equipos.html?liga=<code>`.

---

## Ejercicio 4 – Equipos de una liga (2,5 puntos)

Página: `equipos.html` · Crea `views/equipos.js` y añade al servicio `getCodigosEquipos(token, codigoLiga)` y `getEquipo(token, codigoEquipo)`.

1. Comprueba la sesión y prepara la cabecera igual que en el ejercicio 3.
2. Lee el parámetro `liga` de la URL. Si no viene, avisa y vuelve a `./index.html`.
3. Pide **a la vez** (en paralelo) el detalle de la liga y la lista de códigos de sus equipos (`/api/liga/{code}/equipos`). Pon en `#tH2Liga` el texto `Equipos de la <nombre de la liga>`.
4. El endpoint de equipos devuelve **solo los códigos**: para mostrar los nombres tendrás que pedir **en paralelo** el detalle de **cada** equipo (`/api/equipo/{code}`). Pista: `Promise.all` + `map`.
5. Rellena `#tSelEquipos` (primera opción `-- Elija un equipo --`) con los equipos **ordenados alfabéticamente** por nombre.
6. Al cambiar de equipo muestra en `#tDivResumen` nombre, ciudad, estadio, año de fundación, entrenador/a y descripción. **No vuelvas a pedir el equipo al servidor**: ya lo descargaste en el punto 4.
7. `#tButJugadores` se comporta como el botón del ejercicio 3 (`Ver jugadores de <equipo>`) y navega a `./jugadores.html?equipo=<code>`.
8. `#tButVolver` vuelve a `./index.html`.

---

## Ejercicio 5 – Jugadores de un equipo (1,5 puntos)

Página: `jugadores.html` · Crea `views/jugadores.js` y añade al servicio `getJugadores(token, codigoEquipo)`.

1. Comprueba la sesión, prepara la cabecera y lee el parámetro `equipo` de la URL (si no viene, vuelve a `index.html`).
2. Pide en paralelo el detalle del equipo y sus jugadores. Pon en `#tH2Equipo` el texto `Plantilla de <nombre del equipo>`.
3. Muestra los jugadores en el `<tbody>` de `#tTabJugadores` **ordenados por dorsal** (columnas: dorsal, nombre, posición, edad y un checkbox en la columna *Favorito*).
4. El select `#tSelPosicion` filtra la tabla por posición sin volver a llamar al servidor (`""` = todas). `#tSpnTotal` muestra cuántos jugadores se están viendo.
5. `#tButVolver` vuelve a la página de equipos **de la misma liga** del equipo (`./equipos.html?liga=<equipo.liga>`).

---

## Ejercicio extra – Favoritos (+1 punto)

En `jugadores.js`:

1. Al marcar el checkbox de un jugador se guarda su `id` en **`localStorage`** con la clave `favoritos-ligas` (un array serializado con `JSON.stringify`). Al desmarcarlo se elimina.
2. Al pintar la tabla, los checkboxes de los favoritos salen marcados y su fila lleva la clase CSS `favorito` (ya definida en `style.css`).
3. Los favoritos deben mantenerse aunque se cierre la sesión o se cierre el navegador (por eso `localStorage` y no `sessionStorage`).

---

## Preguntas teóricas rápidas (para repasar, sin puntuación)

1. ¿Qué diferencia hay entre `sessionStorage` y `localStorage`? ¿Por qué el token va en uno y los favoritos en otro?
2. ¿Por qué hay que llamar a `e.preventDefault()` en el `submit` del login?
3. ¿Qué diferencia hay entre hacer 4 `await` seguidos y un `Promise.all` con 4 promesas? ¿Qué pasa con `Promise.all` si una de ellas falla?
4. ¿Por qué se comprueba `response.ok` **y** `data.ok`? ¿Qué caso cubre cada uno?
5. ¿Por qué después de `window.location = './login.html'` hay que hacer `return`?
6. ¿Es seguro el token por estar en base64? ¿Qué parte del JWT impide que el usuario lo modifique?

---
---

# SOLUCIONARIO

## Resumen: qué sale directamente de los trozos de código del profesor

| Parte | ¿Se resuelve con los trozos? | Qué hay que cambiar |
|---|---|---|
| `decodeToken` (Ej. 2) | ✅ **Copiar tal cual** el trozo `decodeToken` | Solo añadir `export` delante de `function` |
| `AuthService.validateUser` (Ej. 1) | ✅ Trozo **POST** | Rellenar `url` y poner `return data.accessToken;` |
| Los 5 métodos de `LigasService` (Ej. 3, 4, 5) | ✅ Trozo **GET** (uno por método) | Cambiar `url`, el texto del mensaje de error y `return data.ligas / data.liga / data.equipos / data.equipo / data.jugadores` |
| Guardar / leer el token | ✅ Trozo `sessionStorage.setItem / getItem` | Poner la clave `'token-ligas'` |
| Redirecciones | ✅ Trozo `window.location = ...` | Cambiar la ruta (`./index.html`, `./login.html`, ...) |
| `getParam` (leer `?liga=` / `?equipo=`) | ✅ Trozo `URLSearchParams` | Cambiar `'serie'` por el nombre del parámetro |
| `checkToken` con caducidad, `setupHeader`, logout | ⚠️ A mano, usando `decodeToken` | Lógica propia (ver abajo) |
| Rellenar selects, resúmenes, tabla, filtro, `Promise.all`, favoritos | ❌ A mano | Es la parte "de pensar" del examen |

> **Truco de examen:** escribe primero los servicios copiando los trozos (son puntos casi gratis), pruébalos con un `console.log` y después haz las vistas.

---

## Ejercicio 1 – `services/auth.service.js`

✅ **Es el trozo POST del txt** dentro de un método `async`. Solo se rellena la `url` y el `return data.accessToken;`.

```js
export class AuthService {
    /**
     * Valida el usuario y devuelve el token. Si falla lanza una excepción.
     * @param {string} username
     * @param {string} password
     * @returns {Promise<string>} accessToken
     */
    async validateUser(username, password) {
        const url = 'http://localhost:7091/api/login_user';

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

        // Comprueba si el fetch fue correcto
        if (!response.ok) {
            throw new Error(`Cannot validate user: [${response.status} ${response.statusText}]`);
        }

        // Comprueba si estoy recibiendo JSON
        let data;
        try {
            data = await response.json();
        } catch (error) {
            throw new Error(`Cannot validate user: ${error}`);
        }

        // Comprueba si el data es correcto
        if (!data.ok) {
            throw new Error(`Cannot validate user: ${data.message}`);
        }

        return data.accessToken;
    }
}
```

## Ejercicio 1 – `views/login.js`

Usa los trozos de `sessionStorage.setItem` y `window.location`. El resto (submit, `preventDefault`, mensaje en `#tDivError`) es a mano.

```js
import { closeSpinner, openSpinner } from '../lib/spinner.lib.js';
import { TOKEN_KEY } from '../lib/session.lib.js';
import { AuthService } from '../services/auth.service.js';

// Al entrar en el login se cierra cualquier sesión anterior
window.sessionStorage.removeItem(TOKEN_KEY);

document.querySelector('#tFrmLogin').addEventListener('submit', async e => {
    // Evita que el formulario recargue la página
    e.preventDefault();

    const username = document.querySelector('#tTxtUsername').value.trim();
    const password = document.querySelector('#tPwdPassword').value;
    const nError = document.querySelector('#tDivError');
    nError.textContent = '';

    try {
        openSpinner();
        const token = await new AuthService().validateUser(username, password);
        window.sessionStorage.setItem(TOKEN_KEY, token);
        window.location = './index.html';
    } catch (error) {
        nError.textContent = 'No se ha podido iniciar sesión: ' + error.message;
    } finally {
        closeSpinner();
    }
});
```

---

## Ejercicio 2 – `lib/decode-token.lib.js`

✅ **Trozo `decodeToken` del txt copiado tal cual**, añadiendo `export`.

```js
export function decodeToken(token) {
    const parseJwt = token => {
        try {
            return JSON.parse(atob(token.split('.')[1]));
        } catch (error) {
            throw new Error(`Problem decoding token "${token}": ${error.message}.`);
        }
    }
    const tokenDecodificado = parseJwt(token);
    return tokenDecodificado;
}
```

## Ejercicio 2 – `lib/session.lib.js`

- `getItem` del token → trozo de `sessionStorage`.
- `getParam` → ✅ trozo `URLSearchParams` (cambiando `'serie'` por el parámetro).
- La caducidad, `setupHeader` y el logout son a mano.

```js
import { decodeToken } from './decode-token.lib.js';

export const TOKEN_KEY = 'token-ligas';

/**
 * Devuelve el token si existe y no ha caducado.
 * Si no, lo borra, avisa y manda al login devolviendo null.
 * @returns {string|null}
 */
export function checkToken() {
    const token = window.sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
        goToLogin('Debes iniciar sesión.');
        return null;
    }

    let decodedToken;
    try {
        decodedToken = decodeToken(token);
    } catch (error) {
        goToLogin('La sesión no es válida.');
        return null;
    }

    // exp viene en SEGUNDOS y Date.now() en MILISEGUNDOS
    if (decodedToken.exp * 1000 < Date.now()) {
        goToLogin('La sesión ha caducado. Vuelve a iniciar sesión.');
        return null;
    }

    return token;
}

function goToLogin(message) {
    window.sessionStorage.removeItem(TOKEN_KEY);
    alert(message);
    window.location = './login.html';
}

/**
 * Pinta el nombre del usuario y prepara el botón de cerrar sesión.
 * @param {string} token
 */
export function setupHeader(token) {
    const { firstname, lastname } = decodeToken(token);
    document.querySelector('#tSpnUser').textContent = `${firstname} ${lastname}`;

    document.querySelector('#tButLogout').addEventListener('click', () => {
        window.sessionStorage.removeItem(TOKEN_KEY);
        window.location = './login.html';
    });
}

/**
 * Lee un parámetro de la URL (?nombre=valor).
 * @param {string} name
 * @returns {string|null}
 */
export function getParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
}
```

---

## Ejercicios 3, 4 y 5 – `services/ligas.service.js`

✅ **Cada método es el trozo GET del txt** copiado cinco veces. Solo cambia en cada uno:

| Método | `url` | `return` |
|---|---|---|
| `getLigas` | `URL_BASE + 'ligas'` | `data.ligas` |
| `getLiga` | `URL_BASE + 'liga/' + ligaCode` | `data.liga` |
| `getCodigosEquipos` | `URL_BASE + 'liga/' + ligaCode + '/equipos'` | `data.equipos` |
| `getEquipo` | `URL_BASE + 'equipo/' + equipoCode` | `data.equipo` |
| `getJugadores` | `URL_BASE + 'equipo/' + equipoCode + '/jugadores'` | `data.jugadores` |

```js
export class LigasService {
    static URL_BASE = 'http://localhost:7092/api/';

    /** @returns {Promise<Array<{code: string, name: string}>>} */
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
            throw new Error(`Cannot retrieve ligas: ${error}`);
        }

        // Comprueba si el fetch fue correcto
        if (!response.ok) {
            throw new Error(`Cannot retrieve ligas: [${response.status} ${response.statusText}]`);
        }

        // Comprueba si estoy recibiendo JSON
        let data;
        try {
            data = await response.json();
        } catch (error) {
            throw new Error(`Cannot retrieve ligas: ${error}`);
        }

        // Comprueba si el data es correcto
        if (!data.ok) {
            throw new Error(`Cannot retrieve ligas: ${data.message}`);
        }

        return data.ligas;
    }

    /** @returns {Promise<{code, name, region, founded, numTeams, description}>} */
    async getLiga(token, ligaCode) {
        const url = LigasService.URL_BASE + 'liga/' + ligaCode;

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
            throw new Error(`Cannot retrieve liga: ${error}`);
        }

        if (!response.ok) {
            throw new Error(`Cannot retrieve liga: [${response.status} ${response.statusText}]`);
        }

        let data;
        try {
            data = await response.json();
        } catch (error) {
            throw new Error(`Cannot retrieve liga: ${error}`);
        }

        if (!data.ok) {
            throw new Error(`Cannot retrieve liga: ${data.message}`);
        }

        return data.liga;
    }

    /** @returns {Promise<Array<string>>} Solo los CÓDIGOS de los equipos */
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
```

---

## Ejercicio 3 – `views/index.js`

A mano (salvo el `window.location` del botón). Fíjate en:
- `if (token) { ... }`: si `checkToken()` devuelve `null` ya se está redirigiendo, así que no se hace nada más.
- `await` a nivel superior: funciona porque el script es `type="module"`.

```js
import { closeSpinner, openSpinner } from '../lib/spinner.lib.js';
import { checkToken, setupHeader } from '../lib/session.lib.js';
import { LigasService } from '../services/ligas.service.js';

const token = checkToken();
if (token) {
    setupHeader(token);
    await setup(token);
}

async function setup(token) {
    const nSelect = document.querySelector('#tSelLigas');
    const nButton = document.querySelector('#tButEquipos');

    try {
        openSpinner();
        const ligas = await new LigasService().getLigas(token);
        renderLigas(ligas);
    } catch (error) {
        alert('Hay un problema:\n' + error.message + '\nRefresque la página.');
    } finally {
        closeSpinner();
    }

    nSelect.addEventListener('change', showLiga);

    nButton.addEventListener('click', () => {
        window.location = `./equipos.html?liga=${nSelect.value}`;
    });
}

function renderLigas(ligas) {
    const nSelect = document.querySelector('#tSelLigas');
    nSelect.innerHTML = '<option value="">-- Elija una liga --</option>';

    ligas.forEach(liga => {
        const nOption = nSelect.appendChild(document.createElement('option'));
        nOption.value = liga.code;
        nOption.textContent = liga.name;
    });
}

async function showLiga(e) {
    const ligaCode = e.target.value;
    const nResumen = document.querySelector('#tDivResumen');
    const nButton = document.querySelector('#tButEquipos');

    if (!ligaCode) {
        nResumen.textContent = 'Seleccione una liga para ver su resumen.';
        nButton.disabled = true;
        return;
    }

    const token = checkToken();
    if (!token) return;

    try {
        openSpinner();
        const liga = await new LigasService().getLiga(token, ligaCode);
        nResumen.innerHTML = `
            <h3>${liga.name}</h3>
            <p><strong>Región:</strong> ${liga.region}</p>
            <p><strong>Fundada en:</strong> ${liga.founded}</p>
            <p><strong>Nº de equipos:</strong> ${liga.numTeams}</p>
            <p>${liga.description}</p>
        `;
        nButton.textContent = `Ver equipos de la ${liga.name}`;
        nButton.disabled = false;
    } catch (error) {
        alert('Hay un problema:\n' + error.message);
    } finally {
        closeSpinner();
    }
}
```

---

## Ejercicio 4 – `views/equipos.js`

Lo importante es la **concurrencia**: primero `Promise.all` para liga + códigos, y después `Promise.all(codigos.map(...))` para el detalle de cada equipo (igual que `renderBoxes` en Playmobil). Los equipos se guardan en un `Map` para no volver a pedirlos al cambiar el select.

```js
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
    equipos
        .toSorted((a, b) => a.name.localeCompare(b.name))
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
```

---

## Ejercicio 5 + Extra – `views/jugadores.js`

- El filtro reutiliza el array `jugadores` ya descargado (`filter` + `toSorted`).
- Favoritos: `JSON.parse(localStorage.getItem(...)) ?? []` y `JSON.stringify` al guardar (igual que la cesta de la práctica del 24-11).

```js
import { closeSpinner, openSpinner } from '../lib/spinner.lib.js';
import { checkToken, getParam, setupHeader } from '../lib/session.lib.js';
import { LigasService } from '../services/ligas.service.js';

const FAVORITOS_KEY = 'favoritos-ligas';

/** @type {Array<{id, dorsal, name, position, age}>} */
let jugadores = [];

const token = checkToken();
if (token) {
    setupHeader(token);
    await setup(token);
}

async function setup(token) {
    const equipoCode = getParam('equipo');
    if (!equipoCode) {
        alert('No se ha indicado ningún equipo.');
        window.location = './index.html';
        return;
    }

    const service = new LigasService();
    try {
        openSpinner();
        const [equipo, listaJugadores] = await Promise.all([
            service.getEquipo(token, equipoCode),
            service.getJugadores(token, equipoCode),
        ]);

        jugadores = listaJugadores;
        document.querySelector('#tH2Equipo').textContent = `Plantilla de ${equipo.name}`;

        // Volver a los equipos de la MISMA liga
        document.querySelector('#tButVolver').addEventListener('click', () => {
            window.location = `./equipos.html?liga=${equipo.liga}`;
        });

        renderJugadores();
    } catch (error) {
        alert('Hay un problema:\n' + error.message + '\nRefresque la página.');
    } finally {
        closeSpinner();
    }

    document.querySelector('#tSelPosicion').addEventListener('change', renderJugadores);
}

function renderJugadores() {
    const posicion = document.querySelector('#tSelPosicion').value;
    const nTbody = document.querySelector('#tTabJugadores>tbody');
    const favoritos = getFavoritos();

    const filtrados = jugadores
        .filter(jugador => posicion === '' || jugador.position === posicion)
        .toSorted((a, b) => a.dorsal - b.dorsal);

    nTbody.innerHTML = '';
    filtrados.forEach(jugador => {
        const nTr = nTbody.appendChild(document.createElement('tr'));
        nTr.innerHTML = `
            <td>${jugador.dorsal}</td>
            <td>${jugador.name}</td>
            <td>${jugador.position}</td>
            <td>${jugador.age}</td>
            <td><input type="checkbox" data-jugador-id="${jugador.id}"></td>
        `;

        const nCheckbox = nTr.querySelector('input');
        nCheckbox.checked = favoritos.includes(jugador.id);
        nTr.classList.toggle('favorito', nCheckbox.checked);
        nCheckbox.addEventListener('change', toggleFavorito);
    });

    document.querySelector('#tSpnTotal').textContent = filtrados.length;
}

// ---------------------------------------------------------------- Extra: favoritos (localStorage)
function getFavoritos() {
    return JSON.parse(window.localStorage.getItem(FAVORITOS_KEY)) ?? [];
}

function toggleFavorito(e) {
    const nCheckbox = e.target;
    const id = nCheckbox.dataset.jugadorId;
    let favoritos = getFavoritos();

    if (nCheckbox.checked) {
        favoritos.push(id);
    } else {
        favoritos = favoritos.filter(favId => favId !== id);
    }

    window.localStorage.setItem(FAVORITOS_KEY, JSON.stringify(favoritos));
    nCheckbox.closest('tr').classList.toggle('favorito', nCheckbox.checked);
}
```

---

## Respuestas a las preguntas teóricas

1. `sessionStorage` se borra al cerrar la pestaña y es propio de cada pestaña; `localStorage` persiste indefinidamente. El token es la sesión (debe morir con la pestaña); los favoritos son preferencias que interesa conservar.
2. Porque si no, el navegador envía el formulario y recarga/navega la página antes de que termine el `fetch`, y se pierde la respuesta.
3. Con 4 `await` seguidos las peticiones van una detrás de otra (tiempo = suma). Con `Promise.all` van a la vez (tiempo ≈ la más lenta). Si una falla, `Promise.all` se rechaza entera y salta el `catch`.
4. `response.ok` es `false` si el estado HTTP no es 2xx (401, 404, 500...). `data.ok` es el indicador que pone el propio servidor en el JSON: puede responder 200 y aun así indicar un error de negocio.
5. Asignar `window.location` no detiene el script: el código de debajo seguiría ejecutándose (por ejemplo, haría fetch con un token `null`).
6. No: base64 es una codificación, no un cifrado; cualquiera puede leer el payload (por eso podemos sacar el nombre). Lo que impide modificarlo es la **firma** (tercera parte), que el servidor comprueba con su clave secreta.
