require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const TARGET_API_URL = process.env.TARGET_API_URL;

// Middleware
app.use(cors()); // Permite peticiones desde el frontend
app.use(express.json());

// Ruta Proxy Genérica
app.all(/^\/proxy\/(?<path>.*)/, async (req, res) => {
    try {
        // Construimos la URL de destino de forma segura
        const targetPath = req.params.path || '';
        const baseUrl = TARGET_API_URL.endsWith('/') ? TARGET_API_URL.slice(0, -1) : TARGET_API_URL;
        const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
        const url = `${baseUrl}${cleanPath}`;

        console.log(`Proxyeando ${req.method} request a: ${url}`);

        // Filtramos headers para evitar conflictos (ej. content-length incorrecto o host local)
        const filteredHeaders = { ...req.headers };
        delete filteredHeaders.host;
        delete filteredHeaders.connection;

        // Importante: al usar pokeapi/cloudflare, el host debe ser el del destino
        const targetHost = new URL(TARGET_API_URL).host;

        const response = await axios({
            method: req.method,
            url: url,
            data: req.method !== 'GET' ? req.body : undefined,
            params: req.query,
            headers: {
                ...filteredHeaders,
                host: targetHost
            }
        });

        res.status(response.status).json(response.data);
    } catch (error) {
        console.error('Error en el proxy:', error.message);

        if (error.response) {
            // El servidor de destino respondió con un error
            res.status(error.response.status).json(error.response.data);
        } else {
            // Error al realizar la petición (ej. red, URL inválida)
            res.status(500).json({ error: 'Error al conectar con la API de destino', details: error.message });
        }
    }
});

// Ruta de salud
app.get('/health', (req, res) => {
    res.json({ status: 'OK', target: TARGET_API_URL });
});

app.listen(PORT, () => {
    console.log(`Servidor proxy corriendo en http://localhost:${PORT}`);
    console.log(`Redirigiendo /proxy/* a ${TARGET_API_URL}/*`);
});
