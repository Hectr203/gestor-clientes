import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { PrismaClient } from '@prisma/client';
import { crearApp } from '../../app.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { crearClientesService } from './clientes.service.js';
import type {
  ClienteDTO,
  ClienteRepositorioPort,
  ClientesMeta,
} from './clientes.types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.resolve(__dirname, '../../..');
const testDbPath = path.join(backendDir, 'prisma', 'test-integration.db');
const testDbUrl = 'file:./test-integration.db';

function limpiarArchivosTestDb(): void {
  for (const sufijo of ['', '-journal', '-wal', '-shm']) {
    const ruta = `${testDbPath}${sufijo}`;
    if (existsSync(ruta)) {
      rmSync(ruta, { force: true });
    }
  }
}

describe('clientes.service (pruebas unitarias con puerto en memoria)', () => {
  const ahora = new Date().toISOString();
  const memoria: ClienteDTO[] = [];
  let siguienteId = 1;

  const repoMemoria: ClienteRepositorioPort = {
    async listar() {
      return {
        items: [...memoria],
        meta: {
          total: memoria.length,
          pagina: 1,
          limite: Math.max(memoria.length, 1),
          total_paginas: 1,
          total_general: memoria.length,
          con_telefono: memoria.filter((c) => c.telefono !== null).length,
          empresas: new Set(memoria.map((c) => c.empresa)).size,
        },
      };
    },
    async buscarPorId(id) {
      return memoria.find((c) => c.id === id) ?? null;
    },
    async crear(data) {
      const nuevo: ClienteDTO = {
        id: siguienteId++,
        ...data,
        creado_en: ahora,
        actualizado_en: ahora,
      };
      memoria.push(nuevo);
      return nuevo;
    },
    async actualizar(id, data) {
      const idx = memoria.findIndex((c) => c.id === id);
      if (idx === -1) throw new NotFoundError('Cliente no encontrado');
      memoria[idx] = { ...memoria[idx], ...data };
      return memoria[idx];
    },
    async eliminar(id) {
      const idx = memoria.findIndex((c) => c.id === id);
      if (idx === -1) return false;
      memoria.splice(idx, 1);
      return true;
    },
  };

  const service = crearClientesService(repoMemoria);

  it('normaliza email a minúsculas y recorta espacios al crear', async () => {
    const creado = await service.crear({
      nombre_completo: '  Ana López  ',
      email: '  ANA.LOPEZ@Ejemplo.COM  ',
      telefono: '  5512345678  ',
      empresa: '  Acme Corp  ',
    });

    assert.equal(creado.nombre_completo, 'Ana López');
    assert.equal(creado.email, 'ana.lopez@ejemplo.com');
    assert.equal(creado.telefono, '5512345678');
    assert.equal(creado.empresa, 'Acme Corp');
  });

  it('lanza NotFoundError al consultar o eliminar un id inexistente', async () => {
    await assert.rejects(() => service.obtenerPorId(999), NotFoundError);
    await assert.rejects(() => service.eliminar(999), NotFoundError);
  });
});

