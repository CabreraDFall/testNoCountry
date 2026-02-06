const axios = require('axios');

async function testServer() {
    console.log('--- Iniciando prueba del servidor proxy ---');

    try {
        // 1. Probar ruta de salud
        console.log('Probando /health...');
        const healthRes = await axios.get('http://localhost:3000/health');
        console.log('Salud OK:', healthRes.data);

        // 2. Probar ruta proxy (usando PokeAPI)
        console.log('Probando /proxy/pokemon/ditto...');
        const proxyRes = await axios.get('http://localhost:3000/proxy/pokemon/ditto');
        console.log('Respuesta Proxy OK (Pokemon: %s)', proxyRes.data.name);

        console.log('--- Pruebas completadas con éxito ---');
        process.exit(0);
    } catch (error) {
        console.error('Error en las pruebas:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        }
        process.exit(1);
    }
}

// Pequeña pausa para asegurar que el servidor levantó
setTimeout(testServer, 2000);
