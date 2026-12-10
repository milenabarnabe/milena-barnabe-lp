# Página de links das alunas e painel

Página única com todos os links do curso, mais um painel para editar sem mexer em código.

- `/` → página da bio (a de sempre)
- `/linksalunas` → página com os links do curso, que as alunas abrem
- `/admin` → painel (com senha) para editar, adicionar, esconder, reordenar e apagar links

## Colocar no ar (Vercel) — uma vez só

1. Faça o deploy deste projeto na Vercel como de costume (a pasta `api/` vira a função que salva os links).
2. No projeto da Vercel: **Storage → Create → Upstash (Redis)** (plano gratuito) e conecte ao projeto.
   Isso cria sozinho as variáveis `KV_REST_API_URL` e `KV_REST_API_TOKEN`.
3. A senha do painel já vem definida no código: `milenaadmin` (arquivo `api/links.js`). Para trocar, edite essa linha ou crie a variável `ADMIN_PASSWORD` na Vercel, que tem prioridade.
4. Faça um novo deploy (Deployments → Redeploy).
5. Abra `seu-site/admin`, entre com a senha e edite.

## Uso no dia a dia

Entre em `/admin`, altere ou adicione links e toque em **Salvar alterações**. A página já fica atualizada.

## Sem o painel

Enquanto o painel não estiver ligado, a página mostra o que está em `linksalunas/links.json` — dá para editar esse arquivo à mão.
