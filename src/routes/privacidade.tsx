import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "~/components/legal/LegalPage";
import { pageHead } from "~/lib/seo";

export const Route = createFileRoute("/privacidade")({
  head: () => pageHead("Privacidade", "Que dados o Nexoll usa e quais são os seus direitos."),
  component: Privacy,
});

function Privacy() {
  return (
    <LegalPage title="Privacidade">
      <h2>Dados que guardamos</h2>
      <ul>
        <li>E-mail e senha (a senha é guardada de forma cifrada pelo serviço de login).</li>
        <li>Faixa de idade. Não pedimos data de nascimento, documento nem endereço.</li>
        <li>
          Perfil: nome de usuário, nome exibido e, se você quiser, escola, estado, série, texto e
          interesses.
        </li>
        <li>
          O que você cria: estante, coleções, preferências de lembretes, metas, conquistas, links,
          publicações, comentários, apoios, aplausos, quem você segue e denúncias.
        </li>
        <li>Decisões de moderação sobre o seu conteúdo e os recursos que você enviar.</li>
      </ul>
      <h2>Para que usamos</h2>
      <p>
        Para fazer o site funcionar, proteger menores e moderar a comunidade. Não vendemos dados,
        não mostramos anúncios e não criamos perfil publicitário.
      </p>
      <h2>O que os outros veem</h2>
      <p>
        O perfil começa privado. Só quem tem 17 anos ou mais pode torná-lo público; então nome,
        escola, estado, série, texto, interesses e conquistas ficam visíveis. Publicações aprovadas
        são visíveis a todos; de quem tem perfil privado, sem nome. A moderação vê o conteúdo
        enviado. A administração vê o nome de usuário, o nome exibido, a faixa de idade e a data de
        criação das contas. Não há mensagens privadas.
      </p>
      <h2>Cookies</h2>
      <p>
        Usamos cookies necessários para manter você conectado e, durante a criação da conta, um
        cookie que dura até um dia e lembra a página para onde você queria voltar. A preferência de
        tema fica no seu navegador. Não usamos cookies de publicidade nem ferramentas de
        rastreamento.
      </p>
      <h2>Quem processa os dados</h2>
      <ul>
        <li>Supabase: banco de dados e login, com o banco hospedado em São Paulo.</li>
        <li>Cloudflare: hospedagem do site, o que pode envolver servidores fora do Brasil.</li>
        <li>Google: somente se você escolher entrar com o Google.</li>
      </ul>
      <h2>Por quanto tempo</h2>
      <p>
        Enquanto a conta existir. Ao excluí-la, os dados ligados a ela são apagados do banco. O
        prazo de cópias de segurança e registros técnicos dos fornecedores está a confirmar.
      </p>
      <h2>Seus direitos (LGPD)</h2>
      <p>
        Você pode ver, corrigir, baixar e excluir os seus dados na página Conta, e pedir informações
        ou fazer reclamações pelo contato abaixo. Também pode procurar a Autoridade Nacional de
        Proteção de Dados (ANPD). Pais e responsáveis podem usar o mesmo contato.
      </p>
    </LegalPage>
  );
}
