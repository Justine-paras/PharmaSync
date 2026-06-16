import { PrismaClient } from "@prisma/client";

let prismaInstance: PrismaClient | null = null;

const getPrisma = (): PrismaClient => {
  if (!prismaInstance) {
    // Instantiate PrismaClient. It will read DATABASE_URL from process.env at runtime.
    prismaInstance = new PrismaClient();
  }
  return prismaInstance;
};

// We export a Proxy that behaves exactly like the PrismaClient,
// but defers actual instantiation until a database query/property is accessed.
export const prisma = new Proxy({} as PrismaClient, {
  get(target, prop, receiver) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, receiver);
    if (typeof value === "function") {
      return value.bind(client);
    }
    return value;
  },
});
