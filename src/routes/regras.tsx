import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "~/components/legal/LegalPage";
import { pageHead } from "~/lib/seo";

export const Route = createFileRoute("/regras")({
  head: () => pageHead("Regras da comunidade", "Como participar da comunidade do Nexoll."),
  component: Rules,
});

function Rules() {
  return (
    <LegalPage title="Regras da comunidade">
      <h2>Faça</h2>
      <ul>
        <li>Trate as pessoas com respeito.</li>
        <li>Compartilhe dicas, dúvidas e conquistas sobre estudos.</li>
        <li>Diga a fonte quando falar de datas e regras.</li>
      </ul>
      <h2>Não pode</h2>
      <ul>
        <li>Ofensas, assédio, discriminação ou ameaças.</li>
        <li>Conteúdo sexual ou violento.</li>
        <li>Dados pessoais, seus ou de outros: telefone, endereço, documento, redes sociais.</li>
        <li>Convites para conversar fora do site ou encontros.</li>
        <li>Propaganda, golpes, venda de gabaritos ou promessa de vaga.</li>
      </ul>
      <h2>Como funciona a moderação</h2>
      <p>
        Toda publicação e todo comentário são analisados antes de aparecer. Há limite de envios.
        Quem tem conta pode denunciar conteúdo e perfis. Se algo seu for removido, você vê o motivo
        em Minhas publicações e pode pedir revisão.
      </p>
      <p>Em situação de risco imediato, procure um adulto de confiança e ligue 190 ou 188 (CVV).</p>
    </LegalPage>
  );
}
