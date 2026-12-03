# Ligar o formulário do site à planilha do Connect

Cada pessoa que preencher o "Fica por dentro" vira uma linha nova na aba **Cadastros**
da planilha do Connect, com: data do envio, nome, data de nascimento, idade, WhatsApp e área.

Planilha: <https://docs.google.com/spreadsheets/d/17X4bIScqwTJ5QqkNMVWToYNnEuVQ7tHjnIRvVqRZagQ/edit>

A aba **Cadastros** é criada sozinha no primeiro envio, então nada do que já existe na planilha é mexido.
Faça os passos abaixo com uma conta que **pode editar** essa planilha.

## 1. Colar o script

1. Abra a planilha acima.
2. Vá em **Extensões → Apps Script**.
3. Apague o que estiver lá e cole todo o conteúdo de [`apps-script.gs`](apps-script.gs).
4. Clique no ícone de salvar (💾).

## 2. Publicar como app da Web

1. No canto superior direito: **Implantar → Nova implantação**.
2. Em "Selecione o tipo", clique na engrenagem e escolha **App da Web**.
3. Configure:
   - **Executar como:** Eu
   - **Quem pode acessar:** Qualquer pessoa
4. Clique em **Implantar** e autorize com a sua conta.
   - Se aparecer "O Google não verificou este app", clique em **Avançado → Acessar (não seguro)**.
     É normal: o app é de vocês e só grava nessa planilha.
5. Copie a **URL do app da Web** (termina em `/exec`).

## 3. Colar a URL no site

No arquivo `main.js`, troque a linha:

```js
const PLANILHA_URL = '';
```

por:

```js
const PLANILHA_URL = 'https://script.google.com/macros/s/SEU_CODIGO/exec';
```

## 4. Testar

1. Abra a URL `/exec` no navegador: deve aparecer `"Connect IBCB — planilha conectada."`.
2. Preencha o formulário do site. Em alguns segundos aparece a aba **Cadastros** com a linha nova.

## Dúvidas comuns

- **Mudei o script e nada mudou?** Vá em **Implantar → Gerenciar implantações → editar (lápis) →
  Versão: Nova versão → Implantar**. A URL continua a mesma.
- **Quero no Excel:** na planilha, **Arquivo → Fazer download → Microsoft Excel (.xlsx)**.
- **Quero gravar em outra aba:** troque `const ABA = 'Cadastros';` no script e publique uma nova versão.
- **Privacidade:** a planilha tem dados de adolescentes (nome, nascimento, WhatsApp).
  Compartilhe só com a liderança e não deixe o link público.
