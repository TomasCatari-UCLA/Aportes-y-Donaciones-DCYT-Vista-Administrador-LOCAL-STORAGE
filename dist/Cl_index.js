import Cl_controlador from "./Cl_controlador.js";
import Cl_mDCYT from "./Cl_mDCYT.js";
import Cl_vDCYT from "./Cl_vDCYT.js";
export default class Cl_index {
    constructor() {
        let modelo = new Cl_mDCYT();
        // Cargamos los datos guardados antes de mostrar nada
        modelo.cargar((error) => {
            if (error) {
                alert("Advertencia cargando datos: " + error);
            }
            // Iniciamos Vista y Controlador
            let vista = new Cl_vDCYT();
            let controlador = new Cl_controlador(modelo, vista);
            vista.controlador = controlador;
            // IMPORTANTE: Refrescar la vista para mostrar los datos cargados
            vista.refresh();
            vista.mostrarAportes(); // Forzamos mostrar la tabla
        });
    }
}
