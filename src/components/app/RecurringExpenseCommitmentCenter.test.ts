import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const ui=await readFile(new URL('./RecurringExpenseCommitmentCenter.tsx',import.meta.url),'utf8');
const screen=await readFile(new URL('./TransactionsScreen.tsx',import.meta.url),'utf8');
const service=await readFile(new URL('../../finance/recurringExpenseCommitments.ts',import.meta.url),'utf8');
const constitution=await readFile(new URL('../../../docs/casa-finance-constitution.md',import.meta.url),'utf8');

test('Gastos surfaces actionable recurring commitments before generic payment tools',()=>{
  assert.match(screen,/RecurringExpenseCommitmentCenter/);
  assert.ok(screen.indexOf('<RecurringExpenseCommitmentCenter')<screen.indexOf('<DirectExpensePaymentAction'));
  assert.match(ui,/Recorrências previstas/);
  assert.match(ui,/Cobranças recorrentes no cartão só usam limite/);
});

test('planned account is context and payment can use another real account',()=>{
  assert.match(ui,/é a que você imaginava usar/i);
  assert.match(ui,/De qual conta o dinheiro saiu\?/);
  assert.match(ui,/Quem pagou com o próprio dinheiro\?/);
  assert.match(ui,/pagar por outra conta/i);
  assert.match(constitution,/Previsto não é realizado/);
});

test('this month value edit is separate from future months',()=>{
  assert.match(ui,/Conferir valor/);
  assert.match(ui,/vale só para esta conta deste mês; os próximos meses não mudam/i);
  assert.match(service,/rpc\('confirm_recurring_expense_occurrence'/);
  assert.match(ui,/mode==='pay'&&parsed>Number\(selected\.remaining_amount\)/);
});

test('payment uses dedicated canonical occurrence settlement command',()=>{
  assert.match(service,/rpc\('settle_recurring_expense_occurrence'/);
  assert.doesNotMatch(service,/from\('money_movements'\)\.insert/);
  assert.doesNotMatch(service,/from\('funding_events'\)\.insert/);
});

test('payment action explains full versus partial settlement before submission',()=>{
  assert.match(ui,/Informar pagamento/);
  assert.match(ui,/Quanto você pagou agora/);
  assert.match(ui,/Pagamento parcial\. Depois de registrar/);
  assert.match(ui,/Este valor quita o saldo restante desta conta/);
  assert.match(ui,/Pagamento .* registrado/);
});

test('successful recurring payment returns a persisted movement receipt with payer and source account',()=>{
  assert.match(ui,/const movementId=await settleRecurringExpenseOccurrence/);
  assert.match(ui,/setPaymentReceipt\(\{movementId,description:selected\.description/);
  assert.match(ui,/Conta de origem:/);
  assert.match(ui,/Pagador:/);
  assert.match(ui,/Identificador do movimento:/);
  assert.match(ui,/Pagamento .* efetivado e registrado/);
});
