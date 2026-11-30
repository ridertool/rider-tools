// node --test dream.test.mjs — 토스 결제·Claude API를 가짜로 바꿔서 유료 꿈풀이 흐름을 확인
import test from 'node:test';
import assert from 'node:assert/strict';
import handler, { dreamFingerprint } from './api/dream.mjs';

process.env.ANTHROPIC_API_KEY = 'test-key';
process.env.TOSS_SECRET_KEY = 'test_sk_dummy';

const READING = { title: '복이 굴러오는 돼지꿈', verdict: '대길몽', score: 130, summary: '좋아요', symbols: [{ name: '돼지', meaning: '재물' }], traditional: 't', psychology: 'p', fortunes: { money: 'm', love: 'l', work: 'w', health: 'h' }, advice: 'a', caution: 'c', lucky: { numbers: [3, 3, 50, 7, 12, 1, 44, 20], color: '노랑', direction: '동', item: '지갑' } };

function mock({ toss = 'ok', ai = 'ok' } = {}) {
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    url = String(url); calls.push({ url, body: init.body });
    const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
    if (url.endsWith('/v1/payments/confirm')) return toss === 'ok' ? json(200, { status: 'DONE' }) : json(400, { code: 'REJECT_CARD_PAYMENT', message: '거절' });
    if (url.includes('/cancel')) return json(200, { status: 'CANCELED' });
    if (url.includes('/v1/messages')) {
      if (ai !== 'ok') return json(500, { type: 'error', error: { type: 'api_error', message: 'boom' } });
      return json(200, { id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-opus-5-5', stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(READING) }], usage: { input_tokens: 1, output_tokens: 1 } });
    }
    throw new Error('unexpected ' + url);
  };
  return calls;
}
function call(method, body) {
  return new Promise(done => {
    const res = { headers: {}, code: 0, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(b) { done({ code: this.code, body: b }); }, end() { done({ code: this.code }); } };
    handler({ method, headers: { origin: 'https://riderstool.com' }, body }, res);
  });
}
const text = '커다란 돼지가 집으로 들어왔어요';
const pay = { paymentKey: 'pk_1', orderId: `dream_${dreamFingerprint(text)}_abc12345`, amount: 2900 };

test('GET은 결제 가능 여부와 가격을 알려줌', async () => {
  const r = await call('GET');
  assert.deepEqual(r.body, { enabled: true, price: 2900 });
});

test('결제 승인되면 풀이를 돌려주고 숫자·점수를 정리함', async () => {
  const calls = mock();
  const r = await call('POST', { text, feeling: '기뻤어요', ...pay });
  assert.equal(r.code, 200);
  assert.equal(r.body.reading.verdict, '대길몽');
  assert.equal(r.body.reading.score, 100);
  assert.deepEqual(r.body.reading.lucky.numbers, [1, 3, 7, 12, 20, 44]);
  const sent = JSON.parse(calls.find(c => c.url.includes('/v1/messages')).body);
  assert.equal(sent.model, 'claude-opus-5-5');
  assert.match(sent.messages[0].content, /기뻤어요/);
});

test('결제한 꿈과 다른 꿈이면 거절 (결제 재사용 방지)', async () => {
  mock();
  const r = await call('POST', { text: '다른 꿈 내용입니다', ...pay });
  assert.equal(r.body.code, 'TEXT_MISMATCH');
});

test('금액이 다르면 거절', async () => {
  mock();
  const r = await call('POST', { text, ...pay, amount: 100 });
  assert.equal(r.body.code, 'INVALID_PAYMENT');
});

test('결제 실패면 402, AI 호출 안 함', async () => {
  const calls = mock({ toss: 'fail' });
  const r = await call('POST', { text, ...pay });
  assert.equal(r.code, 402);
  assert.ok(!calls.some(c => c.url.includes('/v1/messages')));
});

test('AI 실패하면 결제를 자동 취소', async () => {
  const calls = mock({ ai: 'fail' });
  const r = await call('POST', { text, ...pay });
  assert.equal(r.code, 502);
  assert.equal(r.body.refunded, true);
  assert.ok(calls.some(c => c.url.includes('/pk_1/cancel')));
});
