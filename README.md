# ODR-CON Frontend

Interface React + Vite conectada aos endpoints de autenticação, conversa com a Priscila e registro de relatos do backend Spring Boot.

## Executar localmente

```bash
npm ci
npm run dev
```

Inicie o backend Spring Boot na porta 8080 e execute `npm run dev`. O Vite encaminha as chamadas `/api` para `http://localhost:8080`, então não é necessário configurar CORS para o navegador. Se o backend estiver em outro endereço, defina `VITE_API_PROXY_TARGET` em `.env.local` (use `.env.example` como referência). O frontend fica disponível em `http://localhost:5173` sem deploy no Render.

O login continua dependendo do backend e do banco de dados estarem ativos. Para publicar o frontend no Render, configure `VITE_API_BASE_URL` com a URL pública HTTPS do backend.

## Publicar no Render

O `render.yaml` cria um Static Site. Configure a variável `VITE_API_BASE_URL` com a URL HTTPS pública do backend. No serviço do backend, configure `CORS_ALLOWED_ORIGINS` com a URL de origem HTTPS exata do frontend Render, sem barra final. Ao mudar `VITE_API_BASE_URL`, faça novo deploy do frontend.

Detalhes dos contratos e dos módulos conectados/demonstrativos estão em [`docs/INTEGRACAO_BACKEND.md`](docs/INTEGRACAO_BACKEND.md).

Nunca coloque chaves de IA, senhas ou tokens em variáveis `VITE_*`: elas são públicas no navegador.
