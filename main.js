// ── Formulário de contato ──
document.getElementById('contactForm').addEventListener('submit', function (e) {
  e.preventDefault();

  const nome = document.getElementById('nome').value.trim();
  const whatsapp = document.getElementById('whatsapp').value.trim();

  if (!nome || !whatsapp) {
    alert('Por favor, preencha pelo menos o nome e o WhatsApp.');
    return;
  }

  // Esconde o form e mostra mensagem de sucesso
  this.style.display = 'none';
  document.getElementById('formSuccess').style.display = 'block';
});

// ── Smooth scroll para links internos ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
