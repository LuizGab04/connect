/**
 * Connect IBCB — recebe os cadastros do site e grava na planilha.
 *
 * Cole este código em Extensões → Apps Script, DENTRO da planilha que vai
 * receber os cadastros. Apague qualquer outro código do projeto antes.
 * Passo a passo completo em COMO-CONFIGURAR.md (mesma pasta).
 *
 * A linha abaixo faz o Google pedir permissão só para ESTA planilha
 * (e não para todas as planilhas da conta):
 * @OnlyCurrentDoc
 */

// Aba onde as linhas entram. É criada sozinha, com cabeçalho, se não existir.
// Nenhuma outra aba da planilha é lida, alterada ou apagada.
const ABA = 'Cadastros';
const COLUNAS = ['Recebido em', 'Nome', 'Data de nascimento', 'Idade', 'WhatsApp', 'Área de interesse'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // evita linhas trocadas se duas pessoas enviarem juntas

  try {
    const p = (e && e.parameter) || {};

    // Campo invisível do formulário: se veio preenchido, é robô.
    if (p.site) return resposta({ ok: true });

    const planilha = SpreadsheetApp.getActiveSpreadsheet();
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

    // Só responde "ok": nenhum dado da planilha é devolvido para o site.
    return resposta({ ok: true });
  } catch (err) {
    return resposta({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

// Abrir a URL do app no navegador mostra só esta mensagem (bom pra testar).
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
