// Servidor simulado para el examen de prueba (sin dependencias, solo Node).
// Arranque:  node servidor/server.mjs
//   - Autenticación: http://localhost:7091/api/login_user
//   - API de ligas:  http://localhost:7092/api/...
import http from 'node:http';
import crypto from 'node:crypto';

const AUTH_PORT = 7091;
const API_PORT = 7092;
const SECRET = 'examen-prueba-dwec';

const USERS = [
    { username: 'xander', password: '1234', firstname: 'Alexander', lastname: 'Ayala' },
    { username: 'luis.romero', password: 'abcd', firstname: 'Luis', lastname: 'Romero' },
];

// ---------------------------------------------------------------- Datos
const LIGAS = [
    { code: 'NORTE', name: 'Liga del Norte', region: 'Cornisa Cantábrica', founded: 1952,
      description: 'Liga histórica de clubes del norte, famosa por sus partidos bajo la lluvia y sus estadios llenos.' },
    { code: 'SUR', name: 'Liga del Sur', region: 'Valle del Guadalquivir', founded: 1961,
      description: 'Competición de clubes del sur con mucha cantera y un fútbol de toque.' },
    { code: 'COSTA', name: 'Liga de la Costa', region: 'Litoral Mediterráneo', founded: 1974,
      description: 'La liga más joven, formada por clubes de ciudades costeras.' },
];

const EQUIPOS = [
    { code: 'N01', liga: 'NORTE', name: 'Club Deportivo Pinares', city: 'Villaverde del Monte', stadium: 'Los Abetos', founded: 1921, coach: 'Marta Ibarra',
      description: 'Club de montaña, defensivo y muy ordenado.' },
    { code: 'N02', liga: 'NORTE', name: 'Real Unión Robledo', city: 'Robledo', stadium: 'El Robledal', founded: 1919, coach: 'Iker Salas',
      description: 'El club más laureado del norte.' },
    { code: 'N03', liga: 'NORTE', name: 'Atlético Peñalta', city: 'Peñalta', stadium: 'La Peña', founded: 1934, coach: 'Jon Arrieta',
      description: 'Equipo combativo con una afición muy fiel.' },
    { code: 'N04', liga: 'NORTE', name: 'Sporting Bahía Gris', city: 'Bahía Gris', stadium: 'El Muelle', founded: 1928, coach: 'Lucía Prado',
      description: 'Club portuario conocido por su juego aéreo.' },
    { code: 'S01', liga: 'SUR', name: 'Club Olivar', city: 'Olivares', stadium: 'La Almazara', founded: 1940, coach: 'Rafael Moreno',
      description: 'Club humilde con la mejor cantera del sur.' },
    { code: 'S02', liga: 'SUR', name: 'Deportivo Sierra Blanca', city: 'Sierra Blanca', stadium: 'El Mirador', founded: 1945, coach: 'Carmen Vela',
      description: 'Juegan a 1.200 metros de altitud, nadie quiere visitarles.' },
    { code: 'S03', liga: 'SUR', name: 'Unión Marisma', city: 'Marisma Alta', stadium: 'Las Garzas', founded: 1951, coach: 'Antonio Ruiz',
      description: 'Equipo rápido, de contraataque.' },
    { code: 'S04', liga: 'SUR', name: 'Atlético Alcornocal', city: 'Alcornocal', stadium: 'El Corcho', founded: 1958, coach: 'Pilar Gómez',
      description: 'Recién ascendido y con ganas de sorprender.' },
    { code: 'C01', liga: 'COSTA', name: 'Club Náutico Faro', city: 'Puerto Faro', stadium: 'El Faro', founded: 1970, coach: 'Sergi Vidal',
      description: 'Campeón de las tres últimas temporadas.' },
    { code: 'C02', liga: 'COSTA', name: 'Real Salinas', city: 'Salinas', stadium: 'La Salina', founded: 1972, coach: 'Nuria Pons',
      description: 'Juego de posesión y mucho talento joven.' },
    { code: 'C03', liga: 'COSTA', name: 'Deportivo Acantilado', city: 'Cala Alta', stadium: 'El Risco', founded: 1975, coach: 'Pau Ferrer',
      description: 'El estadio está literalmente al borde de un acantilado.' },
];

const NOMBRES = ['Álex', 'Bruno', 'Carlos', 'Dani', 'Eloy', 'Fede', 'Gonzalo', 'Hugo', 'Iván', 'Javi', 'Kike', 'Leo',
    'Mario', 'Nico', 'Óscar', 'Pablo', 'Quique', 'Raúl', 'Sergio', 'Toni', 'Unai', 'Víctor'];
const APELLIDOS = ['García', 'López', 'Martín', 'Sánchez', 'Pérez', 'Gómez', 'Díaz', 'Ruiz', 'Hernández', 'Jiménez',
    'Moreno', 'Álvarez', 'Romero', 'Navarro', 'Torres', 'Domínguez', 'Vázquez', 'Ramos', 'Gil', 'Serrano'];
const POSICIONES = ['Portero', 'Portero', 'Defensa', 'Defensa', 'Defensa', 'Defensa',
    'Centrocampista', 'Centrocampista', 'Centrocampista', 'Centrocampista', 'Delantero', 'Delantero'];
const DORSALES = [1, 13, 2, 3, 4, 5, 6, 8, 10, 14, 9, 11];

