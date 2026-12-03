/**
 * Connect IBCB — recebe os cadastros do site e grava na planilha.
 *
 * Cole este código em Extensões → Apps Script, dentro da planilha.
 * Passo a passo completo em COMO-CONFIGURAR.md (mesma pasta).
 */

// Planilha do Connect que recebe os cadastros
// https://docs.google.com/spreadsheets/d/17X4bIScqwTJ5QqkNMVWToYNnEuVQ7tHjnIRvVqRZagQ/edit
const PLANILHA_ID = '17X4bIScqwTJ5QqkNMVWToYNnEuVQ7tHjnIRvVqRZagQ';

// Aba onde as linhas entram (é criada sozinha, com cabeçalho, se não existir)
const ABA = 'Cadastros';
const COLUNAS = ['Recebido em', 'Nome', 'Data de nascimento', 'Idade', 'WhatsApp', 'Área de interesse'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // evita linhas trocadas se duas pessoas enviarem juntas

  try {
    const p = (e && e.parameter) || {};

    // Campo invisível do formulário: se veio preenchido, é robô.
    if (p.site) return resposta({ ok: true });

    const planilha = SpreadsheetApp.openById(PLANILHA_ID);
    const aba = planilha.getSheetByName(ABA) || planilha.insertSheet(ABA);

    if (aba.getLastRow() === 0) {
      aba.appendRow(COLUNAS);
      aba.getRange(1, 1, 1, COLUNAS.length).setFontWeight('bold');
      aba.setFrozenRows(1);
    }

    aba.appendRow([
      new Date(),
      limpar(p.nome, 80),
      limpar(p.nascimento, 10),
      limpar(p.idade, 3),
      limpar(p.whatsapp, 20),
      limpar(p.area, 40),
    ]);

    return resposta({ ok: true });
  } catch (err) {
    return resposta({ ok: false, erro: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Abrir a URL do app no navegador mostra esta mensagem (bom pra testar).
function doGet() {
  return resposta({ ok: true, info: 'Connect IBCB — planilha conectada.' });
}

// Corta textos longos e impede que algo digitado vire fórmula na planilha.
function limpar(valor, max) {
  const texto = String(valor || '').trim().slice(0, max);
  return /^[=+\-@]/.test(texto) ? "'" + texto : texto;
}

function resposta(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
