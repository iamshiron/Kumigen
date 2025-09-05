import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";

const PORT = process.env.KUMIGEN_USER_SERVICE_PORT ?? process.env.PORT ?? 3002;
const app = new Elysia()
    .use(cors())
    .get("/", () => "User Service")
    .get("/env", () => {
        return {
            port: PORT,
            env: process.env,
        };
    })
    .get("/status", () => ({ status: "User Service Ready" }))
    .listen(PORT);

console.log(
    `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
