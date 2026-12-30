import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Form } from "~/components/ui/Form";
import { fieldStyle } from "~/components/ui/fieldStyles";
import { SelectField } from "~/components/ui/SelectField";
import { TextField } from "~/components/ui/TextField";
import { canParticipate } from "~/domain/auth/age";
import type { Profile } from "~/domain/auth/viewer";
import { states } from "~/domain/states";
import { useAction } from "~/lib/useAction";
import { updateProfile } from "~/server/account.functions";
import { InterestPicker } from "./InterestPicker";
import { VisibilityField } from "./VisibilityField";

const stateOptions = states.map((value) => ({ value, label: value }));

export function ProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const action = useAction();
  const save = useServerFn(updateProfile);

  function submit(form: FormData) {
    const data = {
      ...Object.fromEntries(form),
      interests: form.getAll("interests"),
      isPublic: form.get("isPublic") === "on",
    };
    void action.run(
      () => save({ data }),
      async () => {
        await router.invalidate();
        return "Perfil salvo.";
      },
    );
  }

  return (
    <Form submitLabel="Salvar perfil" {...action} onSubmit={submit}>
      <TextField
        label="Nome de usuário"
        name="username"
        defaultValue={profile.username}
        autoComplete="off"
        hint="Letras minúsculas, números e _. Não use o seu nome completo."
        required
      />
      <TextField
        label="Nome exibido"
        name="displayName"
        defaultValue={profile.displayName}
        required
      />
      <TextField label="Escola (opcional)" name="school" defaultValue={profile.school} />
      <SelectField
        label="Estado (opcional)"
        name="state"
        placeholder="Não informar"
        options={stateOptions}
        defaultValue={profile.state}
      />
      <TextField label="Série (opcional)" name="grade" defaultValue={profile.grade} />
      <div>
        <label htmlFor="bio" className="mb-1 block font-medium">
          Sobre você (opcional)
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          maxLength={300}
          defaultValue={profile.bio}
          className={fieldStyle}
        />
      </div>
      <InterestPicker selected={profile.interests} />
      <VisibilityField allowed={canParticipate(profile.ageRange)} isPublic={profile.isPublic} />
    </Form>
  );
}
