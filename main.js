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
const form = document.getElementById('contactForm');
const success = document.getElementById('formSuccess');
const whatsapp = document.getElementById('whatsapp');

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
  idade:    (v) => (v !== '' && +v >= 10 && +v <= 35) || 'Informe uma idade entre 10 e 35.',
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
  field.addEventListener(field.tagName === 'SELECT' ? 'change' : 'input', () => {
    if (form.elements[name].getAttribute('aria-invalid') === 'true') validate(name);
  });
});

// TODO: conectar a um destino real (Google Forms/Sheets, Formspree, e-mail…).
// Hoje os dados não são enviados para lugar nenhum.
async function enviarCadastro(dados) {
  console.info('Cadastro Connect:', dados);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const invalid = Object.keys(rules).filter((name) => !validate(name));
  if (invalid.length) {
    form.elements[invalid[0]].focus();
    return;
  }

  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  await enviarCadastro(Object.fromEntries(new FormData(form)));

  form.hidden = true;
  success.hidden = false;
  success.focus();
});

// ── Ano no rodapé ──
document.getElementById('ano').textContent = new Date().getFullYear();
