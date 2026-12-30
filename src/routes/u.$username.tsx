import { createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "~/lib/seo";
import { getPublicProfile } from "~/server/public-profile.functions";

export const Route = createFileRoute("/u/$username")({
  loader: async ({ params }) => {
    const profile = await getPublicProfile({ data: params.username });
    // Perfil privado e perfil inexistente respondem igual.
    if (!profile) throw notFound();
    return profile;
  },
  head: ({ loaderData }) => ({
    meta: [
      ...pageHead(loaderData?.display_name ?? "Perfil", "Perfil de estudante no Nexoll.").meta,
      // Perfis de estudantes não devem aparecer em buscadores.
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PublicProfile,
});

function PublicProfile() {
  const profile = Route.useLoaderData();
  const details = [profile.school, profile.grade, profile.state].filter(Boolean).join(" · ");
  return (
    <article className="mx-auto max-w-xl space-y-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight break-words">{profile.display_name}</h1>
        <p className="text-text-muted">@{profile.username}</p>
      </div>
      {details && <p>{details}</p>}
      {profile.bio && <p className="whitespace-pre-line break-words">{profile.bio}</p>}
      {profile.interests.length > 0 && (
        <ul aria-label="Áreas de interesse" className="flex flex-wrap gap-2">
          {profile.interests.map((area) => (
            <li key={area} className="rounded-full bg-surface-muted px-3 py-1 text-sm">
              {area}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
