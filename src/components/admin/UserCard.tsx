import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { buttonStyles } from "~/components/ui/buttonStyles";
import { TextField } from "~/components/ui/TextField";
import type { AgeRange } from "~/domain/auth/age";
import { formatDate } from "~/domain/catalog/labels";
import { useAction } from "~/lib/useAction";
import { changeUser, type ManagedUser } from "~/server/manage.functions";

const ages: Record<AgeRange, string> = {
  ate_12: "12 anos ou menos",
  de_13_a_15: "13 a 15 anos",
  "16": "16 anos",
  "17": "17 anos",
  "18_mais": "18 anos ou mais",
};

export function UserCard({ user }: { user: ManagedUser }) {
  const router = useRouter();
  const action = useAction();
  const change = useServerFn(changeUser);
  const [reason, setReason] = useState("");
  const suspended = user.suspendedReason !== null;
  const admin = user.role === "admin";
  const send = (data: Parameters<typeof changeUser>[0]["data"]) =>
    void action.run(
      () => change({ data }),
      () => router.invalidate(),
    );

  return (
    <li className="space-y-2 rounded-2xl border border-border bg-surface p-4">
      <h2 className="font-bold break-words">
        {user.displayName} <span className="font-normal">@{user.username}</span>
      </h2>
      <p className="text-sm">
        {user.ageRange ? ages[user.ageRange] : "Idade não informada"} · desde{" "}
        {formatDate(user.createdAt)}
        {admin && " · Admin"}
        {user.role === "moderator" && " · Moderação"}
      </p>
      {suspended && <p className="font-semibold">Suspensa: {user.suspendedReason}</p>}
      {!admin && (
        <>
          {!suspended && (
            <TextField
              label="Motivo da suspensão"
              value={reason}
              maxLength={500}
              onChange={(event) => setReason(event.target.value)}
            />
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={action.pending}
              className={buttonStyles.outline}
              onClick={() => send({ change: "suspension", id: user.id, on: !suspended, reason })}
            >
              {suspended ? "Reativar" : "Suspender"}
            </button>
            <button
              type="button"
              disabled={action.pending}
              className={buttonStyles.outline}
              onClick={() =>
                send({ change: "moderator", id: user.id, on: user.role !== "moderator" })
              }
            >
              {user.role === "moderator" ? "Tirar da moderação" : "Tornar moderador"}
            </button>
          </div>
        </>
      )}
      {action.error && <p role="alert">{action.error}</p>}
    </li>
  );
}
