import { storage } from '../../shared/storage';
const disk=storage('codeward');
let database;try{database=JSON.parse(disk.getItem('database'))||{history:[],scans:{},policies:null};}catch{database={history:[],scans:{},policies:null};}
const save=()=>disk.setItem('database',JSON.stringify(database));
const response=data=>new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}});
export async function apiFetch(url,options={}){
 const parsed=new URL(url,'https://demo.example.test'),parts=parsed.pathname.split('/').filter(Boolean),body=options.body?JSON.parse(options.body):{};
 if(parsed.pathname==='/api/me')return response({user:{id:'visitor',name:'Visitante Demo',login:'visitante',avatar_url:'../../public/ae-logo.svg',email:'visitante@example.test'}});
 if(parsed.pathname==='/api/history')return response({history:database.history});
 if(parsed.pathname==='/api/policies'){
  if(options.method==='PUT'){database.policies=body.policies;save();}return response({policies:database.policies});
 }
 if(parsed.pathname==='/api/scans'&&options.method==='POST'){
  const scanId='DEMO-'+crypto.randomUUID().slice(0,8).toUpperCase();
  const repo=body.inputType==='repo';
  const text=repo?'const password = "example-only";\neval(userInput);':body.inputValue;
  const rules=[
   ['VULN-001','Posible concatenación en SQL','high',/(?:SELECT|INSERT|UPDATE|DELETE)\b[^\n]*(?:\+|\$\{)/i,'Usa consultas parametrizadas y revisa el contexto de la consulta.'],
   ['VULN-002','Posible secreto escrito en el código','high',/(?:password|api_key|token|secret)\s*[:=]\s*["'][^"']+["']/i,'Carga los secretos desde variables de entorno.'],
   ['VULN-003','Uso de eval con entrada dinámica','high',/\beval\s*\(/,'Sustituye eval por operaciones explícitas y valida la entrada.'],
   ['VULN-004','Posible ejecución de comandos','medium',/\b(?:exec|execSync|system)\s*\(/,'Revisa los argumentos y usa una lista de operaciones permitidas.'],
   ['VULN-005','Uso de hash MD5','medium',/\bmd5\b/i,'Para contraseñas utiliza un algoritmo dedicado como Argon2 o bcrypt.']
  ];
  const vulnerabilities=rules.flatMap(([id,title,severity,pattern,recommendation])=>{const match=pattern.exec(text);return match?[{id,title,severity,line:text.slice(0,match.index).split('\n').length,description:'Patrón identificado por una regla de ejemplo en el navegador. Requiere revisión manual.',recommendation,confidence:'medium',source:'demo-local',evidenceType:'heuristic'}]:[];});
  const licenses=/GPL-3/i.test(text)?[{name:'GPL-3.0',risk:'high',status:'Revisar',description:'Mención de licencia encontrada por una regla de ejemplo.'}]:[];
  const result={healthScore:Math.max(0,100-vulnerabilities.length*18),explanation:repo?'Ejemplo de repositorio con datos ficticios. La URL no se descarga ni se analiza.':'Demostración local sobre el texto pegado. Cinco patrones de ejemplo; no es una auditoría real ni ejecuta Semgrep, Gitleaks, OSV o Trivy.',vulnerabilities,licenses,confidence:35,coverage:{},meta:{engine:'Patrones de demostración local',requiredScanners:['Semgrep','Gitleaks','OSV','Trivy'],missingRequiredTools:['Semgrep','Gitleaks','OSV','Trivy'],scoreBreakdown:{confidence:0.35,toolCoverageRatio:0}}};
  database.scans[scanId]=result;database.history.unshift({id:scanId,date:new Date().toLocaleString('es-PE'),score:result.healthScore});save();return response({scanId});
 }
 if(parts[1]==='scans'&&parts[2]){
  const result=database.scans[parts[2]];if(!result)return new Response(JSON.stringify({error:'Reporte de demo no encontrado.'}),{status:404});
  if(parts[3]==='export'){
   const format=parsed.searchParams.get('format');
   if(format==='markdown'||format==='md')return new Response('# CodeWard · Reporte de demostración\n\n'+result.explanation+'\n\n'+result.vulnerabilities.map(v=>'## '+v.title+'\nLínea '+v.line+' · '+v.severity+'\n\n'+v.recommendation).join('\n\n'));
   if(format==='sarif')return response({version:'2.1.0',runs:[{tool:{driver:{name:'CodeWard Demo Local'}},results:result.vulnerabilities.map(v=>({ruleId:v.id,level:'warning',message:{text:v.description},locations:[{physicalLocation:{artifactLocation:{uri:'snippet.txt'},region:{startLine:v.line}}}]}))}]});
   return response(result);
  }
  return response({status:'completed',result});
 }
 throw Error('Esta acción no está disponible en la demo local.');
}
