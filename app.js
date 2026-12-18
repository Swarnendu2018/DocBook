const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();
require('./config/dbCongig');

const YAML = require('yamljs');
const swaggerDocument = YAML.load('./swagger.yaml');

const app = express();


app.use(cors());
app.use(express.json());

app.use('/health',(req,res)=>{
    res.json({message:'Everthing  is running successfully'});
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const PORT = process.env.PORT;

app.listen(PORT,()=>{
    console.log(`App running on PORT:${PORT}`);
    console.log(`Api Doc available at http://localhost:${PORT}/api-docs`);
});