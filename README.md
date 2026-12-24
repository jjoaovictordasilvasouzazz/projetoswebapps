# Rei da Pesca — versão PWA

Aplicativo web instalável (PWA), feito com React e Vite.

## Como executar
1. Instale Node.js 18 ou superior.
2. Abra a pasta do projeto no terminal.
3. Execute `npm install`.
4. Execute `npm run dev`.
5. Abra o endereço indicado pelo Vite.

## Gerar versão para publicação
Execute `npm run build` para gerar o frontend em `dist`. Para vendas, publique o projeto completo na Vercel incluindo a pasta `api`.

Use HTTPS. Depois, abra o endereço no celular para adicionar à tela inicial.

## Instalação no celular
- iPhone: abrir o site publicado no Safari > Compartilhar > Adicionar à Tela de Início.
- Android: abrir no Chrome > menu > Instalar app / Adicionar à tela inicial.

## O que esta versão já tem
- Manifesto PWA e modo de exibição standalone.
- Service worker com cache básico do app shell e recursos visitados.
- Layout responsivo.
- Botão de instalação e instruções para iPhone/Android.
- Diretório demonstrativo, guia de espécies, assistente de pesca e diário local.

## Quiz e acesso vitalício

O fluxo de venda fica em `/quiz`. Enquanto `VITE_KIRVANO_CHECKOUT_URL` estiver vazio, `/` preserva o aplicativo original aberto. Configurar o link e republicar ativa a exigência de licença na raiz e na API de pesqueiros. Configure primeiro a validação de vendas.

O capítulo 01 é gratuito. O guia do aplicativo completo inclui os capítulos 02 e 03. O som é opcional e usa Web Audio e a voz pt-BR disponível no navegador. Os dados do diário, do ranking e dos pesqueiros salvos continuam locais. O Rei Inteligente oferece conversas com IA quando a integração estiver habilitada.

### Configuração da Kirvano na Vercel

1. Crie na Kirvano uma oferta de pagamento único de R$ 47,00, sem assinatura. Configure a página de retorno para `https://SEU-DOMINIO/quiz#acesso`. Oriente o comprador a guardar o código da venda e o e-mail usado no pedido.
2. Copie as variáveis de `.env.example` para as configurações do projeto na Vercel. Use `.env.local` apenas para desenvolvimento. Nunca publique os segredos.
3. Preencha `KIRVANO_PRODUCT_ID` com o identificador do produto e gere dois segredos independentes com `openssl rand -hex 32`, um para `ACCESS_SECRET` e outro para `KIRVANO_WEBHOOK_SECRET`. Preserve o primeiro para manter as licenças existentes.
4. Crie um banco Upstash Redis persistente sem expulsão de chaves, com backup, e configure `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`. O servidor guarda hashes de venda e e-mail sem expiração. Proteja os backups e o acesso ao banco.
5. Configure na Kirvano um webhook HTTPS para `https://SEU-DOMINIO/api/kirvano?token=SEGREDO_DO_WEBHOOK`. Substitua o valor pelo segredo gerado. Restrinja acesso aos logs e oculte a query string. Selecione aprovação, reembolso e chargeback.
6. Antes da venda, valide em homologação o formato dos eventos reais. O adaptador em api/kirvano.js espera `event` (SALE_APPROVED, SALE_REFUNDED ou SALE_CHARGEBACK), `sale_id` e, na aprovação, `customer.email`, `products[].id` e `total_price` de R$ 47,00. Confirme que o código enviado ao comprador corresponde a sale_id, que o token chega e que a Kirvano envia esses campos. Ajuste o adaptador caso sejam diferentes. Teste aprovação, entrada em outro navegador e estorno. Eventos simulados não comprovam a integração real.
7. Cole o link HTTPS da oferta em `VITE_KIRVANO_CHECKOUT_URL` e faça um novo deploy. Essa variável é pública e só controla o redirecionamento. A chave de mapas `GOOGLE_MAPS_API_KEY` continua no servidor.

### Acesso e limites

Em “Já comprei”, o comprador usa e-mail e código da venda como credenciais. Mantenha o código privado. O retorno do checkout sozinho não libera acesso. O cookie assinado dura um ano e pode ser renovado sem pagamento. O servidor verifica a licença ao abrir o app e ao buscar pesqueiros. É necessária conexão para validar o acesso. Não há sincronização do diário entre dispositivos.

A interface e os capítulos são distribuídos no JavaScript público. O bloqueio visual não impede extração do material estático. Para conteúdo confidencial, sirva os dados em endpoints protegidos. O app aberto pode continuar exibindo dados locais até ser recarregado após estorno.

### Testes

Use `npm run build` e `node --test`. O Vite sozinho executa a interface. Para testar as funções de servidor, use Vercel Dev ou um deploy de homologação.

## Rei Inteligente com IA

A aba conversa com o AI Gateway pelo servidor (`/api/assistant`) e exige uma licença válida mesmo quando a raiz está aberta. A interface não usa respostas simuladas. A conversa fica na sessão do navegador; perguntas e histórico recente são enviados ao provedor de IA. Não há consulta de clima, GPS ou internet pelo modelo.

A IA vem desabilitada para evitar despesas sem autorização. Antes de ativar, valide o fluxo real de compra e licença, configure o Redis já usado pelo projeto, confirme o OIDC e o orçamento/limites financeiros no Vercel AI Gateway. Configure `AI_GATEWAY_MODEL` com um modelo compatível (padrão: `openai/gpt-4.1-mini`) e `FISHING_AI_ENABLED=true` somente após aprovar o gasto. Na Vercel, o OIDC é preferido; fora dela use `AI_GATEWAY_API_KEY` como segredo de servidor. Não use prefixo `VITE_` para credenciais da IA. Faça novo deploy.

O endpoint limita a 10 consultas por licença por dia, 100 por dia no aplicativo e 1000 por mês (UTC), com reservas atômicas no Redis. Uma tentativa que chega ao modelo pode consumir a cota mesmo se falhar. Os limites são operacionais, não substituem um orçamento financeiro no provedor. Para homologar, use uma licença de teste válida em ambiente separado e faça uma consulta real somente após aprovar o consumo.
