"use client";

import { useState, useEffect, type FormEvent } from "react";
import { createClient } from "@supabase/supabase-js";
import styles from "./pedidos-neo.module.css";

type Pedido = {
  id: number;
  body: string;
  sent: string;
  task: {
    assignee: string;
    step: number;
    issue?: string;
    slot?: { start: string; end: string };
    log?: { at: string }[];
  }
};
type Datos = { filas: Pedido[]; personas: Record<string,string>; hora: number };
const entorno = "https://logisticacultura-v1-six.vercel.app";
const conectar = () => createClient("https://nfmjmskvppdxipqhjffi.supabase.co",
  "sb_publishable_M7SspUZB175WlrGdnaObmA_I_tfPIZf", { auth: { storageKey:"lc-neo-sesion", detectSessionInUrl:false, storage:window.sessionStorage } });
const etapas = ["Sin tomar","Retiro pendiente","En traslado","Devolución pendiente"];
const fecha = (v:string) => v.slice(8,10)+"/"+v.slice(5,7)+" "+v.slice(11,16);

function avisos(p:Pedido, lista:Pedido[], ahora:number) {
  const {slot,step,issue,assignee,log}=p.task;
  const avisos:string[]=issue ? ["Demora · "+issue] : [];
  if (!slot) {
    if (ahora-Date.parse(log?.[log.length-1]?.at || p.sent)>=86400000) avisos.push("24 h sin avances");
    return avisos;
  }
  const inicio=Date.parse(slot.start+"-03:00"),fin=Date.parse(slot.end+"-03:00");
  if(ahora>=fin) avisos.push(step===3?"Devolución vencida":step<2?"Plazo vencido sin retiro registrado":"Entrega vencida");
  else if(ahora>=inicio && step<2) avisos.push(step?"Retiro sin confirmar":"Hora de inicio pasada · sin tomar");
  else if(!step && inicio-ahora<=3600000) avisos.push("Empieza en una hora o menos · sin tomar");
  for(const otro of lista){
    const s=otro.task.slot;
    if(s && otro.id!==p.id && otro.task.assignee===assignee && s.start<slot.end && slot.start<s.end)
      avisos.push("Se superpone con #"+otro.id);
  }
  return avisos;
}

export function PedidosNeo({hoy=false}:{hoy?:boolean}) {
  const [db,setDb]=useState<ReturnType<typeof conectar>|null>(null);
  const [uid,setUid]=useState<string|null>(null);
  const [datos,setDatos]=useState<Datos|null>(null);
  const [error,setError]=useState("");
  const [ocupado,setOcupado]=useState(false);
  useEffect(()=>{
    if(window.location.origin!==entorno)return;
    const client=conectar();
    setDb(client);
    const {data}=client.auth.onAuthStateChange((evento,sesion)=>{
      if(evento!=="TOKEN_REFRESHED")setDatos(null);
      setUid(sesion?.user.id||null);
    });
    return ()=>{data.subscription.unsubscribe();client.auth.stopAutoRefresh()};
  },[]);
  useEffect(()=>{
    if(!db||!uid)return;
    let activo=true,revision=0;
    async function leer(){
      if(!db||document.hidden||!activo)return;
      const ticket=++revision;
      try{
        const [pedidos,info]=await Promise.all([db.rpc("neogi_agenda",{}),db.rpc("neogi_v1",{op:"sync",args:{}})]);
        if(!activo||ticket!==revision)return;
        if(pedidos.error||info.error||info.data?.me!==uid)throw Error();
        const personas:Record<string,string>={};
        for(const u of info.data.users)personas[u.id]=u.name;
        setDatos({filas:pedidos.data,personas,hora:Date.now()});
        setError("");
      }catch{
        if(activo&&ticket===revision){setDatos(null);setError("No se pudo consultar neoGI. Revisá la conexión y tu acceso a GI.")}
      }
    }
    const canal=db.channel("pedidos-"+uid).on("postgres_changes",
      {event:"*",schema:"public",table:"neogi_revisiones",filter:"persona=eq."+uid},
      ()=>void leer()).subscribe(s=>{if(s==="SUBSCRIBED")void leer()});
    void leer();
    const timer=setInterval(leer,10000);
    document.addEventListener("visibilitychange",leer);
    return ()=>{activo=false;clearInterval(timer);document.removeEventListener("visibilitychange",leer);void db.removeChannel(canal)};
  },[uid,db]);
  async function ingresar(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(!db||ocupado)return;
    const form=new FormData(e.currentTarget);
    const nombre=String(form.get("usuario")).trim().toLowerCase();
    setOcupado(true);setError("");
    try{
      const r=await db.auth.signInWithPassword({email:nombre.includes("@")?nombre:nombre+"@usuarios.gi-cultura.app",password:String(form.get("clave"))});
      if(r.error)throw Error();
    }catch{setError("No se pudo ingresar. Revisá tu cuenta de GI y conexión.")}
    finally{setOcupado(false)}
  }
  if(!db)return null;
  const dia=new Date((datos?.hora||Date.now())-10800000).toISOString().slice(0,10);
  const filas=datos?.filas.filter(p=>!hoy||(p.task.slot&&p.task.slot.start.slice(0,10)<=dia&&p.task.slot.end>dia+"T00:00"))||[];
  return <section className={styles.panel}>
    <header><strong>neoGI · {hoy?"Traslados de hoy":"Pedidos del chat"}</strong>
      {uid&&<button type="button" onClick={()=>{setDatos(null);setUid(null);setError("");void db.auth.signOut({scope:"local"})}}>Salir de neoGI</button>}
    </header>
    {!uid?<details><summary>Ingresar con mi cuenta de GI</summary>
      <p>Consultá los pedidos abiertos de tus chats. La sesión dura mientras mantengas esta pestaña abierta.</p>
      <form onSubmit={ingresar}>
       <input required name="usuario" autoComplete="username" aria-label="Usuario GI" placeholder="Usuario GI"/>
       <input required name="clave" type="password" autoComplete="current-password" aria-label="Contraseña" placeholder="Contraseña"/>
       <button disabled={ocupado}>{ocupado?"Ingresando…":"Ingresar"}</button>
      </form>
    </details>:datos?<><p>{filas.length} abiertos · Actualizado a las {new Date(datos.hora).toLocaleTimeString("es-AR",{timeZone:"America/Argentina/Buenos_Aires"})} · Avances desde neoGI</p>
     {filas.map(p=><article key={p.id}>
      <strong>#{p.id} · {p.task.slot?fecha(p.task.slot.start)+" – "+fecha(p.task.slot.end):"Sin horario"}</strong>
      <div>{p.body}</div>
      <small>{datos.personas[p.task.assignee]||"Perfil inactivo"} · {etapas[p.task.step]}</small>
      {avisos(p,datos.filas,datos.hora).map(a=><em key={a}>{a}</em>)}
     </article>)}
     {hoy&&<p>Los pedidos sin horario aparecen en Solicitudes.</p>}
    </>:!error&&<p>Consultando pedidos…</p>}
    {error&&<p role="alert">{error}</p>}
    <footer>{hoy?"Operativo de este equipo":"Solicitudes de este equipo"}</footer>
  </section>;
}
