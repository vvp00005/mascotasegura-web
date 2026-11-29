/**
 * Publicación — entidad del dominio con su máquina de estados (práctica 2).
 *
 * Máquina de estados Publicación:
 *   (inicial) → Activa
 *   Activa → Con coincidencia        (buscarCoincidencias / nuevaCoincidencia)
 *   Con coincidencia → Con coincidencia (bucle: nuevaCoincidencia)
 *   Con coincidencia → Activa        (coincidenciaDescartada / cerrarCoincidencias)
 *   Activa → Recuperada              (marcarRecuperada)
 *   Con coincidencia → Recuperada    (marcarRecuperada)
 *   Activa → Caducada                (notificarCaducidad / archivarPublicación)
 */
export const ESTADOS = ['Activa', 'Con coincidencia', 'Recuperada', 'Caducada']

export class Publicacion {
  constructor({
    id,
    dueno,
    tipo, // 'perdida' | 'encontrada'
    especie,
    descripción,
    fotografía,
    zona,
    fecha,
    estado = 'Activa',
    numCoincidencias = 0,
  }) {
    this.id = id
    this.dueno = dueno
    this.tipo = tipo
    this.especie = especie
    this.descripción = descripción
    this.fotografía = fotografía
    this.zona = zona
    this.fecha = fecha
    this.estado = estado
    this.numCoincidencias = numCoincidencias
  }

  /* ── consultas de clase (usadas por los controladores) ─────────────── */

  static deUsuario(correo, lista) {
    return lista.filter((p) => p.dueno === correo)
  }

  static activas(lista) {
    return lista.filter((p) => p.estado === 'Activa' || p.estado === 'Con coincidencia')
  }

  static contrarias(publicacion, lista) {
    return lista.filter((p) => p.tipo !== publicacion.tipo)
  }

  static porEspecie(especie, lista) {
    return lista.filter((p) => p.especie === especie)
  }

  static porZona(zona, lista) {
    return lista.filter((p) => p.zona === zona)
  }

  /**
   * Busca publicaciones del tipo contrario con la misma especie y zona
   * (paso 4 de "Ver coincidencias"). La publicación propia debe estar activa
   * y la otra persona debe ser distinta.
   */
  buscarCoincidencias(todas) {
    if (this.estado !== 'Activa' && this.estado !== 'Con coincidencia') return []
    return todas.filter(
      (p) =>
        p.id !== this.id &&
        p.dueno !== this.dueno &&
        p.tipo !== this.tipo &&
        p.especie === this.especie &&
        p.zona === this.zona &&
        (p.estado === 'Activa' || p.estado === 'Con coincidencia'),
    )
  }

  detalle() {
    return {
      tipo: this.tipo,
      especie: this.especie,
      descripción: this.descripción,
      fotografía: this.fotografía,
      zona: this.zona,
      fecha: this.fecha,
      estado: this.estado,
    }
  }

  /* ── transiciones de la máquina de estados ─────────────────────────── */

  nuevaCoincidencia() {
    this.numCoincidencias += 1
    if (this.estado === 'Activa') this.estado = 'Con coincidencia'
  }

  coincidenciaDescartada() {
    if (this.numCoincidencias > 0) this.numCoincidencias -= 1
    if (this.numCoincidencias === 0 && this.estado === 'Con coincidencia') {
      this.estado = 'Activa'
    }
  }

  /** Solo una publicación abierta (Activa o Con coincidencia) puede recuperarse. */
  marcarRecuperada() {
    if (this.estado !== 'Activa' && this.estado !== 'Con coincidencia') {
      throw new Error(`No se puede marcar como recuperada: la publicación está "${this.estado}".`)
    }
    this.estado = 'Recuperada'
  }

  notificarCaducidad() {
    if (this.estado === 'Activa' || this.estado === 'Con coincidencia') this.estado = 'Caducada'
  }

  archivarPublicación() {
    this.notificarCaducidad()
  }

  eliminarPublicación() {
    this.eliminada = true
  }

  cerrarCoincidencias() {
    this.numCoincidencias = 0
    if (this.estado === 'Con coincidencia') this.estado = 'Activa'
  }
}
