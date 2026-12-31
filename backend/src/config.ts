import "dotenv/config";
function required(key: string) {
  const value = process.env[key];
  if (!value) throw new Error("Configuração ausente: " + key);
  return value;
}
export const jwtSecret = required("JWT_SECRET");
export const registerKey = required("REGISTER_KEY");
export const databaseUrl = required("DATABASE_URL");
