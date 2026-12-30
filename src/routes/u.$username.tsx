import { createFileRoute, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ReportButton } from "~/components/community/ReportButton";
import { AwardList } from "~/components/social/AwardList";
import { ToggleButton } from "~/components/social/ToggleButton";
import { pageHead } from "~/lib/seo";
import { getPublicProfile } from "~/server/public-profile.functions";
import { setFollow } from "~/server/social.functions";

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
  const follow = useServerFn(setFollow);
  const details = [profile.school, profile.grade, profile.state].filter(Boolean).join(" · ");
  return (
    <article className="mx-auto max-w-xl space-y-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight break-words">{profile.display_name}</h1>
        <p className="text-text-muted">@{profile.username}</p>
      </div>
      {profile.signedIn && !profile.isOwn && (
        <ToggleButton
          pressed={profile.following}
          label="Seguir"
          pressedLabel="Seguindo (deixar de seguir)"
          action={(on) => follow({ data: { profileId: profile.id, on } })}
        />
      )}
      {profile.signedIn && !profile.isOwn && (
        <ReportButton kind="profile" id={profile.id} label="Denunciar perfil" />
      )}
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
      <AwardList awards={profile.awards} canReact={profile.signedIn && !profile.isOwn} />
    </article>
  );
}
