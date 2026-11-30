# Expresso LGPD — versão GitHub Pages

Jogo de verdadeiro ou falso sobre LGPD da DPOnet. Projeto da equipe de Marketing; texto do mês por Isabella (Privacidade).

## 1. Publicar o jogo
1. Crie um repositório no GitHub e envie todos os arquivos desta pasta (menos `apps-script.gs`, que é opcional no repositório).
2. No repositório: **Settings > Pages > Source: Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. O jogo fica em `https://<usuario>.github.io/<repositorio>/`.

Sem o passo 2 abaixo, o jogo funciona só no modo Casual (recorde salvo no navegador).

## 2. Ligar o ranking e a Competição (planilha Google)
1. Crie uma planilha Google (pode ser no Drive da empresa).
2. **Extensões > Apps Script**, apague o conteúdo e cole o código de `apps-script.gs`. Salve.
3. **Implantar > Nova implantação > Tipo: App da Web**. Executar como: **Eu**. Quem pode acessar: **Qualquer pessoa**. Implantar e autorizar.
4. Copie a URL que termina em `/exec` e cole em `config.js`, em `API_URL`. Envie a alteração ao GitHub.

Os dados ficam na aba `scores` da planilha (e-mail, nome e resultados). Para apurar o vencedor do mês, abra o Ranking > Competição no jogo.

## Rotina mensal
- `facts.js`: trocar `MONTH_TEXT` (texto do mês, com `author`), `MONTHLY` (perguntas do texto) e `BONUS` (campanha do mês).
- `champions.js`: depois da apuração, some 1 vitória ao campeão (nível de desafio), defina a chefona (`BOSS`) e acrescente o pódio do mês em `HALL_OF_FAME`. Os e-mails ficam como código: gere com `xlCode("email")` no Console do navegador (F12).
- Fotos no ranking: no Apps Script, ative **Serviços > People API** e use o `apps-script.gs` atual.
- `config.js`: `EMAIL_DOMAIN` limita o ranking a e-mails `@dponet.com.br`.
