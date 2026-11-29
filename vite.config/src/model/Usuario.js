/**
 * Usuario — entidad del dominio (diagrama de clases de análisis, práctica 4).
 * Atributos: nombre, correo, contraseña, zonaHabitual.
 */
export class Usuario {
  constructor({ id, nombre, correo, contraseña, zonaHabitual }) {
    this.id = id
    this.nombre = nombre
    this.correo = correo
    this.contraseña = contraseña
    this.zonaHabitual = zonaHabitual
  }
}
