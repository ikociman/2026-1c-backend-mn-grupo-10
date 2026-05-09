const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Medical Appointments API',
            version: '1.0.0',
            description: 'API for managing medical appointments',
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Development server',
            },
        ],
    },
    apis: ['./src/router/*.js', './src/controller/*.js', './src/dto/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

class SwaggerController {
    getDocs(req, res) {
        return res.json(swaggerSpec);
    }

    getSpec() {
        return swaggerSpec;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

module.exports = SwaggerController;