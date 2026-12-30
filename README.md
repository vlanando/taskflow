# TaskFlow — Kanban PWA

Aplicativo web instalável, responsivo e preparado para uso offline.

## Publicar gratuitamente no GitHub Pages

1. Crie uma conta em https://github.com/ (se ainda não tiver).
2. Crie um repositório novo, por exemplo `taskflow`.
3. Extraia todos os arquivos deste ZIP.
4. Envie os arquivos e a pasta `icons` para a raiz do repositório.
5. No GitHub, abra **Settings → Pages**.
6. Em **Build and deployment**, escolha **Deploy from a branch**.
7. Selecione a branch `main` e a pasta `/ (root)`, depois clique em **Save**.
8. Aguarde a publicação. O GitHub mostrará o endereço do aplicativo na página Pages.

## Instalar

- **Android:** abra o endereço publicado no Chrome e escolha “Instalar app” ou “Adicionar à tela inicial”.
- **iPhone/iPad:** abra no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”.
- **Computador:** abra no Chrome ou Edge e use o ícone de instalação na barra de endereço, quando disponível.

Abra o app uma vez com internet para baixar os arquivos necessários ao modo offline. Depois disso, as telas principais e os dados locais podem ser usados sem conexão.

## Importante sobre dados e WhatsApp

- As tarefas e a equipe são salvas localmente no navegador/dispositivo. Não existe sincronização automática entre celular e computador nesta versão.
- Para compartilhar os mesmos dados em vários dispositivos, será necessário adicionar autenticação e um banco de dados online.
- O WhatsApp precisa de internet para abrir e enviar mensagens.
- O primeiro carregamento e a instalação exigem conexão. O modo offline depende de o app já ter sido aberto online pelo menos uma vez.
- O app usa armazenamento local do navegador. Evite limpar os dados do site se quiser preservar suas informações. Faça cópias de segurança periódicas.

## Recursos

- Quadro Kanban com arrastar e soltar no computador e toque/arraste no celular.
- Cadastro de pessoas e tarefas, responsáveis, prioridades, links e descrições.
- Resumo de tarefas para WhatsApp.
- Layout adaptável para celular e computador.
- PWA com cache offline via Service Worker.
