# Ligar o formulário do site a uma planilha

Cada pessoa que preencher o "Fica por dentro" vira uma linha nova na planilha,
com: data do envio, nome, data de nascimento, idade, WhatsApp e área de interesse.

Usa Google Planilhas + Apps Script (grátis). Dá pra baixar como Excel quando quiser.

## 1. Criar a planilha

1. Entre com a conta Google do Connect (ou de quem vai cuidar dos cadastros).
2. Abra <https://sheets.new> e dê um nome, por exemplo **Cadastros Connect**.

## 2. Colar o script

1. Na planilha, vá em **Extensões → Apps Script**.
2. Apague o que estiver lá e cole todo o conteúdo de [`apps-script.gs`](apps-script.gs).
3. Clique no ícone de salvar (💾).

## 3. Publicar como app da Web

1. No canto superior direito: **Implantar → Nova implantação**.
2. Em "Selecione o tipo", clique na engrenagem e escolha **App da Web**.
3. Configure:
   - **Executar como:** Eu
   - **Quem pode acessar:** Qualquer pessoa
4. Clique em **Implantar** e autorize com a sua conta.
   - Se aparecer "O Google não verificou este app", clique em **Avançado → Acessar (não seguro)**.
     É normal: o app é seu e só grava nesta planilha.
5. Copie a **URL do app da Web** (termina em `/exec`).

## 4. Colar a URL no site

No arquivo `main.js`, troque a linha:

```js
const PLANILHA_URL = '';
```

por:

```js
const PLANILHA_URL = 'https://script.google.com/macros/s/SEU_CODIGO/exec';
```

## 5. Testar

1. Abra a URL `/exec` no navegador: deve aparecer `"Connect IBCB — planilha conectada."`.
2. Preencha o formulário do site. Em alguns segundos aparece uma linha na aba **Cadastros**.

## Dúvidas comuns

- **Mudei o script e nada mudou?** Vá em **Implantar → Gerenciar implantações → editar (lápis) →
  Versão: Nova versão → Implantar**. A URL continua a mesma.
- **Quero no Excel:** na planilha, **Arquivo → Fazer download → Microsoft Excel (.xlsx)**.
  (Gravar direto no Excel Online exige o Power Automate com conector pago, por isso usamos o Google.)
- **Privacidade:** a planilha tem dados de adolescentes (nome, nascimento, WhatsApp).
  Compartilhe só com a liderança e não deixe o link público.
