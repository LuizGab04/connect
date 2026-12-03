// ── Navegação: fundo ao rolar ──
const header = document.querySelector('.nav');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// ── Menu mobile ──
const toggle = document.querySelector('.nav__toggle');
const menu = document.getElementById('menu');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  document.body.classList.toggle('menu-open', open);
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
    setMenu(false);
    toggle.focus();
  }
});
window.matchMedia('(min-width: 961px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

// ── Animação de entrada ao rolar ──
const revealEls = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-in'));
}

// ── Formulário ──

// URL do "App da Web" do Google Apps Script que grava na planilha.
// Passo a passo em planilha/COMO-CONFIGURAR.md. Enquanto estiver vazia,
// o formulário funciona mas os dados só aparecem no console do navegador.
const PLANILHA_URL = 'https://script.google.com/macros/s/AKfycbxXvRpDGSP5TZB6TiW6t9gwBpl5W263acSciPigvRgCZi2Eh-o04yK9yK4cNS9Wb4p_1A/exec';

const form = document.getElementById('contactForm');
const success = document.getElementById('formSuccess');
const formErro = document.getElementById('form-erro');
const whatsapp = document.getElementById('whatsapp');
const nascimento = document.getElementById('nascimento');

// Não deixa escolher data no futuro
const hoje = new Date();
nascimento.max = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;

function idadeEm(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number);
  const agora = new Date();
  let idade = agora.getFullYear() - ano;
  const mesAtual = agora.getMonth() + 1;
  if (mesAtual < mes || (mesAtual === mes && agora.getDate() < dia)) idade--;
  return idade;
}

const paraBR = (iso) => iso.split('-').reverse().join('/');

// Máscara: (61) 98765-4321
whatsapp.addEventListener('input', () => {
  const d = whatsapp.value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) { whatsapp.value = d; return; }
  const split = d.length > 10 ? 7 : 6;
  whatsapp.value = d.length <= split
    ? `(${d.slice(0, 2)}) ${d.slice(2)}`
    : `(${d.slice(0, 2)}) ${d.slice(2, split)}-${d.slice(split)}`;
});

const rules = {
  nome:     (v) => v.trim().length >= 2 || 'Conta pra gente o seu nome.',
  nascimento: (v) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return 'Informe sua data de nascimento.';
    const idade = idadeEm(v);
    return (idade >= 5 && idade <= 100) || 'Confere a data de nascimento.';
  },
  whatsapp: (v) => v.replace(/\D/g, '').length >= 10 || 'Informe o WhatsApp com DDD.',
  area:     (v) => v !== '' || 'Escolhe uma área (ou “Ainda não sei”).',
};

function validate(name) {
  const field = form.elements[name];
  const result = rules[name](field.value);
  const error = document.getElementById(`${name}-erro`);
  const ok = result === true;
  field.setAttribute('aria-invalid', String(!ok));
  if (ok) field.removeAttribute('aria-describedby');
  else field.setAttribute('aria-describedby', error.id);
  error.textContent = ok ? '' : result;
  return ok;
}

// Revalida enquanto a pessoa corrige um campo com erro
Object.keys(rules).forEach((name) => {
  const field = form.elements[name];
  const evento = field.tagName === 'SELECT' || field.type === 'date' ? 'change' : 'input';
  field.addEventListener(evento, () => {
    if (field.getAttribute('aria-invalid') === 'true') validate(name);
  });
});

// Envia para o Google Apps Script. "no-cors" porque o Apps Script responde
// por redirecionamento; a linha é gravada mesmo sem a página ler a resposta.
async function enviarCadastro(dados) {
  if (!PLANILHA_URL) {
    console.warn('Planilha ainda não configurada (PLANILHA_URL vazio). Cadastro:', dados);
    throw new Error('sem-planilha');
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    await fetch(PLANILHA_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: new URLSearchParams(dados),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

function mostrarSucesso() {
  form.hidden = true;
  success.hidden = false;
  success.focus();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formErro.textContent = '';

  const invalid = Object.keys(rules).filter((name) => !validate(name));
  if (invalid.length) {
    form.elements[invalid[0]].focus();
    return;
  }

  // Campo invisível preenchido = robô. Finge que deu certo e não envia.
  if (form.elements.site.value) return mostrarSucesso();

  const dados = {
    nome: form.elements.nome.value.trim(),
    nascimento: paraBR(nascimento.value),
    idade: String(idadeEm(nascimento.value)),
    whatsapp: whatsapp.value.trim(),
    area: form.elements.area.value,
  };

  const button = form.querySelector('[type="submit"]');
  const textoOriginal = button.innerHTML;
  button.disabled = true;
  button.textContent = 'Enviando…';

  try {
    await enviarCadastro(dados);
    mostrarSucesso();
  } catch (err) {
    formErro.textContent = err.message === 'sem-planilha'
      ? 'O cadastro pelo site está fora do ar no momento. Chama a gente no Instagram @connect_ibcb!'
      : 'Não deu pra enviar agora. Confere sua internet e tenta de novo.';
    button.disabled = false;
    button.innerHTML = textoOriginal;
  }
});

// ── Ano no rodapé ──
document.getElementById('ano').textContent = new Date().getFullYear();
