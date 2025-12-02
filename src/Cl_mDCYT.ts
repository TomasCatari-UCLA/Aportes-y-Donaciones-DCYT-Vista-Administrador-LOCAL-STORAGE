import Cl_mAporte, { iAporte } from "./Cl_mAporte.js";

export default class Cl_mDCYT {
  private aportes: Cl_mAporte[];
  // Clave única para guardar los datos en el navegador
  private readonly KEY_STORAGE = "dcyt_aportes_v1"; 

  constructor() {
    this.aportes = [];
  }

  // --- CARGAR (Leer del navegador) ---
  cargar(callback: (error: string | false) => void): void {
    try {
      const dataStr = localStorage.getItem(this.KEY_STORAGE);
      if (dataStr) {
        const dataJson = JSON.parse(dataStr);
        // Convertimos los datos guardados en objetos Cl_mAporte reales
        this.aportes = dataJson.map((d: iAporte) => new Cl_mAporte(d));
      } else {
        this.aportes = [];
      }
      callback(false); // Éxito
    } catch (error) {
      console.error(error);
      this.aportes = [];
      callback(`Error leyendo LocalStorage: ${error}`);
    }
  }

  // --- GUARDAR (Escribir en el navegador) ---
  private guardar(): void {
    const datos = this.aportes.map((a) => a.toJSON());
    localStorage.setItem(this.KEY_STORAGE, JSON.stringify(datos));
  }

  // --- OBTENER TODOS ---
  dtAportes(): iAporte[] {
    return this.aportes.map((d) => d.toJSON());
  }

  // --- BUSCAR ---
  buscarAporte(idAporte: string): Cl_mAporte | null {
    return this.aportes.find((d) => d.idAporte === idAporte) || null;
  }

  // --- AGREGAR ---
  addAporte({
    dtAporte,
    callback,
  }: {
    dtAporte: iAporte;
    callback: (error: string | false) => void;
  }): void {
    let nuevoAporte = new Cl_mAporte(dtAporte);

    // 1. Validar si ya existe el ID del aporte (ej: "A-001")
    if (this.aportes.some((a) => a.idAporte === dtAporte.idAporte)) {
      callback(`El aporte con ID ${dtAporte.idAporte} ya existe.`);
      return;
    }

    // 2. Validar reglas de negocio
    if (nuevoAporte.aporteOk !== true) {
      callback(`Error en datos: ${nuevoAporte.aporteOk}`);
      return;
    }

    // 3. Generar ID único numérico (Simulamos la BD)
    // Gracias a tu corrección en Cl_mTablaWeb, esto ahora funciona:
    nuevoAporte.id = Date.now(); 

    // 4. Agregar y Guardar
    this.aportes.push(nuevoAporte);
    this.guardar();

    callback(false);
  }

  // --- EDITAR ---
  editAporte({
    dtAporte,
    callback,
  }: {
    dtAporte: iAporte;
    callback: (error: string | boolean) => void;
  }): void {
    // Buscamos el aporte original. 
    // Intentamos buscar por el ID numérico interno primero.
    let aporteOriginal = this.aportes.find((e) => e.id === dtAporte.id);
    
    // Si no lo encuentra (por ejemplo, si viene de una versión vieja), buscamos por idAporte
    if (!aporteOriginal) {
      aporteOriginal = this.aportes.find((e) => e.idAporte === dtAporte.idAporte);
    }

    if (!aporteOriginal) {
      callback(`No se encontró el aporte para editar.`);
      return;
    }

    // Validamos los datos nuevos
    let validador = new Cl_mAporte(dtAporte);
    if (validador.aporteOk !== true) {
      callback(validador.aporteOk as string);
      return;
    }

    // Actualizamos los campos
    aporteOriginal.fecha = dtAporte.fecha;
    aporteOriginal.tipo = dtAporte.tipo;
    aporteOriginal.descripcion = dtAporte.descripcion;
    aporteOriginal.monto = dtAporte.monto;
    aporteOriginal.nombreDonador = dtAporte.nombreDonador;
    aporteOriginal.tipoDonador = dtAporte.tipoDonador;
    // Nota: idAporte no se suele cambiar si es clave primaria, pero podrías hacerlo si validas duplicados.

    // Guardamos cambios
    this.guardar();
    callback(false);
  }

  // --- ELIMINAR ---
  deleteAporte({
    idAporte,
    callback,
  }: {
    idAporte: string;
    callback: (error: string | boolean) => void;
  }): void {
    const index = this.aportes.findIndex((e) => e.idAporte === idAporte);

    if (index === -1) {
      callback(`No existe el aporte.`);
      return;
    }

    // Borramos del array y actualizamos localStorage
    this.aportes.splice(index, 1);
    this.guardar();

    callback(false);
  }
}