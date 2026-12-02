import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface ClienteSemilla {
  nombre_completo: string;
  email: string;
  telefono: string | null;
  empresa: string;
}

const CLIENTES_SEMILLA: ClienteSemilla[] = [
  {
    nombre_completo: 'María Fernanda Torres',
    email: 'maria.torres@solucionesnorte.mx',
    telefono: '5541208891',
    empresa: 'Soluciones Norte S.A.',
  },
  {
    nombre_completo: 'Carlos Eduardo Mendoza',
    email: 'carlos.mendoza@nortedigital.io',
    telefono: '3336124409',
    empresa: 'Norte Digital',
  },
  {
    nombre_completo: 'Sofía Ramírez Paredes',
    email: 'sofia.ramirez@surlabs.es',
    telefono: '6123456789',
    empresa: 'Sur Labs',
  },
  {
    nombre_completo: 'Alejandro Vargas León',
    email: 'alejandro.vargas@innovacapital.com',
    telefono: null,
    empresa: 'Innova Capital',
  },
  {
    nombre_completo: 'Valeria Cruz Navarro',
    email: 'valeria.cruz@andestech.cl',
    telefono: '9876543210',
    empresa: 'Andes Tech',
  },
  {
    nombre_completo: 'Diego Morales Ibarra',
    email: 'diego.morales@logisticapacifico.mx',
    telefono: '8183459910',
    empresa: 'Logística Pacífico',
  },
  {
    nombre_completo: 'Lucía Herrera Gómez',
    email: 'lucia.herrera@atelierstudio.co',
    telefono: '3104567890',
    empresa: 'Atelier Studio',
  },
  {
    nombre_completo: 'Javier Ortega Campos',
    email: 'javier.ortega@cloudbridge.dev',
    telefono: null,
    empresa: 'CloudBridge',
  },
  {
    nombre_completo: 'Camila Rojas Pineda',
    email: 'camila.rojas@vitalismed.pe',
    telefono: '9876543211',
    empresa: 'Vitalis Med',
  },
  {
    nombre_completo: 'Sebastián Díaz Fuentes',
    email: 'sebastian.diaz@grupovertice.com',
    telefono: '5552901134',
    empresa: 'Grupo Vértice',
  },
  {
    nombre_completo: 'Paula Jiménez Castillo',
    email: 'paula.jimenez@finanzasclaras.ar',
    telefono: '1145678901',
    empresa: 'Finanzas Claras',
  },
  {
    nombre_completo: 'Andrés Salazar Medina',
    email: 'andres.salazar@constructoraalfa.mx',
    telefono: '4422157740',
    empresa: 'Constructora Alfa',
  },
  {
    nombre_completo: 'Natalia Peña Delgado',
    email: 'natalia.pena@ecomarket.ec',
    telefono: null,
    empresa: 'EcoMarket',
  },
  {
    nombre_completo: 'Ricardo Luna Márquez',
    email: 'ricardo.luna@sistemasomega.com',
    telefono: '5567890123',
    empresa: 'Sistemas Omega',
  },
  {
    nombre_completo: 'Gabriela Soto Aguilar',
    email: 'gabriela.soto@medioslatam.com',
    telefono: '8812345670',
    empresa: 'Medios Latam',
  },
  {
    nombre_completo: 'Fernando Núñez Bravo',
    email: 'fernando.nunez@agrofuturo.mx',
    telefono: '6677123345',
    empresa: 'AgroFuturo',
  },
  {
    nombre_completo: 'Daniela Acosta Silva',
    email: 'daniela.acosta@educapro.uy',
    telefono: '9912345678',
    empresa: 'EducaPro',
  },
  {
    nombre_completo: 'Héctor Guzmán Rentería',
    email: 'hector.guzman@energiaazul.es',
    telefono: null,
    empresa: 'Energía Azul',
  },
  {
    nombre_completo: 'Mónica Reyes Cárdenas',
    email: 'monica.reyes@retailglobal.mx',
    telefono: '5590123456',
    empresa: 'Retail Global',
  },
  {
    nombre_completo: 'Tomás Paredes Montoya',
    email: 'tomas.paredes@datosabiertos.org',
    telefono: '3157890123',
    empresa: 'Datos Abiertos',
  },
];

async function main(): Promise<void> {
  for (const cliente of CLIENTES_SEMILLA) {
    await prisma.cliente.upsert({
      where: { email: cliente.email },
      update: {
        nombre_completo: cliente.nombre_completo,
        telefono: cliente.telefono,
        empresa: cliente.empresa,
      },
      create: cliente,
    });
  }

  const total = await prisma.cliente.count();
  console.log(
    `Semilla aplicada: ${CLIENTES_SEMILLA.length} clientes procesados (total actual en BD: ${total}).`,
  );
}

main()
  .catch((err) => {
    console.error('Error al ejecutar la semilla de clientes:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
