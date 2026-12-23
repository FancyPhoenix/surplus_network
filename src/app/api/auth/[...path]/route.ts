import { auth } from "@/lib/auth/server";

type Handlers = ReturnType<typeof auth.handler>;

// Created on the first request, not at build time (see src/lib/auth/server.ts).
let handlers: Handlers | undefined;
const h = () => (handlers ??= auth.handler());

export const GET: Handlers["GET"] = (...args) => h().GET(...args);
export const POST: Handlers["POST"] = (...args) => h().POST(...args);
export const PUT: Handlers["PUT"] = (...args) => h().PUT(...args);
export const DELETE: Handlers["DELETE"] = (...args) => h().DELETE(...args);
export const PATCH: Handlers["PATCH"] = (...args) => h().PATCH(...args);
