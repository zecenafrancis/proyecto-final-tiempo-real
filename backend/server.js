const express = require('express');
const http = require('http');
const cors = require('cors');
const { Client } = require('pg');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: 'http://localhost:4200',
    methods: ['GET', 'POST']
  }
});

const dbClient = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'proyecto_final',
  password: 'tikimotas',
  port: 5432
});

dbClient.connect();

dbClient.query('LISTEN my_friends_channel');

dbClient.on('notification', (msg) => {
  const data = JSON.parse(msg.payload);
  console.log('Cambio recibido:', data);
  io.emit('database-change', data);
});

app.get('/friends', async (req, res) => {
  const result = await dbClient.query('SELECT * FROM my_friends ORDER BY id');
  res.json(result.rows);
});

server.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});