describe('API /api/clientes (integración HTTP + SQLite aislado)', () => {
  let prismaTest: PrismaClient;
  let server: Server;
  let baseUrl: string;

  before(async () => {
    limpiarArchivosTestDb();
    execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
      cwd: backendDir,
      env: { ...process.env, DATABASE_URL: testDbUrl },
      stdio: 'pipe',
    });

    prismaTest = new PrismaClient({
      datasources: { db: { url: testDbUrl } },
    });
    await prismaTest.$connect();

    const app = crearApp({ prismaClient: prismaTest });
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => resolve());
    });
    const direccion = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${direccion.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await prismaTest.$disconnect();
    limpiarArchivosTestDb();
  });

  it('responde 200 en GET /api/health', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = (await res.json()) as { ok: boolean; data: { estado: string } };
    assert.equal(res.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.data.estado, 'ok');
  });

  it('ejecuta el ciclo CRUD completo y valida reglas de negocio y errores HTTP', async () => {
    // 1. Crear primer cliente con teléfono vacío -> null y email en mayúsculas -> minúsculas
    const resCrear1 = await fetch(`${baseUrl}/api/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre_completo: 'Carlos Mendoza',
        email: 'CARLOS@Norte.mx',
        telefono: '',
        empresa: 'Norte Digital',
      }),
    });
    const bodyCrear1 = (await resCrear1.json()) as {
      ok: boolean;
      data: ClienteDTO;
    };
    assert.equal(resCrear1.status, 201);
    assert.equal(bodyCrear1.ok, true);
    assert.equal(bodyCrear1.data.email, 'carlos@norte.mx');
    assert.equal(bodyCrear1.data.telefono, null);
    const idCarlos = bodyCrear1.data.id;

    // 2. Email duplicado (variando mayúsculas) -> 409 CONFLICTO_EMAIL
    const resDuplicado = await fetch(`${baseUrl}/api/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre_completo: 'Otro Carlos',
        email: 'carlos@NORTE.MX',
        telefono: '5598765432',
        empresa: 'Otra Empresa',
      }),
    });
    const bodyDuplicado = (await resDuplicado.json()) as {
      ok: boolean;
      error: string;
    };
    assert.equal(resDuplicado.status, 409);
    assert.equal(bodyDuplicado.ok, false);
    assert.equal(bodyDuplicado.error, 'CONFLICTO_EMAIL');

    // 3. Campos vacíos, email inválido y propiedad desconocida -> 400 VALIDACION_ERROR
    const resInvalido = await fetch(`${baseUrl}/api/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre_completo: '   ',
        email: 'correo-malo',
        empresa: '',
        rol_extra: 'admin',
      }),
    });
    const bodyInvalido = (await resInvalido.json()) as {
      ok: boolean;
      error: string;
      detalles: Array<{ campo: string; mensaje: string }>;
    };
    assert.equal(resInvalido.status, 400);
    assert.equal(bodyInvalido.ok, false);
    assert.equal(bodyInvalido.error, 'VALIDACION_ERROR');
    assert.ok(bodyInvalido.detalles.length >= 3);

    // 3b. Teléfono con menos de 10 dígitos, más de 10 dígitos, letras o email sin TLD -> 400
    for (const caso of [
      { telefono: '123456789', email: 'valido@empresa.com' },
      { telefono: '12345678901', email: 'valido@empresa.com' },
      { telefono: '55123abcde', email: 'valido@empresa.com' },
      { telefono: '5512345678', email: 'usuario@dominio' },
    ]) {
      const resFormato = await fetch(`${baseUrl}/api/clientes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_completo: 'Prueba Formato',
          email: caso.email,
          telefono: caso.telefono,
          empresa: 'Empresa Test',
        }),
      });
      const bodyFormato = (await resFormato.json()) as { error: string };
      assert.equal(resFormato.status, 400);
      assert.equal(bodyFormato.error, 'VALIDACION_ERROR');
    }

    // 4. Crear segundo cliente para probar filtro y conflicto en actualización
    const resCrear2 = await fetch(`${baseUrl}/api/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre_completo: 'Sofía Ramírez',
        email: 'sofia@sur.io',
        telefono: '6001122334',
        empresa: 'Sur Labs',
      }),
    });
    const bodyCrear2 = (await resCrear2.json()) as { data: ClienteDTO };
    assert.equal(resCrear2.status, 201);
    const idSofia = bodyCrear2.data.id;

    // 5. Listar todos, paginar (?page=&limit=), ordenar (?orden=) y filtrar (?q=)
    const resListar = await fetch(`${baseUrl}/api/clientes`);
    const bodyListar = (await resListar.json()) as {
      data: ClienteDTO[];
      meta: ClientesMeta;
    };
    assert.equal(resListar.status, 200);
    assert.equal(bodyListar.data.length, 2);
    assert.equal(bodyListar.meta.total, 2);
    assert.equal(bodyListar.meta.total_general, 2);
    assert.equal(bodyListar.meta.con_telefono, 1);

    const resPag1 = await fetch(`${baseUrl}/api/clientes?page=1&limit=1&orden=nombre_asc`);
    const bodyPag1 = (await resPag1.json()) as {
      data: ClienteDTO[];
      meta: ClientesMeta;
    };
    assert.equal(resPag1.status, 200);
    assert.equal(bodyPag1.data.length, 1);
    assert.equal(bodyPag1.data[0].id, idCarlos);
    assert.equal(bodyPag1.meta.pagina, 1);
    assert.equal(bodyPag1.meta.limite, 1);
    assert.equal(bodyPag1.meta.total_paginas, 2);

    const resPag2 = await fetch(`${baseUrl}/api/clientes?page=2&limit=1&orden=nombre_asc`);
    const bodyPag2 = (await resPag2.json()) as {
      data: ClienteDTO[];
      meta: ClientesMeta;
    };
    assert.equal(resPag2.status, 200);
    assert.equal(bodyPag2.data.length, 1);
    assert.equal(bodyPag2.data[0].id, idSofia);

    const resFiltro = await fetch(`${baseUrl}/api/clientes?q=Sur`);
    const bodyFiltro = (await resFiltro.json()) as { data: ClienteDTO[] };
    assert.equal(resFiltro.status, 200);
    assert.equal(bodyFiltro.data.length, 1);
    assert.equal(bodyFiltro.data[0].id, idSofia);

    // 6. Actualizar cliente existente -> 200
    const resActualizar = await fetch(`${baseUrl}/api/clientes/${idCarlos}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre_completo: 'Carlos Mendoza Vega',
        email: 'carlos.vega@norte.mx',
        telefono: '5511112222',
        empresa: 'Norte Digital SA',
      }),
    });
    const bodyActualizar = (await resActualizar.json()) as { data: ClienteDTO };
    assert.equal(resActualizar.status, 200);
    assert.equal(bodyActualizar.data.nombre_completo, 'Carlos Mendoza Vega');
    assert.equal(bodyActualizar.data.telefono, '5511112222');

    // 7. Actualizar usando email de otro cliente -> 409
    const resConflictoPut = await fetch(`${baseUrl}/api/clientes/${idCarlos}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre_completo: 'Carlos Mendoza Vega',
        email: 'sofia@sur.io',
        telefono: null,
        empresa: 'Norte Digital SA',
      }),
    });
    assert.equal(resConflictoPut.status, 409);

    // 8. Actualizar id inexistente -> 404
    const resPut404 = await fetch(`${baseUrl}/api/clientes/99999`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombre_completo: 'Nadie',
        email: 'nadie@ejemplo.com',
        telefono: null,
        empresa: 'Sin Empresa',
      }),
    });
    assert.equal(resPut404.status, 404);

    // 9. Eliminar cliente y confirmar 404 en segundo intento
    const resEliminar = await fetch(`${baseUrl}/api/clientes/${idCarlos}`, {
      method: 'DELETE',
    });
    assert.equal(resEliminar.status, 200);

    const resEliminarOtraVez = await fetch(`${baseUrl}/api/clientes/${idCarlos}`, {
      method: 'DELETE',
    });
    assert.equal(resEliminarOtraVez.status, 404);

    // 10. JSON malformado -> 400 JSON_INVALIDO
    const resJsonMalo = await fetch(`${baseUrl}/api/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"nombre_completo": "incompleto"',
    });
    const bodyJsonMalo = (await resJsonMalo.json()) as { error: string };
    assert.equal(resJsonMalo.status, 400);
    assert.equal(bodyJsonMalo.error, 'JSON_INVALIDO');
  });
});
