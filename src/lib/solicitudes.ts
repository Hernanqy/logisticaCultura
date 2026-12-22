"use client";
import {useState,useEffect} from "react";
import {createClient} from "@supabase/supabase-js";
import type {SolicitudLogistica as Ficha} from "@/types/logistica";
export const entorno = "https://logisticacultura-v1-six.vercel.app";
const conectar = () => createClient("https://nfmjmskvppdxipqhjffi.supabase.co",
  "sb_publishable_M7SspUZB175WlrGdnaObmA_I_tfPIZf", { auth: { storageKey:"lc-neo-sesion", detectSessionInUrl:false, storage:window.sessionStorage } });
let instancia:ReturnType<typeof conectar>|undefined;
export function cliente(){
 return instancia??=conectar();
}
const KEY="gi-logistica-solicitudes";
const evento="lc-actualizar";
function locales():Ficha[]{
 const items=JSON.parse(localStorage.getItem(KEY)||"[]") as Ficha[];
 return items.filter(item=>!localStorage.getItem("lc-vinculada-"+item.id));
}
export function useSolicitudes(){
 const [uid,setUid]=useState<string|null>(null);
 const [datos,setDatos]=useState<Ficha[]>([]);
 const [aviso,setAviso]=useState("");
 const [cargando,setCargando]=useState(true);
 const [ocupado,setOcupado]=useState(false);
 useEffect(()=>{
   if(location.origin!==entorno){setDatos(locales());setCargando(false);return}
   const db=cliente();
   const {data}=db.auth.onAuthStateChange((_evento,sesion)=>setUid(sesion?.user.id||null));
   return ()=>data.subscription.unsubscribe();
 },[]);
 useEffect(()=>{
  let activo=true,revision=0;
  const db=uid?cliente():null;
  async function leer(){
   if(!activo||document.hidden)return;
   const turno=++revision;
   try{
    const rows=locales();
    const r=db?await db.rpc("neogi_solicitudes",{}):{data:[],error:null};
    if(!activo||turno!==revision)return;
    if(r.error)throw r.error;
    const nube=r.data as Ficha[];
    const ids=new Set(nube.map(x=>x.id));
    setDatos([...rows.filter(x=>!ids.has(x.id)),...nube]);
    setAviso("");
   }catch{
    if(activo&&turno===revision){setAviso("No se pudo sincronizar. Revisá la conexión y tu sesión de GI.");setDatos([])}
   }finally{if(activo&&turno===revision)setCargando(false)}
  }
  setDatos([]);setCargando(true);void leer();
  const canal=db?.channel("solicitudes-"+uid).on("postgres_changes",{event:"*",schema:"public",table:"neogi_revisiones",filter:"persona=eq."+uid},()=>void leer()).subscribe();
  const timer=setInterval(leer,10000);
  window.addEventListener(evento,leer);
  window.addEventListener("storage",leer);
  document.addEventListener("visibilitychange",leer);
  return ()=>{
    activo=false;clearInterval(timer);
    window.removeEventListener(evento,leer);window.removeEventListener("storage",leer);
    document.removeEventListener("visibilitychange",leer);
    if(canal&&db)void db.removeChannel(canal);
  };
 },[uid]);
 async function guardar(ficha:Ficha, importar=false){
   if(ocupado)return false;
   setOcupado(true);
   try{
    const sesion=location.origin===entorno?(await cliente().auth.getSession()).data.session:null;
    if((sesion?.user.id||null)!==uid)throw Error();
    if(uid){
     const r=await cliente().rpc("neogi_solicitudes",{ficha,version_previa:ficha.versionNube||null});
     if(r.error)throw r.error;
     if(!ficha.versionNube&&locales().some(x=>x.id===ficha.id))
       localStorage.setItem("lc-vinculada-"+ficha.id,"1");
    }else{
     if(importar||ficha.versionNube||localStorage.getItem("lc-vinculada-"+ficha.id))throw Error();
     const filas=JSON.parse(localStorage.getItem(KEY)||"[]") as Ficha[];
     localStorage.setItem(KEY,JSON.stringify([ficha,...filas.filter(x=>x.id!==ficha.id)]));
    }
    window.dispatchEvent(new Event(evento));
    return true;
   }catch(e){
    const conflicto=(e as {code?:string})?.code==="40001";
    alert(conflicto?"La solicitud cambió en otro equipo. Volvé a abrirla antes de guardar.":"No se pudo confirmar el guardado. Revisá la conexión y tu sesión de GI.");
    return false;
   }finally{setOcupado(false)}
 }
 return {solicitudes:datos,guardar,uid,cargando,aviso,ocupado};
}
