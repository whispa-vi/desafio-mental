import { PrismaClient } from "@prisma/client";
 import bcrypt from "bcrypt";
 import { PREGUNTAS_INICIALES } from "./data/preguntas.js";
 import { toOptionRows } from "../src/utils/questionShape.js";

 const prisma = new PrismaClient();

 async function main() {
  for (const p of PREGUNTAS_INICIALES) {
    const fields = { category: p.categoria, statement: p.enunciado, points: p.puntaje };
    await prisma.question.upsert({
      where: { id: p.id },
      update: fields,
      create: { id: p.id, ...fields, options: { create: toOptionRows(p.opciones, p.correcta) } },
    });
  }

   const password = await bcrypt.hash("Admin1234", 10);
   await prisma.user.upsert({
     where: { username: "admin" },
     update: {},
     create: { username: "admin", email: "admin@desafio.com", password, role: "ADMIN" },
   });
 }

 main()
   .then(() => console.log("Seed OK"))
   .catch((e) => { console.error(e); process.exit(1); })
   .finally(() => prisma.$disconnect());