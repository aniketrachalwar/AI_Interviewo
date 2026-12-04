type EnvMap = Record<string, string | undefined>;

type PagesPostHandler<E extends EnvMap = EnvMap> = (context: {
  request: Request;
  env: E;
}) => Promise<Response>;

declare const process: { env?: EnvMap } | undefined;

/**
 * Adapts a Cloudflare Pages `onRequestPost` handler so the same endpoint logic
 * runs natively as a Vercel Web-standard Serverless Function (`POST`).
 */
export function toVercelPostHandler<E extends EnvMap>(handler: PagesPostHandler<E>) {
  return async function POST(request: Request): Promise<Response> {
    const env = (typeof process !== 'undefined' && process?.env ? process.env : {}) as E;
    return handler({ request, env });
  };
}
