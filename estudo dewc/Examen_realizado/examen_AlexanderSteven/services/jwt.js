export async function validarUser(username, password) {
    const url = 'http://192.168.2.169:3001/api/validate_user';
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
        alert('No se a autenticado correctamente el usuario')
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
    window.location = './seleccionar_partido.html'
    window.sessionStorage.setItem('tokenSession', data['accessToken'])
}