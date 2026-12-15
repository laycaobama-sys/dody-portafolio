declare module 'cloudflare:workers' {
  export class WorkerEntrypoint<E = unknown> { protected env: E; protected ctx: unknown; constructor(ctx: unknown, env: E); fetch?(r: Request): Response | Promise<Response> }
}
