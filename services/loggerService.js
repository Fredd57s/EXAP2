const registrarLog = (nivel, accion, mensaje, datosAdicionales = {}) => {
    const fechaUTC = new Date().toISOString(); 

    let datosSeguros = { ...datosAdicionales };

    if (datosSeguros.token) {
        datosSeguros.token = datosSeguros.token.substring(0, 15) + '...[OCULTO_POR_SEGURIDAD]';
    }

    const logOutput = `[${fechaUTC}] [${nivel}] ${accion} - ${mensaje}`;
    
    if (nivel === 'ERROR') {
        console.error(logOutput, JSON.stringify(datosSeguros));
    } else {
        console.log(logOutput, JSON.stringify(datosSeguros));
    }
};

module.exports = { registrarLog };