// Plantillas generadas de forma determinista (siempre salen los mismos jugadores)
const JUGADORES = {};
EQUIPOS.forEach((equipo, e) => {
    JUGADORES[equipo.code] = POSICIONES.map((position, i) => ({
        id: `${equipo.code}-${DORSALES[i]}`,
        dorsal: DORSALES[i],
        name: `${NOMBRES[(e * 5 + i * 3) % NOMBRES.length]} ${APELLIDOS[(e * 7 + i * 11) % APELLIDOS.length]}`,
        position,
        age: 18 + ((e * 13 + i * 7) % 17),
    }));
});

// ---------------------------------------------------------------- Token (JWT HS256)
// El payload va en base64 estándar para que atob() lo decodifique sin problemas.
const b64 = obj => Buffer.from(JSON.stringify(obj)).toString('base64').replace(/=+$/, '');
const sign = data => crypto.createHmac('sha256', SECRET).update(data).digest('base64').replace(/=+$/, '');

function createToken(user, minutes) {
    const now = Math.floor(Date.now() / 1000);
    const header = b64({ alg: 'HS256', typ: 'JWT' });
    const payload = b64({
        username: user.username, firstname: user.firstname, lastname: user.lastname,
        iat: now, exp: now + minutes * 60,
    });
    return `${header}.${payload}.${sign(`${header}.${payload}`)}`;
}

function checkAuthorization(req) {
    const auth = req.headers['authorization'] ?? '';
    if (!auth.startsWith('Bearer ')) return 'Falta la cabecera Authorization: Bearer <token>';
    const parts = auth.slice(7).trim().split('.');
    if (parts.length !== 3 || sign(`${parts[0]}.${parts[1]}`) !== parts[2]) return 'Token no válido';
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
    if (payload.exp * 1000 < Date.now()) return 'Token caducado';
    return null;
}

// ---------------------------------------------------------------- Utilidades HTTP
const CORS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Accept',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

function send(res, status, body) {
    // Pequeño retardo para que se vea el spinner
    setTimeout(() => {
        res.writeHead(status, { ...CORS, 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(body));
    }, 300 + Math.floor(Math.random() * 500));
}

function readBody(req) {
    return new Promise(resolve => {
        let raw = '';
        req.on('data', chunk => raw += chunk);
        req.on('end', () => {
            const type = req.headers['content-type'] ?? '';
            try {
                if (type.includes('application/json')) return resolve(JSON.parse(raw || '{}'));
                return resolve(Object.fromEntries(new URLSearchParams(raw)));
            } catch {
                return resolve({});
            }
        });
    });
}

function log(port, req, status) {
    console.log(`[${port}] ${req.method} ${req.url} -> ${status}`);
}

// ---------------------------------------------------------------- Servidor de autenticación
http.createServer(async (req, res) => {
    if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }

    if (req.method === 'POST' && req.url === '/api/login_user') {
        const { username, password, expiresInMins } = await readBody(req);
        const user = USERS.find(u => u.username === username && u.password === password);
        if (!user) {
            log(AUTH_PORT, req, 401);
            return send(res, 401, { ok: false, message: 'Usuario o contraseña incorrectos' });
        }
        log(AUTH_PORT, req, 200);
        return send(res, 200, { ok: true, accessToken: createToken(user, Number(expiresInMins) || 30) });
    }

    log(AUTH_PORT, req, 404);
    send(res, 404, { ok: false, message: 'Ruta no encontrada' });
}).listen(AUTH_PORT, () => console.log(`Autenticación en http://localhost:${AUTH_PORT}/api/login_user`));

// ---------------------------------------------------------------- Servidor de la API de ligas
http.createServer((req, res) => {
    if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }

    const reply = (status, body) => { log(API_PORT, req, status); send(res, status, body); };

    if (req.method !== 'GET') return reply(405, { ok: false, message: 'Método no permitido' });

    const authError = checkAuthorization(req);
    if (authError) return reply(401, { ok: false, message: authError });

    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/+$/, '');
    let m;

    if (path === '/api/ligas') {
        return reply(200, { ok: true, ligas: LIGAS.map(({ code, name }) => ({ code, name })) });
    }
    if ((m = path.match(/^\/api\/liga\/([^/]+)$/))) {
        const liga = LIGAS.find(l => l.code === m[1]);
        if (!liga) return reply(404, { ok: false, message: `No existe la liga ${m[1]}` });
        return reply(200, { ok: true, liga: { ...liga, numTeams: EQUIPOS.filter(e => e.liga === liga.code).length } });
    }
    if ((m = path.match(/^\/api\/liga\/([^/]+)\/equipos$/))) {
        if (!LIGAS.some(l => l.code === m[1])) return reply(404, { ok: false, message: `No existe la liga ${m[1]}` });
        return reply(200, { ok: true, equipos: EQUIPOS.filter(e => e.liga === m[1]).map(e => e.code) });
    }
    if ((m = path.match(/^\/api\/equipo\/([^/]+)$/))) {
        const equipo = EQUIPOS.find(e => e.code === m[1]);
        if (!equipo) return reply(404, { ok: false, message: `No existe el equipo ${m[1]}` });
        return reply(200, { ok: true, equipo });
    }
    if ((m = path.match(/^\/api\/equipo\/([^/]+)\/jugadores$/))) {
        if (!JUGADORES[m[1]]) return reply(404, { ok: false, message: `No existe el equipo ${m[1]}` });
        return reply(200, { ok: true, jugadores: JUGADORES[m[1]] });
    }

    reply(404, { ok: false, message: 'Ruta no encontrada' });
}).listen(API_PORT, () => console.log(`API de ligas en  http://localhost:${API_PORT}/api/ligas`));
