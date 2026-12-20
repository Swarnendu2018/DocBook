const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();
// const YAML = require("yamljs");
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const fs = require('node:fs');
const path = require('node:path');

const connectDatabase = require('./config/dbCongig');
const { connectRedis } = require('./config/redis');
const logger = require('./config/logger');
const authRoutes = require('./routes/authRoutes');
const errorHandler = require('./middlewares/errorMiddleware');
// const swaggerDocument = YAML.load("./swagger.yaml");

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  }),
);
app.use(express.json());

app.use(
  morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }),
);

app.use('/health', (req, res) => {
  res.json({ message: 'Everthing  is running successfully' });
});

const swaggerFile = path.join(__dirname, 'swagger.yaml');

const swaggerDocument = YAML.parse(fs.readFileSync(swaggerFile, 'utf8'));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/api/auth', authRoutes);

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDatabase();

    await connectRedis();

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error(`Server startup failed: ${error.message}`);

    process.exit(1);
  }
};

startServer();
