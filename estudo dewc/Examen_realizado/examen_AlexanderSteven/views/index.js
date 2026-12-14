import {validarUser} from '../services/jwt.js'

const user = document.getElementById('username')
const pass = document.getElementById('password')
const validar = document.getElementById('validar')
validar.addEventListener('click',(e) => validarUser(user.value, pass.value))
