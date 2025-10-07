// src/config/prisma.client.ts

import { PrismaClient } from "@prisma/client";
import { ENV } from "./env.js";

const prismaClientSingleton = () => {
  return new PrismaClient({
    log:
      ENV.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });
};

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export default prisma;

if (ENV.NODE_ENV !== "production") globalThis.prismaGlobal = prisma;
