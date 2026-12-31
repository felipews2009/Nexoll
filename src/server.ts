import handler from "@tanstack/react-start/server-entry";
import { withSecurityHeaders } from "~/server/securityHeaders";

export default {
  async fetch(request: Request) {
    return withSecurityHeaders(await handler.fetch(request), import.meta.env.PROD);
  },
};
