import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";

const PORT = process.env.KUMIGEN_API_GATEWAY_PORT ?? process.env.PORT ?? 3001;
const app = new Elysia()
    .use(cors())
    .get("/", () => "API Gateway")
    .get("/env", () => {
        return {
            port: PORT,
            env: process.env,
        };
    })
    .get("/status", () => ({ status: "API Gateway Ready" }))
    .listen(PORT);

console.log(
    `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
