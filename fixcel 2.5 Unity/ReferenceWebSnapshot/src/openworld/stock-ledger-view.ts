import {RESOURCES,type ResourceId} from './homestead.ts';
import type {StockLedger} from './stock-ledger.ts';

/** The report reads saved aggregates, never adjusts inventory or simulates production. */
export function stockLedgerView(ledger:StockLedger,label='Kho lãnh địa'){
 const box=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Sổ thu–chi · '+label;box.append(summary);
 const note=document.createElement('p');note.textContent='Nhập / xuất thực tế trong 7 ngày gần nhất. Xuất gồm sử dụng, chuyển đi và thực phẩm hết hạn; số dư ban đầu không tính là sản lượng.';box.append(note);
 const select=document.createElement('select');select.setAttribute('aria-label','Ngày xem sổ '+label);
 for(let day=ledger.day;day>=Math.max(1,ledger.day-6);day--)select.add(new Option('Ngày '+day+(day===ledger.day?' · hôm nay':''),String(day)));
 const report=document.createElement('div');report.className='stock-ledger-report';report.setAttribute('aria-live','polite');box.append(select,report);
 const render=()=>{report.replaceChildren();const day=Number(select.value),items=ledger.snapshot().days.find(row=>row.day===day)?.items??{},entries=Object.entries(items).filter(([,v])=>v.received||v.spent).sort(([a],[b])=>RESOURCES[a as ResourceId].localeCompare(RESOURCES[b as ResourceId],'vi'));
  if(!entries.length){const empty=document.createElement('p');empty.textContent='Chưa ghi nhận hàng nhập hoặc xuất trong ngày này.';report.append(empty);return;}
  const table=document.createElement('table'),caption=document.createElement('caption');caption.textContent=label+' · ngày '+day;table.append(caption);
  const head=document.createElement('thead'),tr=document.createElement('tr');for(const title of ['Vật phẩm','Nhập','Xuất','Chênh lệch']){const th=document.createElement('th');th.scope='col';th.textContent=title;tr.append(th);}head.append(tr);table.append(head);
  const body=document.createElement('tbody');for(const [id,v]of entries){const row=document.createElement('tr'),name=document.createElement('th');name.scope='row';name.textContent=RESOURCES[id as ResourceId];row.append(name);for(const n of [v.received,v.spent,v.received-v.spent]){const cell=document.createElement('td');cell.textContent=String(n);row.append(cell);}body.append(row);}table.append(body);report.append(table);
 };select.onchange=render;render();return box;
}
