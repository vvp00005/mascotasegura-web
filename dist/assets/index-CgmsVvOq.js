(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))i(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const r of s.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&i(r)}).observe(document,{childList:!0,subtree:!0});function t(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(n){if(n.ep)return;n.ep=!0;const s=t(n);fetch(n.href,s)}})();class H{constructor({id:e,nombre:t,correo:i,contraseña:n,zonaHabitual:s}){this.id=e,this.nombre=t,this.correo=i,this.contraseña=n,this.zonaHabitual=s}}const je=["Activa","Con coincidencia","Recuperada","Caducada"];class q{constructor({id:e,dueno:t,tipo:i,especie:n,descripción:s,fotografía:r,zona:l,fecha:f,estado:d="Activa",numCoincidencias:u=0}){this.id=e,this.dueno=t,this.tipo=i,this.especie=n,this.descripción=s,this.fotografía=r,this.zona=l,this.fecha=f,this.estado=d,this.numCoincidencias=u}static deUsuario(e,t){return t.filter(i=>i.dueno===e)}static activas(e){return e.filter(t=>t.estado==="Activa"||t.estado==="Con coincidencia")}static contrarias(e,t){return t.filter(i=>i.tipo!==e.tipo)}static porEspecie(e,t){return t.filter(i=>i.especie===e)}static porZona(e,t){return t.filter(i=>i.zona===e)}buscarCoincidencias(e){return this.estado!=="Activa"&&this.estado!=="Con coincidencia"?[]:e.filter(t=>t.id!==this.id&&t.dueno!==this.dueno&&t.tipo!==this.tipo&&t.especie===this.especie&&t.zona===this.zona&&(t.estado==="Activa"||t.estado==="Con coincidencia"))}detalle(){return{tipo:this.tipo,especie:this.especie,descripción:this.descripción,fotografía:this.fotografía,zona:this.zona,fecha:this.fecha,estado:this.estado}}nuevaCoincidencia(){this.numCoincidencias+=1,this.estado==="Activa"&&(this.estado="Con coincidencia")}coincidenciaDescartada(){this.numCoincidencias>0&&(this.numCoincidencias-=1),this.numCoincidencias===0&&this.estado==="Con coincidencia"&&(this.estado="Activa")}marcarRecuperada(){if(this.estado!=="Activa"&&this.estado!=="Con coincidencia")throw new Error(`No se puede marcar como recuperada: la publicación está "${this.estado}".`);this.estado="Recuperada"}notificarCaducidad(){(this.estado==="Activa"||this.estado==="Con coincidencia")&&(this.estado="Caducada")}archivarPublicación(){this.notificarCaducidad()}eliminarPublicación(){this.eliminada=!0}cerrarCoincidencias(){this.numCoincidencias=0,this.estado==="Con coincidencia"&&(this.estado="Activa")}}const Ce=["Propuesta","Consultada","Contactada","Cerrada"];class _{constructor({id:e,perdidaId:t,encontradaId:i,estado:n="Propuesta",numMensajes:s=0,mensajes:r=[]}){this.id=e,this.perdidaId=t,this.encontradaId=i,this.estado=n,this.numMensajes=s,this.mensajes=r}resumen(e){const t=e;return t?`${t.especie} · ${t.zona}`:"Coincidencia"}estaActiva(e){const t=e.pub(this.perdidaId),i=e.pub(this.encontradaId),n=s=>s&&!s.eliminada&&(s.estado==="Activa"||s.estado==="Con coincidencia");return n(t)&&n(i)}consultarDetalle(){return this.estado==="Propuesta"&&(this.estado="Consultada"),this}enviarMensaje(e,t){if(!t||!t.trim())throw new Error("El mensaje está vacío: no se envía nada.");if(this.estado==="Cerrada")throw new Error("La coincidencia está cerrada: no se puede contactar.");return this.entregarMensaje(e,t.trim()),this.estado!=="Contactada"&&(this.estado="Contactada"),!0}entregarMensaje(e,t){this.numMensajes+=1,this.mensajes.push({id:`m${this.numMensajes}`,de:e,texto:t,fecha:new Date().toISOString(),leido:!1})}dejarDeNotificar(){this.estado="Cerrada"}}const ke=["Pendiente","Enviada","Leída"];class W{constructor({id:e,usuario:t,publicacionId:i,resumen:n,estado:s="Pendiente",intentos:r=0,eliminada:l=!1,tipo:f="coincidencia"}){this.id=e,this.usuario=t,this.publicacionId=i,this.resumen=n,this.estado=s,this.intentos=r,this.eliminada=l,this.tipo=f}enviar(){return this.estado!=="Pendiente"?!1:(this.intentos+=1,this.intentos===1?this.falloEnvío():(this.estado="Enviada",!0))}falloEnvío(){return this.estado="Pendiente",!1}abrirNotificacion(){return this.estado==="Enviada"&&(this.estado="Leída"),this.estado}entregarAlUsuario(){return this.estado==="Enviada"||this.estado==="Leída"}eliminarNotificacion(){this.eliminada=!0}}class F{constructor({id:e,publicacionId:t,participantes:i=[],mensajes:n=[],creada:s=null}){this.id=e,this.publicacionId=t,this.participantes=i,this.mensajes=n,this.numMensajes=n.length,this.creada=s||n[0]?.fecha||new Date().toISOString()}incluye(e){return this.participantes.includes(e)}otro(e){return this.incluye(e)&&this.participantes.find(t=>t!==e)||null}escribir(e,t){if(!this.incluye(e))throw new Error("No participas en esta conversación.");const i=String(t??"").trim();if(!i)throw new Error("El mensaje está vacío: no se envía nada.");this.numMensajes+=1;const n={id:`m${this.numMensajes}`,de:e,texto:i,fecha:new Date().toISOString(),leido:!1};return this.mensajes.push(n),n}ultimo(){return this.mensajes.length?this.mensajes[this.mensajes.length-1]:null}noLeidos(e){return this.mensajes.filter(t=>t.de!==e&&!t.leido).length}marcarLeidos(e){let t=0;for(const i of this.mensajes)i.de!==e&&!i.leido&&(i.leido=!0,t+=1);return t}}const Ee=["usuarios","publicaciones","coincidencias","conversaciones","notificaciones"];function X(a,e,t){const i=a.indexOf(e);return a.indexOf(t)>i?t:e??t}function ce(a,e,t){const i=new Map;for(const n of a||[])n&&n.id!=null&&i.set(n.id,n);for(const n of e||[]){if(!n||n.id==null)continue;const s=i.get(n.id);i.set(n.id,s&&t?t(s,n):n)}return[...i.values()]}function le(a,e){return ce(a,e,(t,i)=>({...i,leido:!!(t.leido||i.leido)})).sort((t,i)=>String(t.fecha||"").localeCompare(String(i.fecha||"")))}function Se(a,e){return{...e,estado:X(je,a.estado,e.estado),eliminada:!!(a.eliminada||e.eliminada),numCoincidencias:Math.max(a.numCoincidencias||0,e.numCoincidencias||0)}}function Le(a,e){const t=le(a.mensajes,e.mensajes);return{...e,mensajes:t,numMensajes:t.length,estado:X(Ce,a.estado,e.estado)}}function Ae(a,e){return{...e,mensajes:le(a.mensajes,e.mensajes),participantes:[...new Set([...a.participantes||[],...e.participantes||[]])]}}function Me(a,e){return{...e,estado:X(ke,a.estado,e.estado),eliminada:!!(a.eliminada||e.eliminada),intentos:Math.max(a.intentos||0,e.intentos||0)}}const ze={publicaciones:Se,coincidencias:Le,conversaciones:Ae,notificaciones:Me,usuarios:void 0};function Ie(a,e){const t={...a||{}};for(const[i,n]of Object.entries(e||{}))t[i]=Math.max(t[i]||0,n||0);return t}function qe(a,e){const t={};for(const i of Ee)t[i]=ce(a?.[i],e?.[i],ze[i]);return t.seq=Ie(a?.seq,e?.seq),t}const J="/api/telegram",de="/api/db";async function Te(){try{const a=await fetch(de,{headers:{Accept:"application/json"}});if(!a.ok)return null;const e=await a.json().catch(()=>null);return!e||!e.ok?null:e.datos||{}}catch{return null}}async function Pe(a){try{return!!(await(await fetch(de,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(a)})).json().catch(()=>null))?.ok}catch{return!1}}async function te(a){try{const e=await fetch(`${J}/estado?correo=${encodeURIComponent(a)}`,{headers:{Accept:"application/json"}});return e.ok?await e.json():{conectado:!1,bot:null,disponible:!1}}catch{return{conectado:!1,bot:null,disponible:!1}}}async function De(a){try{return await(await fetch(`${J}/conectar`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({correo:a})})).json().catch(()=>({error:"respuesta no válida"}))}catch{return{error:"sin conexión con el servidor"}}}async function Ne(a){try{return await(await fetch(`${J}/desconectar`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({correo:a})})).json().catch(()=>({conectado:!1}))}catch{return{conectado:!1}}}async function ue({para:a,de:e,asunto:t="",texto:i,destino:n=""}){try{const s=await fetch(`${J}/avisar`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({para:a,de:e,asunto:t,texto:i,destino:n})}),r=await s.json().catch(()=>null);return{enviado:!!r?.enviado,motivo:r?.motivo||(s.ok?"desconocido":"error_http")}}catch{return{enviado:!1,motivo:"sin_servidor"}}}const G="mascotasegura.demo.v2";let Y=null,V=0;const T={c1:[{id:"m1",de:"carlos@ujaen.es",texto:"¡Hola Valeria! Creo que Toby es el cachorro labrador que encontré junto al parque.",fecha:"2026-11-26T10:05:00.000Z",leido:!0},{id:"m2",de:"carlos@ujaen.es",texto:"¿Te viene bien quedar hoy a las 18:00 en la plaza para devolvértelo?",fecha:"2026-11-27T09:30:00.000Z",leido:!1}],h1:{id:"h1",publicacionId:"p3",participantes:["marta@ujaen.es","valeria@ujaen.es"],mensajes:[{id:"m1",de:"valeria@ujaen.es",texto:"¡Hola Marta! Creo que he visto a Nube cerca del parque de la zona norte.",fecha:"2026-11-27T18:12:00.000Z",leido:!0},{id:"m2",de:"marta@ujaen.es",texto:"¡Gracias! ¿Puedes decirme exactamente dónde la viste por última vez?",fecha:"2026-11-27T18:40:00.000Z",leido:!1}]}};function He(){const a=[new H({id:"u1",nombre:"Valeria",correo:"valeria@ujaen.es",contraseña:"demo1234",zonaHabitual:"Centro"}),new H({id:"u2",nombre:"Carlos",correo:"carlos@ujaen.es",contraseña:"demo1234",zonaHabitual:"Centro"}),new H({id:"u3",nombre:"Marta",correo:"marta@ujaen.es",contraseña:"demo1234",zonaHabitual:"Norte"}),new H({id:"u4",nombre:"Luis",correo:"luis@ujaen.es",contraseña:"demo1234",zonaHabitual:"Sur"})],e=[new q({id:"p1",dueno:"valeria@ujaen.es",tipo:"perdida",especie:"Perro",descripción:"Toby, labrador marrón, collar azul, muy miedoso.",fotografía:"/fotos/toby.jpg",zona:"Centro",fecha:"2026-11-20"}),new q({id:"p2",dueno:"carlos@ujaen.es",tipo:"encontrada",especie:"Perro",descripción:"Cachorro labrador encontrado junto al parque, sin chip.",fotografía:"/fotos/cachorro.jpg",zona:"Centro",fecha:"2026-11-24"}),new q({id:"p3",dueno:"marta@ujaen.es",tipo:"perdida",especie:"Gato",descripción:"Nube, gato atigrado, ojos verdes, responde al nombre.",fotografía:"/fotos/nube.jpg",zona:"Norte",fecha:"2026-11-22"}),new q({id:"p4",dueno:"luis@ujaen.es",tipo:"encontrada",especie:"Gato",descripción:"Gato atigrado encontrado en la zona norte, muy cariñoso.",fotografía:"/fotos/naranja.jpg",zona:"Norte",fecha:"2026-11-25"}),new q({id:"p5",dueno:"carlos@ujaen.es",tipo:"perdida",especie:"Ave",descripción:"Coco, periquito verde y amarillo, escapó del balcón.",fotografía:"/fotos/coco.jpg",zona:"Sur",fecha:"2026-11-18"}),new q({id:"p6",dueno:"luis@ujaen.es",tipo:"encontrada",especie:"Perro",descripción:"Perro pequeño negro con chaleco rosado encontrado en la plaza.",fotografía:"/fotos/negro.jpg",zona:"Sur",fecha:"2026-11-26"}),new q({id:"p7",dueno:"marta@ujaen.es",tipo:"perdida",especie:"Conejo",descripción:"Oreo, conejo blanco y negro, orejas largas.",fotografía:"/fotos/oreo.jpg",zona:"Centro",fecha:"2026-11-10",estado:"Recuperada"})],t=[new _({id:"c1",perdidaId:"p1",encontradaId:"p2",estado:"Contactada",numMensajes:T.c1.length,mensajes:T.c1.map(s=>({...s}))}),new _({id:"c2",perdidaId:"p3",encontradaId:"p4",estado:"Propuesta"})],i=[new F({...T.h1,mensajes:T.h1.mensajes.map(s=>({...s}))})],n=[new W({id:"n1",usuario:"valeria@ujaen.es",publicacionId:"p1",resumen:'Posible coincidencia con tu publicación "Toby" (Perro · Centro)',estado:"Enviada"}),new W({id:"n2",usuario:"marta@ujaen.es",publicacionId:"p3",resumen:'Posible coincidencia con tu publicación "Nube" (Gato · Norte)',estado:"Enviada"})];for(const s of t){const r=e.find(l=>l.id===s.perdidaId);r&&r.nuevaCoincidencia()}return{usuarios:a,publicaciones:e,coincidencias:t,conversaciones:i,notificaciones:n,seq:{u:5,p:8,c:3,n:3,h:2},sesion:null}}const o={usuarios:[],publicaciones:[],coincidencias:[],conversaciones:[],notificaciones:[],seq:{u:1,p:1,c:1,n:1,h:1},sesion:null,estadoSincro:"local",snapshot(){return{usuarios:this.usuarios,publicaciones:this.publicaciones,coincidencias:this.coincidencias,conversaciones:this.conversaciones,notificaciones:this.notificaciones,seq:this.seq}},aplicar(a){this.usuarios=(a.usuarios||[]).map(e=>new H(e)),this.publicaciones=(a.publicaciones||[]).map(e=>new q(e)),this.coincidencias=(a.coincidencias||[]).map(e=>new _(e)),this.notificaciones=(a.notificaciones||[]).map(e=>new W(e)),this.conversaciones=(a.conversaciones||[]).map(e=>new F(e)),this.seq={u:1,p:1,c:1,n:1,h:1,...a.seq}},load(){try{const a=localStorage.getItem(G);if(a){const e=JSON.parse(a);this.aplicar(e),this.sesion=e.sesion,this.sembrarChatDemo();return}}catch{}this.reset()},save(){localStorage.setItem(G,JSON.stringify({...this.snapshot(),sesion:this.sesion})),this.programarSubida()},programarSubida(){typeof document>"u"||(clearTimeout(Y),V=0,Y=setTimeout(()=>this.subir(),700))},async subir(){if(await Pe(this.snapshot()))return this.estadoSincro="compartido",V=0,!0;if(V<5){const a=3e3+2e3*V;V+=1,Y=setTimeout(()=>this.subir(),a)}return!1},async sincronizar(){const a=await Te();if(!a)return this.estadoSincro="local",!1;if(this.estadoSincro="compartido",!Array.isArray(a.usuarios))return this.programarSubida(),!1;const e=JSON.stringify(this.snapshot()),t=qe(this.snapshot(),a);return JSON.stringify(t)===e?!1:(this.aplicar(t),localStorage.setItem(G,JSON.stringify({...this.snapshot(),sesion:this.sesion})),this.programarSubida(),!0)},sembrarChatDemo(){const a=this.coincidencias.some(t=>t.mensajes.length>0);if(this.conversaciones.length>0||a)return;const e=this.coincidencia("c1");e&&(e.estado="Contactada",e.numMensajes=T.c1.length,e.mensajes=T.c1.map(t=>({...t}))),this.pub(T.h1.publicacionId)&&(this.conversaciones.push(new F({...T.h1,mensajes:T.h1.mensajes.map(t=>({...t}))})),this.seq.h=Math.max(this.seq.h||1,2)),this.save()},reset(){Object.assign(this,He()),this.save()},next(a){const e=this.seq[a];return this.seq[a]=e+1,`${a}${e}${Math.random().toString(36).slice(2,6).padEnd(4,"0")}`},current(){return this.usuarios.find(a=>a.correo===this.sesion)||null},pub(a){return this.publicaciones.find(e=>e.id===a)||null},coincidencia(a){return this.coincidencias.find(e=>e.id===a)||null},conversacion(a){return this.conversaciones.find(e=>e.id===a)||null},conversacionDe(a,e){return this.conversaciones.find(t=>t.publicacionId===a&&t.incluye(e))||null},notificacionesDe(a){return this.notificaciones.filter(e=>e.usuario===a&&!e.eliminada)},noLeidas(a){return this.notificacionesDe(a).filter(e=>e.estado==="Enviada").length},noLeidosChat(a){let e=0;for(const t of this.coincidencias)[this.pub(t.perdidaId),this.pub(t.encontradaId)].some(n=>n&&n.dueno===a)&&(e+=t.mensajes.filter(n=>n.de!==a&&!n.leido).length);for(const t of this.conversaciones)t.incluye(a)&&(e+=t.noLeidos(a));return e}};class pe{registrar(e){const t=this.validarDatos(e);if(t.length>0)return{ok:!1,errores:t};if(this.existeCorreo(e.correo))return{ok:!1,errores:["Ese correo ya está registrado: prueba con otro."]};const i=new H({id:o.next("u"),nombre:e.nombre.trim(),correo:e.correo.trim().toLowerCase(),contraseña:e.contraseña,zonaHabitual:e.zonaHabitual.trim()});return o.usuarios.push(i),o.sesion=i.correo,o.save(),{ok:!0,errores:[],usuario:i}}validarDatos(e){const t=[];return(!e.nombre||!e.nombre.trim())&&t.push("El nombre es obligatorio."),!e.correo||!e.correo.trim()?t.push("El correo es obligatorio."):/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.correo.trim())||t.push("El formato del correo no es correcto."),(!e.contraseña||e.contraseña.length<4)&&t.push("La contraseña debe tener al menos 4 caracteres."),(!e.zonaHabitual||!e.zonaHabitual.trim())&&t.push("La zona habitual es obligatoria."),t}existeCorreo(e){const t=(e||"").trim().toLowerCase();return o.usuarios.some(i=>i.correo===t)}iniciarSesion(e,t){const i=(e||"").trim().toLowerCase(),n=o.usuarios.find(s=>s.correo===i&&s.contraseña===t);return n?(o.sesion=n.correo,o.save(),{ok:!0,errores:[]}):{ok:!1,errores:["Correo o contraseña incorrectos."]}}cerrarSesion(){o.sesion=null,o.save()}}const Oe={huella:`<path stroke-linecap="round" stroke-linejoin="round" d="M12 13.5c2.4 0 4.4 1.5 5.1 3.6.6 1.8-.6 3.4-2.4 3.4-1 0-1.9-.5-2.7-.5s-1.7.5-2.7.5c-1.8 0-3-1.6-2.4-3.4.7-2.1 2.7-3.6 5.1-3.6Z" fill="currentColor" stroke="none"/>
     <ellipse cx="6.4" cy="10.6" rx="1.7" ry="2.3" fill="currentColor" stroke="none"/>
     <ellipse cx="10.2" cy="7.4" rx="1.7" ry="2.3" fill="currentColor" stroke="none"/>
     <ellipse cx="13.8" cy="7.4" rx="1.7" ry="2.3" fill="currentColor" stroke="none"/>
     <ellipse cx="17.6" cy="10.6" rx="1.7" ry="2.3" fill="currentColor" stroke="none"/>`,casa:'<path stroke-linecap="round" stroke-linejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"/>',anadir:'<path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>',carpeta:'<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"/>',usuario:'<path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z"/>',buscar:'<path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"/>',campana:'<path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"/>',chat:'<path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0H18M3.375 16.5h17.25c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v9.75c0 .621.504 1.125 1.125 1.125Z"/>',sobre:'<path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"/>',bandeja:'<path stroke-linecap="round" stroke-linejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 0 1 2.012 1.244l.256.512a2.25 2.25 0 0 0 2.013 1.244h3.218a2.25 2.25 0 0 0 2.013-1.244l.256-.512a2.25 2.25 0 0 1 2.013-1.244h3.859m-19.5 3.018v.522c0 .104.01.208.029.312l.247 1.184a.25.25 0 0 0 .247.189h13.265a.25.25 0 0 0 .247-.189l.247-1.184a.75.75 0 0 1 .029-.312V6.518M4.5 5.25h15a2.25 2.25 0 0 1 2.25 2.25v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V7.5a2.25 2.25 0 0 1 2.25-2.25Z"/>',fotografia:'<path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M15 7.5H9m12 0a9 9 0 0 1-9 9 9 9 0 0 1-9-9 9 9 0 0 1 9-9 9 9 0 0 1 9 9Z"/>',enviar:'<path stroke-linecap="round" stroke-linejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"/>',verificar:'<path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5"/>',cerrar:'<path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/>',avanzar:'<path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"/>',refrescar:'<path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/>',chispa:'<path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z"/>',circuloOk:'<path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>',alerta:'<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"/>',interrogacion:'<path stroke-linecap="round" stroke-linejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z"/>',reloj:'<path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/>',ubicacion:'<path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z"/>',pata:null};function C(a,e="h-5 w-5"){const t=Oe[a];return t?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
    aria-hidden="true" class="${e}">${t}</svg>`:""}function L(a,{caja:e="bg-violet-50 text-violet-600",tam:t="h-10 w-10",iconoTam:i="h-5 w-5"}={}){return`<span class="grid ${t} shrink-0 place-items-center rounded-xl ${e}">${C(a,i)}</span>`}function P(a,{envoltura:e="h-full w-full",clase:t="h-full w-full object-cover",respaldo:i="fotografia"}={}){const n=String(a||"").trim(),s=n.startsWith("data:")||/^https?:\/\//i.test(n)||n.startsWith("/fotos/")||/\.(png|jpe?g|gif|webp|svg)(\?|#|$)/i.test(n),r=`<span class="grid place-items-center bg-gradient-to-br from-violet-100 via-indigo-50 to-teal-50 text-violet-400">${C(i,"h-7 w-7")}</span>`;return s?`
  <span class="relative block overflow-hidden ${e}">
    ${r}
    <img src="${m(n)}" alt="Fotografía de la mascota" class="absolute inset-0 ${t}" onerror="this.remove()" />
  </span>`:`<span class="relative block overflow-hidden ${e}">${r}</span>`}function E(a,e="ok"){const t=document.getElementById("toasts"),i={ok:"bg-emerald-500",error:"bg-rose-500",info:"bg-indigo-500"},n=document.createElement("div");n.className=`pointer-events-auto animate-fade-up rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${i[e]||i.info}`,n.textContent=a,t.appendChild(n),setTimeout(()=>n.remove(),3800)}function m(a){return String(a??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")}function O(a){return`<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${{Activa:"bg-emerald-100 text-emerald-700 ring-emerald-200","Con coincidencia":"bg-violet-100 text-violet-700 ring-violet-200",Recuperada:"bg-sky-100 text-sky-700 ring-sky-200",Caducada:"bg-slate-100 text-slate-600 ring-slate-200",Propuesta:"bg-amber-100 text-amber-700 ring-amber-200",Consultada:"bg-indigo-100 text-indigo-700 ring-indigo-200",Contactada:"bg-violet-100 text-violet-700 ring-violet-200",Cerrada:"bg-slate-100 text-slate-600 ring-slate-200",Pendiente:"bg-amber-100 text-amber-700 ring-amber-200",Enviada:"bg-indigo-100 text-indigo-700 ring-indigo-200",Leída:"bg-emerald-100 text-emerald-700 ring-emerald-200"}[a]||"bg-slate-100 text-slate-600 ring-slate-200"}">${m(a)}</span>`}function me(a){return a==="perdida"?'<span class="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">Mascota perdida</span>':'<span class="inline-flex items-center rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">Mascota encontrada</span>'}function B(a,{acciones:e="",dueno:t=null}={}){const i=`#/publicacion/${a.id}`;return`
  <article class="group overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
    <a href="${i}" class="block h-40 bg-slate-100" title="Ver la ficha de la publicación">${P(a.fotografía)}</a>
    <div class="space-y-3 p-4">
      <div class="flex flex-wrap items-center gap-2">${me(a.tipo)} ${O(a.estado)}</div>
      <div>
        <a href="${i}" class="text-base font-bold text-slate-900 hover:text-violet-700 hover:underline">${m(a.especie)} · ${m(a.zona)}</a>
        <p class="mt-1 line-clamp-2 text-sm text-slate-600">${m(a.descripción)}</p>
      </div>
      <div class="flex items-center justify-between text-xs text-slate-500">
        <span>${m(a.fecha)}</span>
        ${t?`<span class="font-medium text-slate-600">${m(t)}</span>`:""}
      </div>
      <div class="flex flex-wrap gap-2 pt-1">${M("Ver ficha",i)}${e}</div>
    </div>
  </article>`}function $(a,{tipo:e="primario",attrs:t=""}={}){return`<button ${t} class="rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${fe(e)}">${a}</button>`}function M(a,e,{tipo:t="suave"}={}){return`<a href="${e}" class="inline-block rounded-xl px-4 py-2 text-sm font-semibold transition ${fe(t)}">${a}</a>`}function fe(a){const e={primario:"bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-sm",suave:"bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50",peligro:"bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100",exito:"bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm"};return e[a]||e.primario}function he(a){return!a||a.length===0?"":`<div class="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
    <p class="mb-1 font-bold">Revisa el formulario:</p>
    <ul class="list-inside list-disc space-y-0.5">${a.map(e=>`<li>${m(e)}</li>`).join("")}</ul>
  </div>`}function k(a,e,t){return`
  <div class="mx-auto max-w-6xl px-4 py-8">
    <header class="mb-6">
      <h1 class="text-3xl font-black tracking-tight text-slate-900">${a}</h1>
      ${e?`<p class="mt-1 text-slate-500">${e}</p>`:""}
    </header>
    ${t}
  </div>`}function ge(){const a=o.current(),e=a?Ve(a):Re();return window.__vistaActual=t=>{t.querySelectorAll("[data-ir]").forEach(i=>i.addEventListener("click",()=>location.hash=i.dataset.ir))},e}function Re(){const a=o.publicaciones.filter(e=>!e.eliminada&&e.estado!=="Caducada").sort((e,t)=>t.fecha.localeCompare(e.fecha));return k("Encuentra a tu mascota con la ayuda de tus vecinos","Publica, descubre coincidencias por especie y zona y organiza la devolución. Inicia sesión para ver tus coincidencias al principio.",`
    <div class="mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-indigo-600 to-teal-500 shadow-lg">
      <div class="flex flex-col gap-6 p-8 text-white sm:flex-row sm:items-center">
        <div class="min-w-0 flex-1">
          <h2 class="flex items-center gap-3 text-2xl font-black">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/30">${C("huella","h-6 w-6")}</span>
            La rapidez lo es todo
          </h2>
          <p class="mt-3 max-w-xl text-white/90">Cuanto antes se difunda la información entre los vecinos, antes vuelve a casa tu mascota.</p>
          <div class="mt-5 flex gap-3">
            <a href="#/registro" class="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50">Crear cuenta</a>
            <a href="#/entrar" class="rounded-xl px-5 py-2.5 text-sm font-bold text-white ring-2 ring-white/60 transition hover:bg-white/10">Ya tengo cuenta</a>
          </div>
        </div>
        <img src="/fotos/toby.jpg" alt="Perro labrador esperando en casa"
          class="h-44 w-full shrink-0 rounded-2xl object-cover ring-4 ring-white/40 sm:w-64" />
      </div>
    </div>
    <h2 class="mb-4 text-xl font-black text-slate-900">Publicaciones recientes</h2>
    <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">${a.map(e=>B(e)).join("")}</div>`)}function Ve(a){const e=o.publicaciones.filter(l=>!l.eliminada),i=e.filter(l=>l.dueno===a.correo).filter(l=>l.estado==="Activa"||l.estado==="Con coincidencia"),n=e.filter(l=>l.dueno!==a.correo&&l.estado!=="Caducada").sort((l,f)=>f.fecha.localeCompare(l.fecha)),s=o.coincidencias.filter(l=>{if(l.estado==="Cerrada")return!1;const f=o.pub(l.perdidaId),d=o.pub(l.encontradaId);return!f||!d?!1:[f,d].some(u=>u.dueno===a.correo&&(u.estado==="Activa"||u.estado==="Con coincidencia"))}),r=i.length>0?`
    <section class="mb-10">
      <div class="mb-4 flex items-center gap-2">
        <h2 class="flex items-center gap-2 text-xl font-black text-slate-900">
          ${L("chispa",{caja:"bg-violet-100 text-violet-600",tam:"h-9 w-9"})}
          Tus coincidencias
        </h2>
        <span class="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-bold text-violet-700">${s.length}</span>
      </div>
      <p class="mb-4 text-sm text-slate-500">Encontradas a partir de tus ${i.length} publicación(es) activa(s) por especie y zona.</p>
      ${s.length===0?`<div class="rounded-2xl bg-white p-6 text-center ring-1 ring-slate-200">
               <p class="font-semibold text-slate-600">Todavía no hay coincidencias con tus publicaciones.</p>
               <p class="mt-1 text-sm text-slate-400">Te avisaremos en cuanto alguien publique una mascota del tipo contrario con tu especie y zona.</p>
             </div>`:`<div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">${s.map(l=>Ze(l,a)).join("")}</div>`}
    </section>`:"";return k(`Hola de nuevo, ${m(a.nombre)}`,"Lo primero: las coincidencias detectadas con tus publicaciones. Después, lo que publican tus vecinos.",`
    ${r}
    <section>
      <h2 class="mb-4 text-xl font-black text-slate-900">Publicaciones de otros usuarios</h2>
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        ${n.length===0?'<p class="text-slate-400">No hay publicaciones de otros usuarios.</p>':n.map(l=>B(l)).join("")}
      </div>
    </section>`)}function Ze(a,e){const t=o.pub(a.perdidaId),i=o.pub(a.encontradaId);if(!t||!i)return"";const n=t.dueno===e.correo?t:i,s=t.dueno===e.correo?i:t,r=o.usuarios.find(l=>l.correo===s.dueno)?.nombre||"otro usuario";return`
  <article class="overflow-hidden rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 ring-2 ring-violet-200 shadow-sm">
    <div class="flex items-center justify-between bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-white">
      <span class="text-xs font-bold uppercase tracking-wide">Coincidencia</span>
      <span class="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">${m(a.estado)}</span>
    </div>
    <div class="space-y-3 p-4">
      <div class="flex items-center gap-3">
        ${P(s.fotografía,{envoltura:"h-14 w-14 shrink-0 rounded-xl ring-1 ring-slate-200",clase:"h-14 w-14 object-cover"})}
        <div class="min-w-0">
          <p class="truncate text-sm font-bold text-slate-800">${m(s.especie)} · ${m(s.zona)}</p>
          <p class="truncate text-xs text-slate-500">${s.tipo==="perdida"?"Perdida":"Encontrada"} por ${m(r)}</p>
        </div>
      </div>
      <p class="line-clamp-2 text-sm text-slate-500">${m(s.descripción)}</p>
      <p class="text-xs text-slate-400">Coincide con tu "${m(n.especie)} · ${m(n.zona)}" (${m(n.tipo)})</p>
      <div class="flex gap-2">
        ${$("Ver y contactar",{attrs:'data-ir="#/coincidencias"'})}
        ${$("Notificaciones",{tipo:"suave",attrs:'data-ir="#/notificaciones"'})}
      </div>
    </div>
  </article>`}function K({modo:a="registro",escenario:e=null}={}){const t=new pe,i={esRegistro:a!=="entrar",errores:[],datos:{nombre:"",correo:"",contraseña:"",zonaHabitual:""}};e==="error"&&(i.datos={nombre:"",correo:"no-es-un-correo",contraseña:"12",zonaHabitual:""},i.errores=t.validarDatos({correo:"no-es-un-correo",contraseña:"12"}),i.errores.push("Ese correo ya está registrado: prueba con otro."));function n(f,d,u,p){return`
    <label class="block">
      <span class="mb-1 block text-sm font-semibold text-slate-700">${d}</span>
      <input name="${f}" type="${u}" value="${m(i.datos[f]??"")}" placeholder="${p}"
        class="w-full rounded-xl border-0 bg-slate-100 px-4 py-3 text-sm text-slate-900 ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-violet-600" />
    </label>`}function s(){const{esRegistro:f,errores:d}=i;return k(f?"Crea tu cuenta":"Inicia sesión",f?"Regístrate para publicar mascotas, recibir notificaciones y contactar con tus vecinos.":"Accede a tu cuenta para ver tus coincidencias.",`
      <div class="mx-auto max-w-md">
        <div class="mb-5 flex rounded-2xl bg-slate-100 p-1 text-sm font-bold">
          <button data-modo="registro" class="flex-1 rounded-xl px-4 py-2.5 transition ${f?"bg-white text-violet-700 shadow-sm":"text-slate-500"}">Registrarse</button>
          <button data-modo="entrar" class="flex-1 rounded-xl px-4 py-2.5 transition ${f?"text-slate-500":"bg-white text-violet-700 shadow-sm"}">Entrar</button>
        </div>
        ${he(d)}
        <form id="form-acceso" class="mt-4 space-y-4 rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
          ${f?n("nombre","Nombre","text","Valeria"):""}
          ${n("correo","Correo electrónico","email","valeria@ujaen.es")}
          ${n("contraseña","Contraseña","password","••••••••")}
          ${f?n("zonaHabitual","Zona habitual","text","Centro"):""}
          <button type="submit" class="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500">
            ${f?"Confirmar registro":"Entrar"}
          </button>
          ${f?'<p class="text-center text-xs text-slate-400">¿Ya tienes cuenta? Pulsa <b>Entrar</b> arriba.</p>':`<p class="text-center text-xs text-slate-400">¿Aún no tienes cuenta? Pulsa <b>Registrarse</b> arriba.</p>
                 <p class="rounded-lg bg-indigo-50 px-3 py-2 text-center text-xs text-indigo-600">Demo: <b>valeria@ujaen.es</b> / <b>demo1234</b></p>`}
        </form>
      </div>`)}function r(f){f.querySelectorAll("[data-modo]").forEach(d=>d.addEventListener("click",()=>{i.esRegistro=d.dataset.modo==="registro",i.errores=[],l(f)})),f.querySelector("#form-acceso")?.addEventListener("submit",d=>{d.preventDefault(),i.datos=Object.fromEntries(new FormData(d.target).entries());const u=i.esRegistro?t.registrar(i.datos):t.iniciarSesion(i.datos.correo,i.datos.contraseña);if(!u.ok){i.errores=u.errores,l(f);return}location.hash="#/"})}function l(f){const d=document.createElement("div");d.innerHTML=s(),f.querySelector(".max-w-6xl.px-4.py-8")?.replaceWith(d.firstElementChild),r(f)}return window.__vistaActual=f=>r(f),s()}function _e(a,e,t){const i=Be(a,e);if(i.length>0)return{ok:!1,errores:i};const n=new q({id:o.next("p"),dueno:t,tipo:e,especie:a.especie.trim(),descripción:a.descripción.trim(),fotografía:(a.fotografía||"").trim()||"/fotos/cachorro.jpg",zona:a.zona.trim(),fecha:new Date().toISOString().slice(0,10),estado:"Activa"});o.publicaciones.push(n);const s=We(n);return o.save(),{ok:!0,errores:[],publicacion:n,coincidencias:s}}function We(a){const e=a.buscarCoincidencias(o.publicaciones),t=[];for(const i of e){if(o.coincidencias.some(f=>f.perdidaId===a.id&&f.encontradaId===i.id||f.perdidaId===i.id&&f.encontradaId===a.id))continue;const[s,r]=a.tipo==="perdida"?[a.id,i.id]:[i.id,a.id],l=new _({id:o.next("c"),perdidaId:s,encontradaId:r});o.coincidencias.push(l),o.pub(s)?.nuevaCoincidencia(),o.pub(r)?.nuevaCoincidencia(),Fe(l),t.push(l)}return t}function Fe(a){const e=o.pub(a.perdidaId),t=o.pub(a.encontradaId);for(const[i,n]of[[e,t],[t,e]]){if(!i||!n)continue;const s=new W({id:o.next("n"),usuario:i.dueno,publicacionId:i.id,resumen:`Posible coincidencia con tu publicación (${n.especie} · ${n.zona})`,estado:"Pendiente"});o.notificaciones.push(s),s.enviar()||s.enviar()}}function Be(a,e){const t=[];return(!a.especie||!a.especie.trim())&&t.push("La especie es obligatoria."),(!a.descripción||!a.descripción.trim())&&t.push("La descripción es obligatoria."),(!a.zona||!a.zona.trim())&&t.push("La zona es obligatoria."),!a.fotografía||!a.fotografía.trim()?t.push("La fotografía es obligatoria."):Je(a.fotografía)||t.push("La fotografía no es una dirección de imagen válida: debe empezar por https://, http:// o /fotos/."),e!=="perdida"&&e!=="encontrada"&&t.push("Tipo de publicación no válido."),t}function Je(a){const e=a.trim();return e.startsWith("data:image/")||/^https?:\/\/[^\s]+$/i.test(e)||/^\/[^\s]*$/.test(e)?!0:[...e].length<=4&&[...e].every(t=>t.codePointAt(0)>8192)}function ae({escenario:a=null}={}){const e=o.current(),t={tipo:"perdida",errores:[],datos:{especie:"",zona:"",descripción:"",fotografía:""}};a==="error"&&(t.datos={especie:"Perro",zona:"",descripción:"",fotografía:"esto no es una imagen"},t.errores=["La zona es obligatoria.","La descripción es obligatoria.","La fotografía no es una dirección de imagen válida."]);function i(d,u,p,g,w=""){const b=m(t.datos[d]??"");return`
    <label class="block">
      <span class="mb-1 block text-sm font-semibold text-slate-700">${u}</span>
      <input name="${d}" type="${p}" value="${b}" placeholder="${g}"
        class="w-full rounded-xl border-0 bg-slate-100 px-4 py-3 text-sm text-slate-900 ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-violet-600" />
      ${w?`<span class="mt-1 block text-xs text-slate-500">${w}</span>`:""}
    </label>`}function n(){const d=(t.datos.fotografía||"").trim();return!d||!(d.startsWith("data:image/")||/^https?:\/\//i.test(d)||d.startsWith("/fotos/"))?"":`
    <div class="flex items-center gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <img src="${m(d)}" alt="Previsualización de la fotografía"
        class="h-16 w-20 rounded-lg object-cover ring-1 ring-slate-200"
        onerror="this.closest('div').remove()" />
      <p class="text-xs text-slate-600">Así se verá la fotografía en tu publicación.</p>
    </div>`}const s=[["toby","/fotos/toby.jpg"],["nube","/fotos/nube.jpg"],["coco","/fotos/coco.jpg"],["oreo","/fotos/oreo.jpg"]];function r(){const d=t.tipo==="perdida";return k("Publicar una mascota",d?"Indica especie, descripción, fotografía y zona donde se perdió para que el resto de vecinos pueda identificarla.":"Indica especie, descripción, fotografía y zona donde se encontró para que el dueño pueda localizarla rápidamente.",`
      <div class="mx-auto max-w-2xl">
        <div class="mb-6 grid gap-3 sm:grid-cols-2">
          <button data-tipo="perdida" class="rounded-2xl p-5 text-left transition ring-2 ${d?"bg-rose-50 ring-rose-500 shadow-md":"bg-white ring-slate-200 hover:ring-rose-300"}">
            ${L("buscar",{caja:d?"bg-rose-100 text-rose-600":"bg-rose-50 text-rose-500",tam:"h-11 w-11",iconoTam:"h-6 w-6"})}
            <p class="mt-3 font-black text-slate-800">Publicar mascota perdida</p>
            <p class="text-sm text-slate-600">Soy propietario y busco a mi mascota.</p>
          </button>
          <button data-tipo="encontrada" class="rounded-2xl p-5 text-left transition ring-2 ${d?"bg-white ring-slate-200 hover:ring-teal-300":"bg-teal-50 ring-teal-500 shadow-md"}">
            ${L("verificar",{caja:d?"bg-teal-50 text-teal-500":"bg-teal-100 text-teal-600",tam:"h-11 w-11",iconoTam:"h-6 w-6"})}
            <p class="mt-3 font-black text-slate-800">Publicar mascota encontrada</p>
            <p class="text-sm text-slate-600">He encontrado una mascota y busco a su dueño.</p>
          </button>
        </div>
        ${he(t.errores)}
        <form id="form-publicar" class="mt-4 space-y-4 rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
          <div class="grid gap-4 sm:grid-cols-2">
            ${i("especie","Especie","text","Perro, Gato, Ave…","Obligatorio.")}
            ${i("zona","Zona","text","Centro","Obligatorio. Barrio o dirección aproximada.")}
          </div>
          ${i("descripción","Descripción","text","Toby, labrador marrón, collar azul…","Obligatorio. Señales para reconocerla.")}
          ${i("fotografía","Fotografía","text","https://ejemplo.com/foto.jpg",'Obligatorio. Dirección de una imagen: empieza por <code class="rounded bg-slate-100 px-1">https://</code> o <code class="rounded bg-slate-100 px-1">/fotos/</code>. No hace falta que termine en .jpg.')}
          <div>
            <span class="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">¿No tienes URL? Usa una foto de ejemplo</span>
            <div class="flex flex-wrap gap-2">
              ${s.map(([u,p])=>`
                <button type="button" data-foto="${p}" class="group flex items-center gap-2 rounded-full bg-slate-100 py-1 pl-1 pr-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-white hover:ring-violet-300">
                  <img src="${p}" alt="" class="h-7 w-7 rounded-full object-cover" />
                  ${u}
                </button>`).join("")}
            </div>
          </div>
          ${n()}
          <button type="submit" class="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500">
            Confirmar publicación
          </button>
          <p class="text-center text-xs text-slate-500">Si algo falla, tus datos se quedan aquí para corregirlos.</p>
        </form>
      </div>`)}function l(d){d.querySelectorAll("[data-tipo]").forEach(u=>u.addEventListener("click",()=>{t.tipo=u.dataset.tipo,t.errores=[],f(d)})),d.querySelectorAll("[data-foto]").forEach(u=>u.addEventListener("click",()=>{t.datos.fotografía=u.dataset.foto,t.errores=t.errores.filter(p=>!p.startsWith("La fotografía")),f(d)})),d.querySelector("#form-publicar")?.addEventListener("submit",u=>{u.preventDefault(),t.datos=Object.fromEntries(new FormData(u.target).entries());const p=_e(t.datos,t.tipo,e.correo);if(!p.ok){t.errores=p.errores,f(d),E("Revisa los campos marcados: no se ha perdido lo que habías escrito.","error");return}const g=p.coincidencias.length;E(g>0?`¡Publicada! Se han encontrado ${g} coincidencia(s) y se ha avisado a los propietarios.`:"Publicada como activa. Buscaremos coincidencias cuando aparezcan.","ok"),location.hash="#/"})}function f(d){const u=document.createElement("div");u.innerHTML=r(),d.querySelector(".max-w-6xl.px-4.py-8")?.replaceWith(u.firstElementChild),l(d)}return window.__vistaActual=d=>l(d),r()}class be{publicacionesActivas(e){return o.publicaciones.filter(t=>t.dueno===e&&(t.estado==="Activa"||t.estado==="Con coincidencia"))}buscar(e){const t=o.pub(e);return t?t.buscarCoincidencias(o.publicaciones):[]}seleccionar(e,t){let i=o.coincidencias.find(n=>n.perdidaId===e&&n.encontradaId===t||n.perdidaId===t&&n.encontradaId===e);if(!i){const n=o.pub(e),[s,r]=n?.tipo==="perdida"?[e,t]:[t,e];i=new _({id:o.next("c"),perdidaId:s,encontradaId:r}),o.coincidencias.push(i),o.pub(s)?.nuevaCoincidencia(),o.pub(r)?.nuevaCoincidencia(),o.save()}return i.consultarDetalle()}contactar(e,t){const i=o.coincidencia(e);if(i){const{perdida:s,encontrada:r}=this.combinar(i.perdidaId,i.encontradaId),l=s?.dueno===t?r:s;return l?{origen:"coincidencia",id:e,publicacion:l,coincidencia:i}:null}const n=o.pub(e);return n?{origen:"publicacion",id:e,publicacion:n,coincidencia:null}:null}validar(e){if(!e||!e.trim())throw new Error("El mensaje está vacío: no se envía nada.")}enviar(e,t,i){this.validar(i);const n=o.coincidencia(e);return n?this.enviarEnCoincidencia(n,t,i):this.enviarDirecto(e,t,i)}enviarEnCoincidencia(e,t,i){if(!e.estaActiva(o))throw new Error("No se puede contactar: la publicación de la otra persona ya no está activa.");return e.enviarMensaje(t,i),o.save(),e}enviarDirecto(e,t,i){const n=o.pub(e);if(!n)throw new Error("La publicación no existe.");if(n.dueno===t)throw new Error("Esta publicación es tuya: no puedes contactarte a ti mismo.");if(n.estado!=="Activa"&&n.estado!=="Con coincidencia")throw new Error("No se puede contactar: la publicación ya no está activa. El caso termina.");const s=o.usuarios.find(f=>f.correo===t),r=new W({id:o.next("n"),usuario:n.dueno,publicacionId:n.id,resumen:`Mensaje de ${s?.nombre||t}: “${i.trim().slice(0,120)}”`,estado:"Pendiente",tipo:"mensaje"});o.notificaciones.push(r),r.enviar()||r.enviar();let l=o.conversacionDe(n.id,t);return l||(l=new F({id:o.next("h"),publicacionId:n.id,participantes:[n.dueno,t]}),o.conversaciones.push(l)),l.escribir(t,i),o.save(),r}combinar(e,t){return{perdida:o.pub(e),encontrada:o.pub(t)}}}function ie({pre:a=null,detalle:e=!1}={}){const t=o.current(),i=new be,n={seleccion:a};function s(){const u=i.publicacionesActivas(t.correo);if(u.length===0)return k("Ver coincidencias","",`<div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
           ${L("bandeja",{caja:"bg-violet-50 text-violet-500",tam:"h-16 w-16",iconoTam:"h-8 w-8"})}
           <p class="mt-3 text-lg font-black text-slate-800">No tienes publicaciones activas</p>
           <p class="mt-1 text-sm text-slate-600">Para buscar coincidencias necesitas al menos una mascota perdida o encontrada publicada.</p>
           <div class="mt-5 flex justify-center gap-3">${$("Publicar una mascota",{attrs:'data-ir="#/publicar"'})}</div>
         </div>`);const p=n.seleccion?o.pub(n.seleccion):null,g=p?i.buscar(p.id):[];let w="";return p&&(g.length===0?w=`
        <div class="mt-6 rounded-2xl bg-amber-50 p-6 text-center ring-1 ring-amber-200">
          ${L("buscar",{caja:"bg-amber-100 text-amber-600",tam:"h-14 w-14",iconoTam:"h-7 w-7"})}
          <p class="mt-2 font-black text-amber-900">No hay coincidencias por ahora</p>
          <p class="mt-1 text-sm text-amber-800">No se han encontrado mascotas del tipo contrario con ${m(p.especie)} en ${m(p.zona)}. Vuelve a consultar más tarde: te avisaremos.</p>
        </div>`:w=`
        <div class="mt-6">
          <h3 class="mb-3 text-lg font-black text-slate-900">Posibles coincidencias (${g.length})</h3>
          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            ${g.map(b=>B(b,{acciones:$("Ver detalle",{attrs:`data-pareja="${p.id}|${b.id}"`}),dueno:r(b.dueno)})).join("")}
          </div>
        </div>`),k("Ver coincidencias","Selecciona una de tus publicaciones activas y buscamos mascotas del tipo contrario con la misma especie y zona.",`
      <div class="mb-6 rounded-2xl bg-white p-5 ring-1 ring-slate-200 shadow-sm">
        <h3 class="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">Tus publicaciones activas</h3>
        <div class="flex flex-wrap gap-3">
          ${u.map(b=>`
            <button data-activa="${b.id}" class="flex items-center gap-3 rounded-xl px-4 py-3 text-left transition ring-2 ${n.seleccion===b.id?"bg-violet-50 ring-violet-500":"bg-slate-50 ring-transparent hover:ring-slate-300"}">
              ${P(b.fotografía,{envoltura:"h-11 w-11 shrink-0 rounded-lg",clase:"h-11 w-11 object-cover"})}
              <span>
                <span class="block text-sm font-bold text-slate-900">${m(b.especie)} · ${m(b.zona)}</span>
                <span class="block text-xs text-slate-600">${b.tipo==="perdida"?"Perdida":"Encontrada"} · ${m(b.fecha)}</span>
              </span>
            </button>`).join("")}
        </div>
      </div>
      ${w}`)}function r(u){return o.usuarios.find(p=>p.correo===u)?.nombre||u}function l(u){const p=o.coincidencia(u);if(!p)return;p.consultarDetalle(),o.save();const{perdida:g,encontrada:w}=i.combinar(p.perdidaId,p.encontradaId),b=g.dueno===t.correo?w:g,S=g.dueno===t.correo?g:w,x=document.createElement("div");x.innerHTML=`
    <div data-modal class="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4" id="modal-detalle">
      <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div class="flex items-start justify-between">
          <h3 class="text-xl font-black text-slate-900">Detalle de la coincidencia</h3>
          <button data-cerrar class="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Cerrar">${C("cerrar","h-5 w-5")}</button>
        </div>
        <div class="mt-4 grid grid-cols-2 gap-4">
          <a href="#/publicacion/${g.id}" class="block rounded-xl bg-rose-50 p-4 text-center ring-1 ring-rose-100 transition hover:ring-rose-300">
            ${P(g.fotografía,{envoltura:"mx-auto h-28 w-full rounded-lg",clase:"h-28 w-full object-cover"})}
            <p class="mt-2 text-sm font-bold text-slate-900">Perdida</p>
            <p class="text-xs text-slate-600">${m(g.especie)} · ${m(g.zona)}</p>
            <p class="mt-1 line-clamp-3 text-xs text-slate-600">${m(g.descripción)}</p>
          </a>
          <a href="#/publicacion/${w.id}" class="block rounded-xl bg-teal-50 p-4 text-center ring-1 ring-teal-100 transition hover:ring-teal-300">
            ${P(w.fotografía,{envoltura:"mx-auto h-28 w-full rounded-lg",clase:"h-28 w-full object-cover"})}
            <p class="mt-2 text-sm font-bold text-slate-900">Encontrada</p>
            <p class="text-xs text-slate-600">${m(w.especie)} · ${m(w.zona)}</p>
            <p class="mt-1 line-clamp-3 text-xs text-slate-600">${m(w.descripción)}</p>
          </a>
        </div>
        <p class="mt-4 text-sm text-slate-500">La otra persona es <b>${m(r(b.dueno))}</b>. Tu publicación: <b>${m(S.especie)} · ${m(S.zona)}</b>.</p>
        <div class="mt-5 flex flex-wrap justify-end gap-2">
          <button data-cerrar class="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50">Cerrar</button>
          ${$("Abrir el chat",{tipo:"suave",attrs:`data-chat="${p.id}"`})}
          ${$("Contactar con la otra persona",{attrs:`data-contactar="${p.id}"`})}
        </div>
      </div>
    </div>`,document.body.appendChild(x.firstElementChild);const y=document.getElementById("modal-detalle");y.querySelectorAll("[data-cerrar]").forEach(z=>z.addEventListener("click",()=>y.remove())),y.querySelector("[data-chat]")?.addEventListener("click",()=>{y.remove(),location.hash=`#/chat/${p.id}`}),y.querySelector("[data-contactar]")?.addEventListener("click",()=>{y.remove(),location.hash=`#/contactar/${p.id}`})}function f(u){if(u.querySelectorAll("[data-ir]").forEach(p=>p.addEventListener("click",()=>location.hash=p.dataset.ir)),u.querySelectorAll("[data-activa]").forEach(p=>p.addEventListener("click",()=>{n.seleccion=p.dataset.activa,d(u)})),u.querySelectorAll("[data-pareja]").forEach(p=>p.addEventListener("click",()=>{const[g,w]=p.dataset.pareja.split("|"),b=i.seleccionar(g,w);b&&l(b.id)})),e&&!n.__abierto&&n.seleccion){n.__abierto=!0;const p=o.coincidencias.find(g=>(g.perdidaId===n.seleccion||g.encontradaId===n.seleccion)&&g.estado!=="Cerrada");p&&l(p.id)}}function d(u){const p=document.createElement("div");p.innerHTML=s(),u.querySelector(".max-w-6xl.px-4.py-8")?.replaceWith(p.firstElementChild),f(u)}return window.__vistaActual=u=>f(u),s()}function Ue(a,e=null){const t=o.current(),i=new be,n=i.contactar(a,t.correo),s={errores:[],confirmado:e==="enviado"};if(!n)return k("Contactar","",'<p class="text-slate-500">Publicación o coincidencia no encontrada.</p>');const r=n.publicacion,l=o.usuarios.find(b=>b.correo===r.dueno)?.nombre||"la otra persona",f=n.origen==="coincidencia",d=f?n.coincidencia.estaActiva(o):r.estado==="Activa"||r.estado==="Con coincidencia",u=f?n.coincidencia.estado:r.estado;function p(){return s.confirmado?k("Contactar con la otra persona","",`<div class="mx-auto max-w-xl rounded-2xl bg-emerald-50 p-8 text-center ring-1 ring-emerald-200 shadow-sm">
           ${L("circuloOk",{caja:"bg-emerald-100 text-emerald-600",tam:"h-16 w-16",iconoTam:"h-8 w-8"})}
           <p class="mt-3 text-lg font-black text-emerald-900">Mensaje entregado a ${m(l)}</p>
           <p class="mt-1 text-sm text-emerald-800">${f?"El sistema ha confirmado el envío. Cuando responda, lo verás en tu hilo de mensajes.":"El sistema ha confirmado el envío. Lo verá en su panel de notificaciones y podréis seguir hablando en el mini chat."}</p>
           <div class="mt-5 flex flex-wrap justify-center gap-3">
             ${$("Abrir el chat",{attrs:`data-ir="#/chat/${a}"`})}
             ${$("Volver a coincidencias",{attrs:'data-ir="#/coincidencias"'})}
             ${$("Inicio",{tipo:"suave",attrs:'data-ir="#/"'})}
           </div>
         </div>`):k(`Contactar con ${m(l)}`,"Escribe el mensaje para organizar la devolución de la mascota.",`
      <div class="mx-auto max-w-xl">
        ${d?"":`<div class="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
                 No se puede contactar: la publicación de la otra persona ya no está activa. El caso termina.
               </div>`}
        <div class="mb-4 flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 shadow-sm">
          ${P(r.fotografía,{envoltura:"h-14 w-14 shrink-0 rounded-xl ring-1 ring-slate-200",clase:"h-14 w-14 object-cover"})}
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-bold text-slate-900">${m(r.especie)} · ${m(r.zona)}</p>
            <p class="truncate text-xs text-slate-600">${r.tipo==="perdida"?"Mascota perdida":"Mascota encontrada"} · ${f?"coincidencia ":"estado "}${m(u)}</p>
          </div>
          <span class="ml-auto">${O(u)}</span>
        </div>
        <form id="form-contacto" class="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
          <label class="block">
            <span class="mb-1 block text-sm font-semibold text-slate-700">Mensaje</span>
            <textarea name="mensaje" rows="4" placeholder="¡Hola! Creo que he encontrado a tu mascota. ¿Hablamos para devolvérla?" ${d?"":"disabled"}
              class="w-full rounded-xl border-0 bg-slate-100 px-4 py-3 text-sm text-slate-900 ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-violet-600"></textarea>
          </label>
          <div class="flex justify-end gap-2">
            <button type="button" data-cancelar class="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50">Cancelar</button>
            <button type="submit" ${d?"":"disabled"} class="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500">Enviar mensaje</button>
          </div>
        </form>
      </div>`)}function g(b){b.querySelectorAll("[data-ir]").forEach(S=>S.addEventListener("click",()=>location.hash=S.dataset.ir)),b.querySelector("[data-cancelar]")?.addEventListener("click",()=>{E("Envío cancelado: no se ha enviado nada.","info"),location.hash="#/coincidencias"}),b.querySelector("#form-contacto")?.addEventListener("submit",S=>{S.preventDefault();const x=new FormData(S.target).get("mensaje");try{i.enviar(a,t.correo,x),s.confirmado=!0,o.save(),w(b),ue({para:r.dueno,de:t.nombre,asunto:`${r.especie} · ${r.zona}`,texto:x,destino:`#/chat/${a}`}).then(y=>{y.motivo==="no_vinculado"&&E("Mensaje enviado. Esa persona aún no ha conectado Telegram, así que verá el aviso al entrar en la web.","info")})}catch(y){s.errores=[y.message];const z=b.querySelector(".max-w-xl > .rounded-xl.bg-rose-50");if(z)z.textContent=y.message;else{const R=document.createElement("div");R.className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200",R.textContent=y.message,b.querySelector("#form-contacto")?.prepend(R)}E(y.message,"error")}})}function w(b){const S=document.createElement("div");S.innerHTML=p(),b.querySelector(".max-w-6xl.px-4.py-8")?.replaceWith(S.firstElementChild),g(b)}return window.__vistaActual=b=>g(b),p()}class Ge{verHistorial(e){return o.publicaciones.filter(t=>t.dueno===e).sort((t,i)=>i.fecha.localeCompare(t.fecha))}seleccionar(e){const t=o.pub(e);return t?t.detalle():null}}class Ye{verPublicaciones(e){return o.publicaciones.filter(t=>t.dueno===e&&t.tipo==="perdida")}recuperar(e,t){if(!t)return{ok:!1,motivo:"cancelado"};const i=o.pub(e);if(!i)throw new Error("Publicación no encontrada.");i.marcarRecuperada();for(const n of o.coincidencias)(n.perdidaId===i.id||n.encontradaId===i.id)&&n.estado!=="Cerrada"&&n.dejarDeNotificar();i.cerrarCoincidencias();for(const n of o.notificaciones)n.publicacionId===i.id&&!n.eliminada&&n.eliminarNotificacion();return o.save(),{ok:!0,publicacion:i}}responder(e){return e}}function ne({confirmar:a=null}={}){const e=o.current(),t=new Ge,i=new Ye,n={pendiente:a};function s(){const d=t.verHistorial(e.correo);return d.length===0?k("Historial de publicaciones","",`<div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
           ${L("carpeta",{caja:"bg-violet-50 text-violet-500",tam:"h-16 w-16",iconoTam:"h-8 w-8"})}
           <p class="mt-3 text-lg font-black text-slate-800">Aún no tienes publicaciones</p>
           <p class="mt-1 text-sm text-slate-600">Cuando publiques una mascota aparecerá aquí con su tipo, fecha y estado.</p>
           <div class="mt-5 flex justify-center">${$("Publicar una mascota",{attrs:'data-ir="#/publicar"'})}</div>
         </div>`):k("Historial de publicaciones","Todas tus publicaciones con su tipo, fecha y estado. Desde aquí puedes marcar una mascota perdida como recuperada.",`
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        ${d.map(u=>{const g=u.tipo==="perdida"&&(u.estado==="Activa"||u.estado==="Con coincidencia")?$("Marcar como recuperada",{tipo:"exito",attrs:`data-recuperar="${u.id}"`}):"";return B(u,{acciones:g})}).join("")}
      </div>
      ${n.pendiente?r(o.pub(n.pendiente)):""}`)}function r(d){return d?`
    <div class="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        ${L("interrogacion",{caja:"bg-amber-100 text-amber-600",tam:"h-12 w-12",iconoTam:"h-6 w-6"})}
        <h3 class="mt-3 text-xl font-black text-slate-900">¿Marcar como recuperada?</h3>
        <p class="mt-2 text-sm text-slate-600">
          La publicación de <b>${m(d.especie)} · ${m(d.zona)}</b> pasará al estado <b>Recuperada</b>:
          dejará de generar coincidencias y notificaciones.
        </p>
        <div class="mt-5 flex justify-end gap-2">
          <button data-no class="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50">Cancelar</button>
          <button data-si class="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500">Sí, confirmar</button>
        </div>
      </div>
    </div>`:""}function l(d){d.querySelectorAll("[data-ir]").forEach(u=>u.addEventListener("click",()=>location.hash=u.dataset.ir)),d.querySelectorAll("[data-recuperar]").forEach(u=>u.addEventListener("click",()=>{n.pendiente=u.dataset.recuperar,f(d)})),d.querySelector("[data-no]")?.addEventListener("click",()=>{n.pendiente=null,E("Cancelado: la publicación sigue activa.","info"),f(d)}),d.querySelector("[data-si]")?.addEventListener("click",()=>{try{i.recuperar(n.pendiente,i.responder(!0)).ok&&(n.pendiente=null,E("Mascota marcada como recuperada. Se han cerrado sus coincidencias.","ok"),f(d))}catch(u){n.pendiente=null,E(u.message,"error"),f(d)}})}function f(d){const u=document.createElement("div");u.innerHTML=s(),d.querySelector(".max-w-6xl.px-4.py-8")?.replaceWith(u.firstElementChild),l(d)}return window.__vistaActual=d=>l(d),s()}class Ke{avisar(e){return o.notificacionesDe(e)}abrir(e){const t=o.notificaciones.find(i=>i.id===e);return t?(t.abrirNotificacion(),o.save(),t):null}consultarCoincidencia(e){const t=o.notificaciones.find(n=>n.id===e);if(!t)return null;const i=o.pub(t.publicacionId);return i?o.coincidencias.find(n=>(n.perdidaId===i.id||n.encontradaId===i.id)&&n.estado!=="Cerrada"):null}eliminar(e){const t=o.notificaciones.find(i=>i.id===e);t&&(t.eliminarNotificacion(),o.save())}}function Xe(){const a=o.current(),e=new Ke,t=e.avisar(a.correo);function i(){return t.length===0?k("Notificaciones","Aquí aparecerán los avisos de posibles coincidencias con tus publicaciones.",`<div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
           ${L("campana",{caja:"bg-violet-50 text-violet-500",tam:"h-16 w-16",iconoTam:"h-8 w-8"})}
           <p class="mt-3 text-lg font-black text-slate-800">No tienes notificaciones</p>
           <p class="mt-1 text-sm text-slate-600">Publica una mascota y te avisaremos en cuanto aparezca una coincidencia.</p>
         </div>`):k("Notificaciones",'Toca una notificación para abrirla: pasa a "Leída" y te lleva a la coincidencia.',`<ul class="mx-auto max-w-2xl space-y-3">
        ${t.map(r=>{const l=o.pub(r.publicacionId);return`
            <li class="flex items-start gap-4 rounded-2xl p-4 ring-1 shadow-sm transition ${r.estado==="Enviada"?"bg-violet-50 ring-violet-200":"bg-white ring-slate-200"}">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">${C("campana","h-5 w-5")}</span>
              <div class="min-w-0 flex-1">
                <p class="text-sm font-bold text-slate-900">${m(r.resumen)}</p>
                <p class="mt-1 text-xs text-slate-600">${m(l?.fecha||"")} · ${r.estado==="Leída"?"leída":r.estado==="Enviada"?"sin leer":"pendiente de envío"}</p>
              </div>
              <div class="flex shrink-0 flex-col items-end gap-2">
                ${O(r.estado)}
                <div class="flex flex-wrap justify-end gap-2">
                  ${r.estado!=="Leída"?$("Abrir",{attrs:`data-abrir="${r.id}"`}):""}
                  ${r.tipo==="mensaje"?M("Ir al chat",`#/chat/${r.publicacionId}`):r.estado==="Leída"?$("Ver coincidencia",{tipo:"suave",attrs:`data-ver="${r.id}"`}):""}
                </div>
              </div>
            </li>`}).join("")}
      </ul>`)}function n(r){r.querySelectorAll("[data-abrir]").forEach(l=>l.addEventListener("click",()=>{const f=e.abrir(l.dataset.abrir);if(E("Notificación abierta.","info"),f?.tipo==="mensaje"){location.hash=`#/chat/${f.publicacionId}`;return}e.consultarCoincidencia(f.id)?location.hash="#/coincidencias":s(r)})),r.querySelectorAll("[data-ver]").forEach(l=>l.addEventListener("click",()=>{const f=e.consultarCoincidencia(l.dataset.ver);location.hash=f?"#/coincidencias":"#/"}))}function s(r){const l=document.createElement("div");l.innerHTML=i(),r.querySelector(".max-w-6xl.px-4.py-8")?.replaceWith(l.firstElementChild),n(r)}return window.__vistaActual=r=>n(r),i()}function Qe(a){const e=o.current(),t=o.pub(a);if(!t||t.eliminada)return k("Ficha de la publicación","",`<div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
         ${L("alerta",{caja:"bg-rose-50 text-rose-500",tam:"h-14 w-14",iconoTam:"h-7 w-7"})}
         <p class="mt-3 text-lg font-black text-slate-800">Publicación no encontrada</p>
         <p class="mt-1 text-sm text-slate-600">Puede que haya sido eliminada o que el enlace no sea correcto.</p>
         <div class="mt-5 flex justify-center">${M("Volver al inicio","#/")}</div>
       </div>`);const i=o.usuarios.find(p=>p.correo===t.dueno),n=i?.nombre||t.dueno,s=e?.correo===t.dueno,r=t.estado==="Activa"||t.estado==="Con coincidencia",l=o.coincidencias.find(p=>p.estado!=="Cerrada"&&(p.perdidaId===t.id||p.encontradaId===t.id)&&[o.pub(p.perdidaId),o.pub(p.encontradaId)].some(g=>g&&g.dueno===e?.correo)),f=l?[o.pub(l.perdidaId),o.pub(l.encontradaId)].find(p=>p?.dueno===e?.correo):null,d=o.publicaciones.filter(p=>p.id!==t.id&&!p.eliminada&&p.estado!=="Caducada"&&(p.dueno===t.dueno||p.especie===t.especie||p.zona===t.zona)).sort((p,g)=>(p.dueno===t.dueno?-1:0)-(g.dueno===t.dueno?-1:0)).slice(0,3),u=[];return s?(u.push('<span class="rounded-xl bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700 ring-1 ring-violet-200">Es tu publicación</span>'),r&&u.push(M("Ver coincidencias","#/coincidencias")),t.tipo==="perdida"&&r&&u.push(M("Marcar como recuperada",`#/historial/recuperar/${t.id}`,{tipo:"exito"}))):e&&r?(u.push(M(`Contactar con ${m(n)}`,`#/contactar/${t.id}`)),u.push(M("Abrir el chat",`#/chat/${t.id}`))):e?u.push('<span class="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-500 ring-1 ring-slate-200">No se puede contactar: la publicación ya no está activa.</span>'):u.push(M("Inicia sesión para contactar","#/entrar")),l&&f&&u.push(M("Ver la coincidencia",`#/coincidencias/${f.id}/detalle`,{tipo:"suave"})),k(`${m(t.especie)} · ${m(t.zona)}`,`${t.tipo==="perdida"?"Mascota perdida":"Mascota encontrada"} publicada el ${m(t.fecha)}.`,`
    <div class="mx-auto max-w-5xl">
      <a href="#/" class="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-violet-700">
        ${C("avanzar","h-4 w-4 -rotate-180")} Volver al inicio
      </a>

      <div class="grid gap-6 md:grid-cols-2">
        <div class="overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200 shadow-sm">
          ${P(t.fotografía,{envoltura:"aspect-[4/3] w-full",clase:"h-full w-full object-cover"})}
        </div>

        <div class="rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
          <div class="flex flex-wrap items-center gap-2">${me(t.tipo)} ${O(t.estado)}</div>
          <h2 class="mt-3 text-2xl font-black tracking-tight text-slate-900">${m(t.especie)} · ${m(t.zona)}</h2>
          <p class="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
            ${C("reloj","h-4 w-4")} Publicada el ${m(t.fecha)}
            <span class="text-slate-300">·</span>
            ${C("chispa","h-4 w-4")} ${t.numCoincidencias} coincidencia(s)
          </p>

          <p class="mt-4 text-sm leading-relaxed text-slate-700">${m(t.descripción)}</p>

          <div class="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
              ${C("usuario","h-5 w-5")}
            </span>
            <div class="min-w-0">
              <p class="truncate text-sm font-bold text-slate-900">${s?"Publicada por ti":`Publicada por ${m(n)}`}</p>
              <p class="truncate text-xs text-slate-600">${m(t.dueno)}${i?.zonaHabitual?` · vive en ${m(i.zonaHabitual)}`:""}</p>
            </div>
          </div>

          <div class="mt-5 flex flex-wrap gap-2">${u.join("")}</div>
        </div>
      </div>

      ${d.length>0?`<section class="mt-10">
              <h3 class="mb-4 text-lg font-black text-slate-900">También te puede interesar</h3>
              <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                ${d.map(p=>B(p,{dueno:o.usuarios.find(g=>g.correo===p.dueno)?.nombre})).join("")}
              </div>
            </section>`:""}
    </div>`)}class Z{static participaDeCoincidencia(e,t){const i=o.pub(e.perdidaId),n=o.pub(e.encontradaId);return!!i&&!!n&&[i.dueno,n.dueno].includes(t)}normalizar(e){return e.map((t,i)=>({id:t.id||`m${i+1}`,de:t.de,texto:t.texto,fecha:t.fecha,leido:!!t.leido}))}hilo(e,t){if(!e||!t)return null;const i=o.coincidencia(e);if(i)return this.hiloDesdeCoincidencia(i,t);const n=o.pub(e);if(n&&!n.eliminada)return this.hiloDesdePublicacion(n,o.conversacionDe(e,t),t);const s=o.conversacion(e);if(!s)return null;const r=o.pub(s.publicacionId);return r&&!r.eliminada?this.hiloDesdePublicacion(r,s,t):null}hiloDesdeCoincidencia(e,t){if(!Z.participaDeCoincidencia(e,t))return null;const i=o.pub(e.perdidaId),n=o.pub(e.encontradaId),s=i.dueno===t?n:i,r=e.estaActiva(o),l=e.estado==="Cerrada"?"La coincidencia está cerrada: no se puede escribir.":r?null:"La publicación de la otra persona ya no está activa: no se puede escribir.";return{clave:e.id,tipo:"coincidencia",coincidencia:e,publicacion:s,participantes:[i.dueno,n.dueno],otra:this.usuario(s.dueno),activo:!l,motivo:l,mensajes:this.normalizar(e.mensajes)}}hiloDesdePublicacion(e,t,i){const n=t?t.participantes:[e.dueno,i];if(!n.includes(i)||e.dueno===i&&!t)return null;const r=e.estado==="Activa"||e.estado==="Con coincidencia"?null:"La publicación ya no está activa: no se puede escribir.";return{clave:t?t.id:e.id,tipo:"publicacion",coincidencia:null,publicacion:e,fila:t,participantes:n,otra:this.usuario(this.otro(n,i)),activo:!r,motivo:r,mensajes:this.normalizar(t?t.mensajes:[])}}otro(e,t){return e.find(i=>i!==t)||t}usuario(e){const t=o.usuarios.find(i=>i.correo===e);return{correo:e,nombre:t?.nombre||e}}resumen(e,t){const i=e.mensajes[e.mensajes.length-1];return{clave:e.clave,tipo:e.tipo,activo:e.activo,motivo:e.motivo,otra:e.otra,publicacion:e.publicacion,coincidencia:e.coincidencia,preview:i?i.texto:"Sin mensajes todavía",fecha:i?.fecha||e.publicacion?.fecha||"",noLeidos:e.mensajes.filter(n=>n.de!==t&&!n.leido).length,total:e.mensajes.length}}hilos(e){const t=[];for(const i of o.coincidencias)Z.participaDeCoincidencia(i,e)&&t.push(i.id);for(const i of o.conversaciones)i.incluye(e)&&t.push(i.id);return t.map(i=>this.hilo(i,e)).filter(Boolean).map(i=>this.resumen(i,e)).sort((i,n)=>String(n.fecha).localeCompare(String(i.fecha)))}enviar(e,t,i){const n=String(i??"").trim();if(!n)throw new Error("El mensaje está vacío: no se envía nada.");const s=this.hilo(e,t);if(!s)throw new Error("La conversación no existe.");if(!s.participantes.includes(t))throw new Error("No participas en esta conversación.");if(!s.activo)throw new Error(s.motivo||"No se puede escribir en esta conversación.");let r=s.clave;if(s.tipo==="coincidencia")s.coincidencia.enviarMensaje(t,n);else{let l=s.fila||o.conversacionDe(s.publicacion.id,t);l||(l=new F({id:o.next("h"),publicacionId:s.publicacion.id,participantes:s.participantes}),o.conversaciones.push(l)),l.escribir(t,n),r=l.id}return o.save(),r}marcarLeidos(e,t){const i=o.coincidencia(e);if(i&&Z.participaDeCoincidencia(i,t)){let s=0;for(const r of i.mensajes)r.de!==t&&!r.leido&&(r.leido=!0,s+=1);s&&o.save();return}const n=o.conversacion(e);n&&n.marcarLeidos(t)&&o.save()}}const oe=a=>{const e=new Date(a);return isNaN(e)?"":e.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})},et=a=>{const e=new Date(a);return isNaN(e)?"":e.toLocaleDateString("es-ES",{day:"2-digit",month:"2-digit"})},tt=a=>{const e=new Date(a);return isNaN(e)?"":e.toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"})},at=(a,e)=>new Date(a).toDateString()===new Date(e).toDateString(),it=a=>at(a,new Date);function se(a=null){const e=o.current(),t=new Z,i={clave:a};a&&t.marcarLeidos(a,e.correo);function n(){const c=t.hilos(e.correo),h=i.clave?t.hilo(i.clave,e.correo):null;return h&&!c.some(v=>v.clave===h.clave)&&c.unshift(t.resumen(h,e.correo)),{lista:c,h}}function s(c){return`
    <div class="mx-auto max-w-6xl px-4 py-8">
      <header class="mb-6">
        <h1 class="text-3xl font-black tracking-tight text-slate-900">Mensajes</h1>
        <p class="mt-1 text-slate-500">Mini chat para hablar con la otra persona cuando aparece una coincidencia o cuando contactas desde su publicación.</p>
      </header>
      ${c}
    </div>`}function r(){const{lista:c,h}=n();return i.clave&&!h?s(`
        <div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
          ${L("alerta",{caja:"bg-rose-50 text-rose-500",tam:"h-14 w-14",iconoTam:"h-7 w-7"})}
          <p class="mt-3 text-lg font-black text-slate-800">Conversación no encontrada</p>
          <p class="mt-1 text-sm text-slate-600">Puede que se haya cerrado, que no participes en ella o que todavía no haya nadie escrito.</p>
          <div class="mt-5 flex flex-wrap justify-center gap-3">
            ${$("Ver mis conversaciones",{attrs:'data-ir="#/chat"'})}
            ${$("Inicio",{tipo:"suave",attrs:'data-ir="#/"'})}
          </div>
        </div>`):c.length===0&&!h?s(`
        <div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
          ${L("chat",{caja:"bg-violet-50 text-violet-500",tam:"h-16 w-16",iconoTam:"h-8 w-8"})}
          <p class="mt-3 text-lg font-black text-slate-800">Todavía no tienes conversaciones</p>
          <p class="mt-1 text-sm text-slate-600">Cuando contactes desde una coincidencia o desde la ficha de una mascota, el hilo aparecerá aquí para que podáis poneros de acuerdo.</p>
          <div class="mt-5 flex flex-wrap justify-center gap-3">
            ${$("Ver coincidencias",{attrs:'data-ir="#/coincidencias"'})}
            ${$("Inicio",{tipo:"suave",attrs:'data-ir="#/"'})}
          </div>
        </div>
        <div id="tg-tarjeta" class="mx-auto mt-4 max-w-xl"></div>`):s(`
      <div class="grid gap-5 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <aside class="h-fit rounded-2xl bg-white p-3 ring-1 ring-slate-200 shadow-sm">
          <h2 class="flex items-center justify-between px-2 pb-2 pt-1 text-xs font-bold uppercase tracking-wide text-slate-400">
            <span>Conversaciones</span>
            <span>${c.length}</span>
          </h2>
          <div id="chat-lista" class="space-y-1">${c.map(l).join("")}</div>
          <div id="tg-tarjeta" class="mt-3 border-t border-slate-200 pt-3"></div>
        </aside>

        <section class="flex h-[34rem] flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm">
          ${h?f(h):""}
          <div id="chat-hilos" class="min-h-0 flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
            ${h?d(h):g("Elige una conversación","Toca un hilo de la izquierda o ábrelo desde el detalle de una coincidencia.")}
          </div>
          ${h?h.activo?u():p(h):""}
        </section>
      </div>`)}function l(c){const h=c.clave===i.clave,v=c.publicacion?P(c.publicacion.fotografía,{envoltura:"h-11 w-11 shrink-0 rounded-full ring-1 ring-slate-200",clase:"h-11 w-11 object-cover"}):"",j=c.total?it(c.fecha)?oe(c.fecha):et(c.fecha):"";return`
    <button type="button" data-hilo="${m(c.clave)}" class="w-full rounded-xl p-3 text-left transition ring-2 ${h?"bg-violet-50 ring-violet-500":"ring-transparent hover:bg-slate-50"}">
      <span class="flex items-start gap-3">
        ${v}
        <span class="min-w-0 flex-1">
          <span class="flex items-baseline justify-between gap-2">
            <span class="truncate text-sm font-bold text-slate-900">${m(c.otra.nombre)}</span>
            <span class="shrink-0 text-[11px] text-slate-400">${m(j)}</span>
          </span>
          <span class="mt-1 flex items-center gap-2">
            <span class="min-w-0 flex-1 truncate text-xs text-slate-500">${m(c.preview)}</span>
            ${c.noLeidos?`<span class="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">${c.noLeidos}</span>`:""}
          </span>
          <span class="mt-1 block truncate text-[11px] font-semibold text-violet-600">
            ${c.publicacion?`${m(c.publicacion.especie)} · ${m(c.publicacion.zona)}`:""} · ${c.tipo==="coincidencia"?"coincidencia":"contacto directo"}
          </span>
        </span>
      </span>
    </button>`}function f(c){const h=c.tipo==="coincidencia"?"Coincidencia":"Contacto directo";return`
    <header class="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
      ${P(c.publicacion.fotografía,{envoltura:"h-10 w-10 shrink-0 rounded-full ring-1 ring-slate-200",clase:"h-10 w-10 object-cover"})}
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-black text-slate-900">${m(c.otra.nombre)}</p>
        <p class="truncate text-xs text-slate-500">
          ${h} · ${c.publicacion.tipo==="perdida"?"Mascota perdida":"Mascota encontrada"} · ${m(c.publicacion.especie)} · ${m(c.publicacion.zona)}
        </p>
      </div>
      ${c.coincidencia?O(c.coincidencia.estado):O(c.publicacion.estado)}
      ${M("Ver ficha",`#/publicacion/${c.publicacion.id}`)}
    </header>`}function d(c){if(c.mensajes.length===0)return g("Aún no hay mensajes",c.tipo==="coincidencia"?"Escribe el primero para poneros de acuerdo sobre la devolución de la mascota.":"Escribe el primero para contarle a la otra persona lo que sabes.");let h="";return c.mensajes.map((v,j)=>{const I=c.mensajes[j-1],A=tt(v.fecha),D=A!==h?`<div class="pt-3 text-center"><span class="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-400 ring-1 ring-slate-200">${m(A)}</span></div>`:"";h=A;const N=v.de===e.correo,$e=!!I&&I.de===v.de&&!D,ye=[!N&&!$e?c.otra.nombre:"",oe(v.fecha),N&&v.leido?"leído":""].filter(Boolean).join(" · ");return`
        ${D}
        <div class="flex ${N?"justify-end":"justify-start"}">
          <div class="max-w-[85%] sm:max-w-[75%]">
            <div class="whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-snug ${N?"rounded-br-md bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm":"rounded-bl-md bg-white text-slate-800 ring-1 ring-slate-200"}">${m(v.texto)}</div>
            <p class="mt-1 px-1 text-[11px] text-slate-400 ${N?"text-right":""}">${m(ye)}</p>
          </div>
        </div>`}).join("")}function u(){return`
    <form id="chat-form" class="flex items-end gap-2 border-t border-slate-200 bg-white p-3">
      <label class="sr-only" for="chat-texto">Mensaje</label>
      <textarea id="chat-texto" name="mensaje" rows="1" placeholder="Escribe un mensaje…"
        class="max-h-32 min-h-11 flex-1 resize-none rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-900 ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-violet-600"></textarea>
      <button type="submit" aria-label="Enviar mensaje" title="Enviar"
        class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500">
        ${C("enviar","h-5 w-5")}
      </button>
    </form>`}function p(c){return`
    <div class="border-t border-slate-200 bg-amber-50 px-4 py-3 text-center text-xs font-semibold text-amber-800">
      <span class="inline-flex items-center gap-2">${C("alerta","h-4 w-4")} ${m(c.motivo||"La conversación está cerrada: no se puede escribir.")}</span>
    </div>`}function g(c,h){return`
    <div class="grid h-full place-items-center px-6 text-center">
      <div>
        ${L("chat",{caja:"bg-white text-violet-500 ring-1 ring-slate-200",tam:"h-14 w-14",iconoTam:"h-7 w-7"})}
        <p class="mt-3 text-sm font-black text-slate-700">${m(c)}</p>
        <p class="mt-1 text-xs text-slate-500">${m(h)}</p>
      </div>
    </div>`}function w(c){const h=c.querySelector("#chat-hilos");h&&(h.scrollTop=h.scrollHeight)}function b(){const c=document.querySelector('a[href="#/chat"] [data-badge]');if(!c)return;const h=o.noLeidosChat(e.correo);h>0?c.textContent=h:c.remove()}function S(c){const h=c.querySelector("#chat-lista");h&&(h.innerHTML=n().lista.map(l).join(""),ee(c),b())}const x={fase:"inicio",enlace:"",codigo:"",error:""};function y(c){const h="px-2";return c.conectado?`
      <div class="rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-200">
        <p class="flex items-center gap-2 text-xs font-black text-emerald-800">${C("circuloOk","h-4 w-4")} Avisos por Telegram activos</p>
        <p class="mt-1 text-[11px] leading-snug text-emerald-700">Te avisaremos en Telegram cuando alguien te contacte por primera vez.</p>
        <button type="button" data-tg="off" class="mt-2 text-[11px] font-semibold text-emerald-800 underline">Desconectar</button>
      </div>`:x.fase==="cargando"?`<p class="${h} py-1 text-[11px] text-slate-400">Comprobando Telegram…</p>`:x.fase==="pendiente"?`
      <div class="rounded-xl bg-indigo-50 p-3 ring-1 ring-indigo-200">
        <p class="text-xs font-black text-indigo-900">Paso 2: conecta el bot</p>
        <p class="mt-1 text-[11px] leading-snug text-indigo-700">Pulsa «Start» en Telegram con este código: <b>${m(x.codigo)}</b></p>
        <div class="mt-2 flex flex-wrap gap-2">
          <a href="${m(x.enlace)}" target="_blank" rel="noopener" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-indigo-500">Abrir Telegram</a>
          <button type="button" data-tg="revisar" class="rounded-lg bg-white px-3 py-1.5 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-300 transition hover:bg-indigo-100">Ya lo he hecho</button>
        </div>
      </div>`:x.fase==="error"?`
      <div class="rounded-xl bg-rose-50 p-3 ring-1 ring-rose-200">
        <p class="text-xs font-black text-rose-800">No se pudo conectar</p>
        <p class="mt-1 text-[11px] leading-snug text-rose-700">${m(x.error||"Inténtalo de nuevo en unos segundos.")}</p>
        <button type="button" data-tg="on" class="mt-2 text-[11px] font-semibold text-rose-800 underline">Reintentar</button>
      </div>`:c.disponible?`
    <div class="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <p class="flex items-center gap-2 text-xs font-black text-slate-700">${C("chat","h-4 w-4")} Avisos por Telegram</p>
      <p class="mt-1 text-[11px] leading-snug text-slate-500">Conecta tu cuenta y te avisaremos cuando alguien te contacte.</p>
      <button type="button" data-tg="on" class="mt-2 text-[11px] font-bold text-violet-700 underline">Conectar con Telegram</button>
    </div>`:`<p class="${h} py-1 text-[11px] leading-snug text-slate-400">Los avisos por Telegram no están disponibles ahora mismo.</p>`}function z(c){const h=c.querySelector("#tg-tarjeta");h&&te(e.correo).then(v=>{h.isConnected&&(v.conectado&&(x.fase="conectado"),h.innerHTML=y(v),R(c,h,v))})}function R(c,h,v){h.querySelectorAll("[data-tg]").forEach(j=>j.addEventListener("click",async()=>{const I=j.dataset.tg;if(I==="off"){await Ne(e.correo),x.fase="inicio",E("Cuenta de Telegram desconectada.","info"),z(c);return}if(I==="revisar"){(await te(e.correo)).conectado?(x.fase="conectado",E("¡Cuenta conectada! Ya recibirás los avisos.","ok")):E("Todavía no se ha vinculado: pulsa «Start» en Telegram.","info"),z(c);return}x.fase="cargando",x.error="",h.innerHTML=y(v);const A=await De(e.correo);A.enlace?(x.fase="pendiente",x.enlace=A.enlace,x.codigo=A.codigo||""):(x.fase="error",x.error=A.error||"sin respuesta del servidor"),z(c)}))}function xe(c){const h=i.clave?t.hilo(i.clave,e.correo):null,v=c.querySelector("#chat-hilos");v&&h&&(v.innerHTML=d(h)),w(c)}function Q(c){const h=c.querySelector("#chat-texto");if(h)try{const v=i.clave?t.hilo(i.clave,e.correo):null,I=!!v&&v.mensajes.length===0&&v.otra.correo!==e.correo?{para:v.otra.correo,asunto:`${v.publicacion.especie} · ${v.publicacion.zona}`}:null,A=h.value,D=t.enviar(i.clave,e.correo,A);h.value="",h.style.height="",D!==i.clave&&(i.clave=D,history.replaceState(null,"",`#/chat/${D}`)),xe(c),S(c),h.focus(),I&&ue({...I,de:e.nombre,texto:A,destino:`#/chat/${D}`}).then(N=>{N.enviado&&E(`Aviso enviado a ${I.para} por Telegram.`,"info")})}catch(v){E(v.message,"error")}}function ee(c){c.querySelectorAll("[data-hilo]").forEach(h=>h.addEventListener("click",()=>location.hash=`#/chat/${h.dataset.hilo}`))}function we(c){c.querySelectorAll("[data-ir]").forEach(j=>j.addEventListener("click",()=>location.hash=j.dataset.ir)),ee(c),c.querySelector("#chat-form")?.addEventListener("submit",j=>{j.preventDefault(),Q(c)});const v=c.querySelector("#chat-texto");v?.addEventListener("keydown",j=>{j.key==="Enter"&&!j.shiftKey&&(j.preventDefault(),Q(c))}),v?.addEventListener("input",()=>{v.style.height="auto",v.style.height=`${Math.min(v.scrollHeight,128)}px`}),b(),z(c),w(c)}return window.__vistaActual=c=>we(c),r()}const re=document.getElementById("app"),nt=new pe,ot=[{hash:/^#?\/?$/,vista:()=>ge()},{hash:/^#\/registro$/,vista:()=>K()},{hash:/^#\/registro\/(\w+)$/,vista:a=>K({escenario:a[1]})},{hash:/^#\/entrar$/,vista:()=>K({modo:"entrar"})},{hash:/^#\/publicar$/,vista:()=>ae()},{hash:/^#\/publicar\/(\w+)$/,vista:a=>ae({escenario:a[1]})},{hash:/^#\/coincidencias$/,vista:()=>ie()},{hash:/^#\/coincidencias\/(\w+)(\/detalle)?$/,vista:a=>ie({pre:a[1],detalle:!!a[2]})},{hash:/^#\/contactar\/(\w+)(?:\/(\w+))?$/,vista:a=>Ue(a[1],a[2])},{hash:/^#\/historial$/,vista:()=>ne()},{hash:/^#\/historial\/recuperar\/(\w+)$/,vista:a=>ne({confirmar:a[1]})},{hash:/^#\/notificaciones$/,vista:()=>Xe()},{hash:/^#\/publicacion\/(\w+)$/,vista:a=>Qe(a[1])},{hash:/^#\/chat$/,vista:()=>se()},{hash:/^#\/chat\/([\w-]+)$/,vista:a=>se(a[1])}],st=["#/publicar","#/coincidencias","#/historial","#/notificaciones","#/contactar","#/chat"];function rt(){const a=o.current(),e=a?o.noLeidas(a.correo):0,t=a?o.noLeidosChat(a.correo):0,i=s=>(s==="#/"?!location.hash||location.hash==="#/":location.hash===s||location.hash.startsWith(`${s}/`))?"text-violet-700 bg-violet-50":"text-slate-600 hover:text-violet-700 hover:bg-violet-50",n=[["#/ ","Inicio"],["#/coincidencias","Ver coincidencias"],["#/publicar","Publicar"],["#/historial","Historial"],["#/chat","Mensajes"]];return`
  <nav class="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
    <div class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
      <a href="#/" class="flex items-center gap-2 text-lg font-black tracking-tight text-slate-900">
        <span class="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">${C("huella","h-5 w-5")}</span>
        MascotaSegura
      </a>
      <div class="ml-2 hidden gap-1 md:flex">
        ${n.map(([s,r])=>`<a href="${s.trim()}" class="rounded-xl px-3 py-2 text-sm font-semibold transition ${i(s.trim())}">${r}</a>`).join("")}
      </div>
      <div class="ml-auto flex items-center gap-2">
        <a href="#/chat" class="relative rounded-xl p-2 transition ${t>0?"text-violet-700 bg-violet-50":"text-slate-600 hover:bg-violet-50"}" title="Mensajes" aria-label="Mensajes">
          ${C("chat","h-6 w-6")}
          ${t>0?`<span data-badge class="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">${t}</span>`:""}
        </a>
        <a href="#/notificaciones" class="relative rounded-xl p-2 text-slate-600 transition hover:bg-violet-50" title="Notificaciones" aria-label="Notificaciones">
          ${C("campana","h-6 w-6")}
          ${e>0?`<span class="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">${e}</span>`:""}
        </a>
        ${a?`<span class="hidden text-sm font-semibold text-slate-600 sm:inline">Hola, ${m(a.nombre)}</span>
               <button id="btn-salir" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50">Salir</button>`:`<a href="#/entrar" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50">Entrar</a>
               <a href="#/registro" class="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500">Registrarse</a>`}
      </div>
    </div>
  </nav>`}function ct(){const a=o.estadoSincro==="compartido";return`
  <footer class="mt-12 border-t border-slate-200 bg-white/70">
    <div class="mx-auto max-w-6xl px-4 py-6 text-center text-sm text-slate-400">
      <p class="flex flex-wrap items-center justify-center gap-1.5">
        <span class="inline-block h-2 w-2 rounded-full ${a?"bg-emerald-500":"bg-slate-300"}" aria-hidden="true"></span>
        ${a?"Datos compartidos: lo que publiques aquí lo verán las demás personas.":"Sin conexión con el servidor: de momento los datos sólo se ven en este navegador (se reintentará solo)."}
      </p>
      <p class="mt-2">MascotaSegura · prototipo web de la práctica voluntaria · FIS 2026/2027 · Grupo 4</p>
    </div>
  </footer>`}function U(){const a=location.hash||"#/",e=ot.find(i=>i.hash.test(a)),t=st.some(i=>a.startsWith(i));if(document.querySelectorAll("body > [data-modal]").forEach(i=>i.remove()),t&&!o.current()){location.hash="#/entrar";return}re.innerHTML=rt()+(e?e.vista(a.match(e.hash)):ge())+ct(),document.getElementById("btn-salir")?.addEventListener("click",()=>{nt.cerrarSesion(),location.hash="#/",U()}),window.__vistaActual?.(re)}window.addEventListener("hashchange",U);o.load();U();async function ve({repintar:a=!0}={}){const e=o.estadoSincro,t=await o.sincronizar(),i=o.estadoSincro!==e;if(!a||!(t||i))return;const n=document.activeElement?.tagName;n==="INPUT"||n==="TEXTAREA"||U()}ve();setInterval(()=>ve(),2e4);
