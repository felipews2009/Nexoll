import { useState } from "react";
import { unexpectedError } from "~/domain/auth/messages";
import type { Result } from "~/server/session";

/** Estado de envio e mensagem de erro de uma ação no servidor. */
export function useAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function run<T>(action: () => Promise<Result<T>>, onOk: (data: T) => unknown) {
    setPending(true);
    setError("");
    setSuccess("");
    try {
      const result = await action();
      if (result.ok) {
        const message = await onOk(result.data);
        if (typeof message === "string") setSuccess(message);
      } else {
        setError(result.message);
      }
    } catch {
      setError(unexpectedError);
    } finally {
      setPending(false);
    }
  }

  return { pending, error, success, run, setError };
}
