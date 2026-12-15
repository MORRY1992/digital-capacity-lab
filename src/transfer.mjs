import {bytes, numeric} from './core.mjs';

export const limit = 100e12;
export function validSize(value) {
  return Number.isFinite(value) && value >= 1 && value <= limit;
}
function positive(value, min, max) {
  const n = numeric(value, max);
  if (n < min) throw new Error(min + '以上の数値を入力してください。');
  return n;
}

export function transfer({amount, unit, speed, deadline, ratio, prep, alternate}) {
  const size = bytes(amount, unit);
  if (!validSize(size)) throw new Error('容量は1バイトから100 TBまでです。');
  const rate = positive(speed, 0.01, 100000);
  const seconds = positive(deadline, 0.01, 10080) * 60;
  const reduced = positive(ratio, 0.01, 100) / 100;
  const overhead = numeric(prep, 10080) * 60;
  const other = positive(alternate, 0.01, 100000);
  const mbits = size * 8 / 1e6;
  const original = mbits / rate;
  const encode = original * reduced;
  const light = overhead + encode;
  const compare = mbits / other;
  return {original, light, encode, overhead, compare, seconds,
    required: mbits / seconds, maxBytes: seconds * rate * 1e6 / 8};
}
export function duration(value) {
  if (!Number.isFinite(value) || value < 0) throw new Error('時間が範囲外です。');
  const t = Math.ceil(value);
  const d = Math.floor(t/86400), h = Math.floor(t/3600)%24, m = Math.floor(t/60)%60;
  return (d ? d.toLocaleString('ja-JP')+'日' : '')+(h ? h+'時間' : '')+
    (m ? m+'分' : '')+(t%60 || !t ? t%60+'秒' : '');
}
export function totalCost({monthly, initial, extra, discount}) {
  return 24 * numeric(monthly, 1000000, true) + numeric(initial, 10000000, true)
    + numeric(extra, 10000000, true) - numeric(discount, 10000000, true);
}
