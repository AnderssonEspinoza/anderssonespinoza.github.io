import { storage } from '../../../shared/storage';
const disk=storage('unihelp'), now=()=>new Date().toISOString(), id=()=>crypto.randomUUID(), copy=v=>structuredClone(v);
const makeUser=(id,name,username,points)=>({id,name,username,points,email:username+'@example.test',avatar:'',coins:1600,gems:24,rank:1,faculty:'Ingeniería',career:'Ingeniería de Software',cycle:'6',bio:'Aprendiendo y compartiendo con la comunidad.',myCourses:['Base de Datos','Cálculo','Programación'],shopOwnedIds:[],shopEquippedSlots:{},showContacts:false,createdAt:now()});
function seed(){
 const user=makeUser('visitor','Visitante Demo','visitante',180);
 const users=[user,makeUser('ana','Ana Torres','ana_demo',340),makeUser('luis','Luis Mendoza','luis_demo',280),makeUser('rosa','Rosa Salazar','rosa_demo',220)];
 const entries=[
 ['Base de Datos','Duda General','¿Cómo optimizar una consulta con varios JOIN?','Estoy trabajando con clientes y pedidos. ¿Cuándo conviene crear un índice compuesto?',user],
 ['Programación','Busco Grupo','Buscamos equipo para un proyecto con React','Queremos crear una aplicación de reciclaje para el campus. Buscamos dos personas para frontend y diseño.',users[1]],
 ['Cálculo','Laboratorio / Tarea','Guía práctica: integrales por sustitución','Identifica la función interna, sustituye u y comprueba derivando el resultado.',users[2]],
 ['Vida universitaria','Foro / Opinión','¿Qué consejo le darías a alguien de primer ciclo?','A mí me ayudó formar un grupo de estudio desde la primera semana. ¿Qué les ha funcionado a ustedes?',users[3]],
 ['Redes','Duda General','¿Cuál es la diferencia entre TCP y UDP?','Entiendo que TCP garantiza la entrega, pero ¿en qué casos usarían UDP en un proyecto real?',users[1]],
 ['Ingeniería de Software','Busco Grupo','Grupo de estudio para el examen de algoritmos','Repasaremos recursividad, árboles y complejidad. Nos reunimos el viernes en biblioteca.',user]];
 const posts=entries.map(([course,type,title,description,author],i)=>({id:'post-'+i,course,type,title,description,author,authorId:author.id,status:i===2?'solved':'open',createdAt:now(),comments:[],isAnonymous:false,groupSpots:3,groupMode:'Híbrido',groupObjective:'Aprender y construir en equipo',groupMembers:[],groupJoinRequests:[],groupMembersCount:0}));
 posts[0].comments=[{id:'comment-1',content:'Usa EXPLAIN para revisar el plan. Un índice sobre las columnas de JOIN y WHERE puede reducir las filas recorridas. Mide antes y después.',author:users[1],authorId:users[1].id,helpfulCount:4,iVoted:false,isSolution:false,createdAt:now()}];
 const products=[['Apuntes de Cálculo','Separatas',8,'Resumen de fórmulas y ejercicios resueltos.'],['Asesoría de programación','Asesorías',15,'Práctica de JavaScript de 45 minutos.'],['Brownies caseros','Comida',4,'Recoge en el patio del campus.']].map(([name,category,price,description],i)=>({id:'product-'+i,name,category,price,description,stock:5,activeNow:true,status:'Disponible ahora',rawStatus:'active',location:'Campus central',eta:'Entrega inmediata',seller:users[i+1],createdAt:now(),contactMode:'reserve',reservations:[],reservationsCount:0,canEdit:false,canDelete:false}));
 return {user,users,posts,products,notifications:[{id:'welcome',title:'Bienvenido a la demo',message:'Explora, publica una duda y responde. Todos los cambios son locales.',type:'system',isRead:false,createdAt:now()}],messages:{},reports:[]};
}
let state;try{state=JSON.parse(disk.getItem('database'))||seed();}catch{state=seed();}
function save(){const s=JSON.stringify(state);if(s.length>4_000_000)throw Error('La demo alcanzó su espacio local. Elimina imágenes o reinicia los datos.');disk.setItem('database',s);}
function notify(message,postId){state.notifications.unshift({id:id(),title:'Actividad de la demo',message,postId,isRead:false,createdAt:now()});}
const productView=p=>({...p,canEdit:p.seller.id===state.user.id,canDelete:p.seller.id===state.user.id,reservationsCount:p.reservations.length});
const postView=p=>({...p,commentsCount:p.comments.length,author:p.author.id===state.user.id?state.user:p.author});
export async function apiFetch(path,{method='GET',body={}}={}){
 const url=new URL(path,'https://demo.example.test'),parts=url.pathname.split('/').filter(Boolean),[section,key,action,subId]=parts;let result;
 if(section==='auth')result={user:state.user,token:'demo-token'};
 else if(section==='users'){
  if(key==='me'){if(method==='PATCH'){Object.assign(state.user,body);state.users[0]=state.user;}result={user:state.user};}
  else if(['leaderboard','search','admin'].includes(key)){const q=(url.searchParams.get('q')||'').toLowerCase();result={users:state.users.filter(u=>(u.name+' '+u.username).toLowerCase().includes(q)).toSorted((a,b)=>b.points-a.points)};}
  else{const user=state.users.find(u=>u.id===key);if(!user)throw Error('Perfil no encontrado.');const posts=state.posts.filter(p=>p.author.id===key);result={user,posts,stats:{posts:posts.length,comments:state.posts.flatMap(p=>p.comments).filter(c=>c.author.id===key).length,solutions:posts.filter(p=>p.status==='solved').length}};}
 }
 else if(section==='posts'){
  if(key==='comments'){
   const post=state.posts.find(p=>p.comments.some(c=>c.id===action)),comment=post?.comments.find(c=>c.id===action);if(!comment)throw Error('Respuesta no encontrada.');
   if(subId==='vote'){comment.iVoted=!comment.iVoted;comment.helpfulCount+=comment.iVoted?1:-1;}
   else if(subId==='solution'){post.comments.forEach(c=>c.isSolution=c.id===comment.id);post.status='solved';state.user.points+=10;notify('Respuesta aceptada.',post.id);}
   else if(method==='PATCH')comment.content=body.content;
   else if(method==='DELETE')post.comments=post.comments.filter(c=>c.id!==action);
   result={...comment,comment};
  }else if(!key){
   if(method==='POST'){if(!body.title?.trim()||!body.description?.trim())throw Error('Escribe el título y la descripción.');const post={...body,id:id(),author:copy(state.user),authorId:state.user.id,createdAt:now(),status:'open',comments:[],groupMembers:[],groupJoinRequests:[],groupMembersCount:0};state.posts.unshift(post);state.user.points+=5;result={post:postView(post)};}
   else result={posts:state.posts.map(postView)};
  }else{
   const post=state.posts.find(p=>p.id===key);if(!post)throw Error('Publicación no encontrada.');
   if(action==='comments'){if(!body.content?.trim()&&!body.stickerId)throw Error('Escribe una respuesta.');const comment={...body,id:id(),author:copy(state.user),authorId:state.user.id,helpfulCount:0,iVoted:false,isSolution:false,createdAt:now()};post.comments.push(comment);state.user.points+=2;result={comment};}
   else if(action==='group'){
    if(subId==='status')post.groupClosed=Boolean(body.closed);
    else if(subId==='join-request'){post.myGroupRequestStatus=method==='DELETE'?null:'pending';notify('Solicitud de grupo registrada en esta demo.',post.id);}
    else if(subId==='requests'){const r=post.groupJoinRequests.find(r=>r.id===parts[4]);if(r)r.status=body.action;}
    else if(subId==='members'){post.groupMembers=post.groupMembers.filter(m=>m.id!==parts[4]);post.groupMembersCount=post.groupMembers.length;}
    result={post:postView(post)};
   }else if(action){post.status=/unsolve|reopen|unresolve/.test(action)?'open':'solved';result={status:post.status,post:postView(post)};}
   else if(method==='DELETE'){state.posts=state.posts.filter(p=>p.id!==key);result={success:true};}
   else{if(method==='PATCH')Object.assign(post,body);result={post:postView(post)};}
  }
 }
 else if(section==='notifications'){
  if(method==='DELETE')state.notifications=state.notifications.filter(n=>!body.ids.includes(n.id));
  if(key&&action==='read'){const n=state.notifications.find(n=>n.id===key);if(n)n.isRead=true;}result={notifications:state.notifications};
 }
 else if(section==='market'){
  if(key==='reservations'&&subId==='messages'){const messages=state.messages[action]||=[];if(method==='POST'){const message={id:id(),content:body.content,senderId:state.user.id,sender:copy(state.user),createdAt:now(),isMine:true};messages.push(message);result={message};}else result={messages};}
  else if(key==='products'){
   if(!action){if(method==='POST'){if(!body.name?.trim()||Number(body.price)<0)throw Error('Revisa el nombre y precio.');const product={...body,id:id(),price:Number(body.price),stock:Number(body.stock),seller:copy(state.user),status:'Disponible ahora',rawStatus:body.status||'active',createdAt:now(),reservations:[]};state.products.unshift(product);result={product:productView(product)};}else result={products:state.products.map(productView)};}
   else{
    const product=state.products.find(p=>p.id===action);if(!product)throw Error('Producto no encontrado.');
    if(subId==='reservations'){
     if(method==='POST'){if(product.myReservationId)throw Error('Ya tienes una reserva.');const quantity=Number(body.quantity)||1;if(quantity>product.stock)throw Error('No hay suficientes unidades.');const reservation={...body,id:id(),quantity,buyer:copy(state.user),buyerId:state.user.id,status:'pending',createdAt:now()};product.reservations.push(reservation);product.myReservationId=reservation.id;product.myReservationStatus='pending';product.myReservation=reservation;product.stock-=quantity;notify('Reserva registrada. Solo visible en esta demo.');}
     else if(method==='DELETE'){product.stock+=product.myReservation?.quantity||1;product.reservations=product.reservations.filter(r=>r.id!==product.myReservationId);product.myReservationStatus=null;product.myReservationId=null;product.myReservation=null;}
     else if(method==='PATCH'){const r=product.reservations.find(r=>r.id===parts[4]);if(r)r.status=body.status;}
     result={product:productView(product)};
    }else if(subId==='contact')throw Error('Los contactos son ficticios. Usa el chat local de la reserva.');
    else if(subId==='reports'){notify('Reporte de ejemplo registrado.');result={success:true};}
    else if(method==='DELETE'){state.products=state.products.filter(p=>p.id!==product.id);result={success:true};}
    else{if(method==='PATCH')Object.assign(product,body,{price:Number(body.price),stock:Number(body.stock)});result={product:productView(product)};}
   }
  }
 }
 else if(section==='reports'){if(method==='POST')state.reports.push({...body,id:id(),createdAt:now()});result={reports:state.reports,success:true};}
 else if(section==='push')throw Error('Las notificaciones push no están disponibles en la demo local.');
 if(!result)throw Error('Esta acción no está disponible en la demo.');
 if(method!=='GET')save();return copy(result);
}
