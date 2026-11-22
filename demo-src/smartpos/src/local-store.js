import { storage } from '../../shared/storage';
const disk = storage('smartpos');
const root = 'artifacts/demo/public/data/';
const today = new Date().toISOString();
const dayKey = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Lima', year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function seed() {
  const rows = {};
  for (const [id,name,price,cost] of [['arroz','Arroz extra 1 kg',4.5,3.6],['aceite','Aceite vegetal 1 L',9,7.5],['leche','Leche evaporada',4.2,3.5],['azucar','Azúcar rubia 1 kg',3.8,3],['pan','Pan francés',0.3,0.2],['huevos','Huevos (unidad)',0.6,0.4]]) rows[root+'products/'+id] = {name,price,cost,createdAt:today};
  for (const [id,customerName,totalOwed,envasesOwed] of [['ana','Ana Torres',32.5,2],['luis','Luis Mendoza',18,0],['rosa','Rosa Salazar',45.2,1]]) {
    rows[root+'fiados/'+id] = {customerName,totalOwed,envasesOwed,createdAt:today,updatedAt:today};
    rows[root+'fiados/'+id+'/history/initial'] = {amount:totalOwed,type:'fiado',note:'Compra de abarrotes (ejemplo)',date:today,envasesDelta:envasesOwed,garantia:0,registeredBy:'Visitante demo'};
  }
  for (const [id,type,amount,note] of [['v1','ingreso',85.5,'Ventas de abarrotes'],['v2','ingreso',42,'Ventas de bebidas'],['g1','gasto',25,'Compra a proveedor']]) rows[root+'caja/'+id] = {type,amount,note,date:today,dayKey,registeredBy:'Visitante demo'};
  return rows;
}
let records; try { records = JSON.parse(disk.getItem('records')) || seed(); } catch { records=seed(); }
const listeners = new Set();
const ref = (...args) => ({ path: args.flatMap(a => a?.path ? [a.path] : typeof a==='string' ? [a] : []).join('/') });
export const db = {};
export const collection = ref;
export const doc = (...args) => {
  const r=ref(...args);
  if (r.path.split('/').length % 2 === 1) r.path += '/' + crypto.randomUUID();
  return r;
};
const snapshot = r => ({id:r.path.split('/').at(-1),exists:()=>Object.hasOwn(records,r.path),data:()=>structuredClone(records[r.path])});
function publish() { disk.setItem('records',JSON.stringify(records)); for (const notify of listeners) notify(); }
export async function getDoc(r) {return snapshot(r);}
export function onSnapshot(r,callback) {
  const notify = () => callback({docs:Object.keys(records).filter(k=>k.startsWith(r.path+'/')&&!k.slice(r.path.length+1).includes('/')).map(path=>snapshot({path}))});
  listeners.add(notify); notify(); return ()=>listeners.delete(notify);
}
export async function setDoc(r,data,options={}) {records[r.path]=options.merge?{...records[r.path],...data}:structuredClone(data);publish();}
export async function updateDoc(r,data) {if(!records[r.path])throw Error('El registro ya no existe.');await setDoc(r,data,{merge:true});}
export async function addDoc(r,data) {const d=doc(r);await setDoc(d,data);return d;}
export async function deleteDoc(r) {delete records[r.path];publish();}
export async function runTransaction(_db,callback) {
  const pending=[];
  await callback({get:async r=>snapshot(r),set:(r,data,options)=>pending.push([r,data,options])});
  for (const [r,data,options] of pending) records[r.path]=options?.merge?{...records[r.path],...data}:structuredClone(data);
  publish();
}
// Deterministic preview, explicitly labelled in the interface. No remote AI call.
export async function callGeminiAPI(text) {
  const clean=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const intent=/fia(?:d|l)|credito/.test(clean)?'fiado':/abon|pag[oa]/.test(clean)?'abono':/gast|egreso/.test(clean)?'gasto':/producto|precio/.test(clean)?'producto':/vent|vend/.test(clean)?'venta':'desconocido';
  const numbers=[...text.matchAll(/\d+(?:[.,]\d{1,2})?/g)];
  const amount=Number(numbers.at(-1)?.[0]?.replace(',','.'))||0;
  const customerName=(text.match(/(?:a|de|para)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?)/)?.[1]||'');
  if(intent==='desconocido'||!amount) throw Error('Prueba: “Venta de arroz por 15.50” o “Fiado a Ana por 20”. También puedes registrar manualmente.');
  return {intent,amount,customerName,detail:text,envasesDelta:0,garantia:0};
}
