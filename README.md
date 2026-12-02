# Rei da Pesca — versão PWA

Aplicativo web instalável (PWA), feito com React e Vite.

## Como executar
1. Instale Node.js 18 ou superior.
2. Abra a pasta do projeto no terminal.
3. Execute `npm install`.
4. Execute `npm run dev`.
5. Abra o endereço indicado pelo Vite.

## Gerar versão para publicação
Execute `npm run build`. Os arquivos finais ficam na pasta `dist`.

Publique a pasta `dist` em uma hospedagem que ofereça HTTPS (por exemplo, Vercel, Netlify ou serviço equivalente). Depois, abra o endereço no celular para adicionar à tela inicial.

## Instalação no celular
- iPhone: abrir o site publicado no Safari > Compartilhar > Adicionar à Tela de Início.
- Android: abrir no Chrome > menu > Instalar app / Adicionar à tela inicial.

## O que esta versão já tem
- Manifesto PWA e modo de exibição standalone.
- Service worker com cache básico do app shell e recursos visitados.
- Layout responsivo.
- Botão de instalação e instruções para iPhone/Android.
- Diretório demonstrativo, guia de espécies, orientador inicial e diário local.

## Limitações importantes
Esta ainda é uma versão demonstrativa. Os registros ficam no próprio navegador/aparelho. Não há login, banco de dados online, painel administrativo, mapa real, IA conectada ou publicação na internet. Os pesqueiros de exemplo não são estabelecimentos confirmados. Para lançar nacionalmente, será necessário conectar uma base de dados e validar os cadastros.
