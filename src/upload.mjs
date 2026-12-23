import {readBackupFragment, format} from './core.mjs';
import {transfer, validSize, duration, totalCost} from './transfer.mjs';

const el = id => document.getElementById(id);
const form = el('send-form');
const render = (id, text) => { el(id).textContent = text; };
const values = f => Object.fromEntries(new FormData(f));
const fields = ['amount','unit','speed','deadline','ratio','prep','alternate'];
const examples = [[10,'GB',20,30,25,14,100],[150,'MB',10,5,50,1,30],[2,'GB',8,20,40,3,40]];
let calculated = false;
const clearConditions = () => ['send-amount','send-speed','send-deadline'].forEach(id=>render(id,''));
// Page-local signals only. No transport, storage, identity or form values.
function signal(name) {
  document.dispatchEvent(new CustomEvent('capacity:'+name));
}
function calculate(user=false) {
  calculated = false;
  clearConditions();
  el('report').hidden = true;
  el('send-jump').hidden = true;
  render('send-error','');
  try {
    const v = values(form);
    const r = transfer(v);
    render('send-amount','合計容量：'+Number(v.amount).toLocaleString('ja-JP')+' '+v.unit);
    render('send-speed','平均上り：'+Number(v.speed).toLocaleString('ja-JP')+' Mbps');
    render('send-deadline','残り時間：'+Number(v.deadline).toLocaleString('ja-JP')+' 分');
    const rows = [['原本',r.original],['軽量版＋書き出し',r.light],['別の速度で原本',r.compare]];
    const longest = Math.max(r.seconds, ...rows.map(([,s])=>s));
    const scale = x => (x / longest * 100) + '%';
    const verdict = t => t > r.seconds ? duration(t-r.seconds)+'超過' :
      r.seconds-t < 1 ? '余裕なし' : '残り'+duration(Math.floor(r.seconds-t));
    render('send-main',duration(r.original));
    render('send-head','原本の送信時間 ・ '+verdict(r.original));
    render('send-rate','原本を時間内に送る目安は平均上り '+
      (Math.ceil(r.required*100)/100).toLocaleString('ja-JP')+' Mbps 以上');
    render('send-limit','今の速度で送れる量は約 '+format(r.maxBytes)+' です。');
    el('send-bars').replaceChildren();
    for (const [label,time] of rows) {
      const item = document.createElement('div');
      const line = document.createElement('div');
      const title = document.createElement('span');
      const value = document.createElement('b');
      title.textContent = label;
      value.textContent = duration(time)+'（'+verdict(time)+'）';
      line.append(title,value);
      const track = document.createElement('div');
      track.className = 'send-track';
      track.setAttribute('aria-hidden','true');
      const bar = document.createElement('i');
      bar.style.width = scale(time);
      if (time>r.seconds) bar.className = 'late';
      const mark = document.createElement('span');
      mark.style.left = scale(r.seconds);
      track.append(bar,mark);
      item.append(line,track);
      el('send-bars').append(item);
    }
    render('breakdown','軽量版は書き出し '+duration(r.overhead)+' ＋ 送信 '+duration(r.encode)+'。');
    render('recommend',r.original < r.seconds ? '原本で収まる計算です。速度低下や送信先の処理に備え、早めに始めましょう。' :
      r.light < r.seconds ? '原本が必須でなければ、軽量版を先に送れるか相手に確認しましょう。' :
      '今の回線ではどちらも余裕がありません。必要な本数に絞るか、締切を相談しましょう。');
    el('report').hidden = false;
    render('send-jump','原本 '+duration(r.original)+' ・ '+verdict(r.original)+' ↓');
    el('send-jump').hidden = false;
    if (user) {
      calculated = true;
      signal('upload_complete');
      el('report').focus();
    }
  } catch (e) {
    render('send-error',e.message);
  }
}
function clear() {
  calculated = false;
  clearConditions();
  el('report').hidden = true;
  el('send-jump').hidden = true;
  render('handover','');
  render('send-error','条件が変わりました。もう一度計算してください。');
}
form.addEventListener('input', clear);
form.addEventListener('change', clear);
form.addEventListener('submit', e=>{e.preventDefault();calculate(true);});
document.querySelectorAll('[data-example]').forEach((b,i)=>b.addEventListener('click',()=>{
  fields.forEach((field,j)=>{el(field).value=examples[i][j];});
  render('handover','例を反映しました。数値は仮定です。');
  calculate();
}));
el('home-compare').addEventListener('toggle',e=>{
  if (e.target.open && calculated) signal('home_compare_open');
});

const costs = el('costs');
costs.addEventListener('input',()=>render('cost-result',''));
costs.addEventListener('submit',e=>{
  e.preventDefault();
  const v = values(costs);
  const yen = x => x.toLocaleString('ja-JP')+'円';
  try {
    const [a,b] = ['a','b'].map(prefix=>totalCost(Object.fromEntries(
      ['monthly','initial','extra','discount'].map(key=>[key,v[prefix+key]]))));
    if (Math.min(a,b)<0) throw new Error('割引額が費用を上回ります。入力を確認してください。');
    render('cost-result','24か月総額　現在 '+yen(a)+' ／ 候補 '+yen(b)+'。'+
      (a===b?'同額です。':'候補の方が'+yen(Math.abs(a-b))+(b<a?'安く':'高く')+'なります。'));
    if (calculated) signal('home_compare_complete');
  } catch (error) {render('cost-result',error.message);}
});
function handover() {
  clear();
  const data = readBackupFragment(location.hash);
  const count = Number(location.hash.slice(10));
  history.replaceState(null,'',location.pathname+location.search);
  if (data && validSize(count)) {
    el('amount').value = data.original;
    el('unit').value = data.unit;
    render('handover','合計容量を引き継ぎました。速度と残り時間を入力してください。');
    calculate();
  } else {
    el('amount').value = '';
    render('send-error','容量を引き継げませんでした。合計容量を入力してください。');
  }
}
if (location.hash.startsWith('#capacity=')) handover();
else calculate();
window.addEventListener('hashchange',()=>{
  if (location.hash.startsWith('#capacity=')) handover();
});
