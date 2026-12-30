import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "~/components/legal/LegalPage";
import { pageHead } from "~/lib/seo";

export const Route = createFileRoute("/termos")({
  head: () => pageHead("Termos de uso", "Condições para usar o Nexoll."),
  component: Terms,
});

function Terms() {
  return (
    <LegalPage title="Termos de uso">
      <h2>O que é o Nexoll</h2>
      <p>
        Um catálogo de oportunidades acadêmicas, com estante pessoal e comunidade moderada. O Nexoll
        não organiza as oportunidades, não faz inscrições e não garante vaga, bolsa nem prêmio.
      </p>
      <p>
        Datas e regras podem mudar. Vale sempre o que está no edital e na página oficial de cada
        organizador.
      </p>
      <h2>Conta</h2>
      <ul>
        <li>O catálogo pode ser usado sem conta.</li>
        <li>Quem tem 12 anos ou menos não pode criar conta.</li>
        <li>Publicar, comentar, apoiar e aplaudir exige 17 anos ou mais.</li>
        <li>Informe a sua idade com verdade e não use a conta de outra pessoa.</li>
      </ul>
      <h2>O que você publica</h2>
      <p>
        Você responde pelo que escreve e pelos links que envia. A moderação pode recusar ou remover
        conteúdo que descumpra as{" "}
        <Link to="/regras" className="underline">
          regras da comunidade
        </Link>
        . Você vê o motivo e pode pedir revisão. Conquistas são informadas por cada estudante e não
        são verificadas.
      </p>
      <h2>Encerrar a conta</h2>
      <p>Você pode baixar os seus dados e excluir a conta a qualquer momento, na página Conta.</p>
      <h2>Mudanças</h2>
      <p>Mudanças importantes nestes termos serão avisadas no site.</p>
    </LegalPage>
  );
}
