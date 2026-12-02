import { crearApp } from './app.js';
import { env } from './config/env.js';
import { desconectarBaseDatos } from './config/prisma.js';

const app = crearApp();

const servidor = app.listen(env.PORT, () => {
  console.log(`Servidor backend escuchando en http://localhost:${env.PORT}`);
});

async function cerrarOrdenadamente(signal: string): Promise<void> {
  console.log(`Recibida señal ${signal}. Cerrando servidor...`);
  servidor.close(async (err) => {
    if (err) {
      console.error('Error al cerrar el servidor HTTP:', err);
      process.exit(1);
    }
    try {
      await desconectarBaseDatos();
      process.exit(0);
    } catch (dbErr) {
      console.error('Error al desconectar la base de datos:', dbErr);
      process.exit(1);
    }
  });
}

process.on('SIGINT', () => {
  void cerrarOrdenadamente('SIGINT');
});

process.on('SIGTERM', () => {
  void cerrarOrdenadamente('SIGTERM');
});
