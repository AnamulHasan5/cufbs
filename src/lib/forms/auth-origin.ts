import { SITE } from "../site";

export function authOrigin(requestOrigin: string): string {
  const request = URL.parse(requestOrigin);
  if (process.env.NODE_ENV === "development" && request && ["localhost", "127.0.0.1"].includes(request.hostname)) return request.origin;
  const configured = URL.parse(process.env.CUFBS_AUTH_ORIGIN ?? "");
  return configured?.protocol === "https:" && configured.href === `${configured.origin}/` ? configured.origin : SITE.url;
}
