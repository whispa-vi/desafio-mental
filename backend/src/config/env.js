// loads backend/.env into process.env
// must be the first import in server.js
process.loadEnvFile();

if (!process.env.JWT_SECRET) {
  throw new Error("Falta JWT_SECRET en el archivo .env");
}
