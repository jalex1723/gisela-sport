(() => {
  const KEY = "giselaSportData";
  const defaults = {
    clientes: [
      {id:1,nombre:"Consejo Comunitario La Esperanza",tipo:"Institucional",telefono:"",correo:""},
      {id:2,nombre:"Cliente particular",tipo:"Particular",telefono:"",correo:""}
    ],
    inventario: [
      {id:1,producto:"Camiseta deportiva",talla:"M",color:"Azul",stock:35,precio:45000},
      {id:2,producto:"Sudadera",talla:"L",color:"Negro",stock:18,precio:65000},
      {id:3,producto:"Camibuso",talla:"12",color:"Blanco",stock:42,precio:55000}
    ],
    ventas: [
      {id:1,fecha:"2026-11-11",cliente:"Cliente institucional",producto:"Uniformes deportivos",cantidad:1,valor:1250000,total:1250000,estado:"Registrada"},
      {id:2,fecha:"2026-11-08",cliente:"Cliente particular",producto:"Camisetas",cantidad:1,valor:350000,total:350000,estado:"Pagada"}
    ],
    cotizaciones: [
      {id:1,numero:"CT-003",cliente:"Consejo Comunitario La Esperanza",fecha:"2026-11-11",descripcion:"Uniformes deportivos",valor:2400000,estado:"Pendiente"},
      {id:2,numero:"CT-002",cliente:"Cliente institucional",fecha:"2026-11-05",descripcion:"Dotación deportiva",valor:1800000,estado:"Aprobada"}
    ]
  };
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)) || defaults; } catch { data = defaults; }
  Object.keys(defaults).forEach(k => { if (!Array.isArray(data[k])) data[k] = defaults[k]; });
  const save = () => localStorage.setItem(KEY, JSON.stringify(data));
  const money = n => new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0}).format(Number(n)||0);
  const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const page = location.pathname.split("/").pop().replace(".html","") || "index";
  const names = {index:"Panel principal",ventas:"Ventas",inventario:"Inventario",clientes:"Clientes",cotizaciones:"Cotizaciones",reportes:"Reportes"};
  const nav = [["index","Panel principal"],["ventas","Ventas"],["inventario","Inventario"],["clientes","Clientes"],["cotizaciones","Cotizaciones"],["reportes","Reportes"]];
  const shell = content => {
    document.title = (names[page]||"Gisela Sport")+" | Gisela Sport";
    document.getElementById("app").innerHTML = `
      <header><div class="brand">GISELA <strong>SPORT</strong><small>Sistema de gestión</small></div><div class="user">Usuario administrador</div></header>
      <div class="layout"><aside><h3>MENÚ PRINCIPAL</h3>${nav.map(([p,n])=>`<a class="${page===p?"active":""}" href="${p==="index"?"index.html":p+".html"}">${n}</a>`).join("")}</aside>
      <main><div class="top"><div><p class="crumb">Gisela Sport / ${names[page]}</p><h1>${names[page]}</h1><p class="desc">${descriptions[page]||""}</p></div><span class="tag">SISTEMA WEB</span></div>${content}</main></div>
      <footer>Gisela Sport · Sistema de gestión académico · 2026</footer>
      <div id="modal" class="modal" aria-hidden="true"><div class="modal-card"><button class="close" type="button" aria-label="Cerrar">×</button><h2 id="modalTitle">Registro</h2><form id="recordForm"><div id="formFields"></div><div class="form-actions"><button type="button" class="secondary" id="cancelModal">Cancelar</button><button type="submit">Guardar información</button></div></form></div></div>`;
  };
  const descriptions = {
    index:"Resumen general de la operación de Gisela Sport.",
    ventas:"Registra las ventas y consulta los movimientos del negocio.",
    inventario:"Controla prendas, tallas, colores, precios y existencias.",
    clientes:"Administra los datos de clientes particulares e institucionales.",
    cotizaciones:"Crea cotizaciones y realiza seguimiento a su estado.",
    reportes:"Consulta indicadores generales de ventas e inventario."
  };
  const stat = (label,value,note) => `<article><small>${label}</small><b>${value}</b><span>${note}</span></article>`;
  const table = (headers, rows, empty="No hay registros todavía.") => `<div class="table-wrap"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.length?rows.join(""):`<tr><td colspan="${headers.length}" class="empty">${empty}</td></tr>`}</tbody></table></div>`;
  const toolbar = (placeholder,action,label) => `<div class="toolbar"><input id="searchInput" placeholder="${placeholder}" aria-label="${placeholder}"><button data-action="${action}">${label}</button></div>`;
  const actionButtons = (type,id) => `<div class="actions"><button class="small-btn" data-edit="${type}" data-id="${id}">Editar</button><button class="small-btn danger" data-delete="${type}" data-id="${id}">Eliminar</button></div>`;
  const schemas = {
    clientes:{title:"Cliente",fields:[["nombre","Nombre del cliente","text",true],["tipo","Tipo de cliente","select",true,["Particular","Institucional"]],["telefono","Teléfono","tel"],["correo","Correo electrónico","email"]]},
    inventario:{title:"Producto",fields:[["producto","Nombre del producto","text",true],["talla","Talla","text",true],["color","Color","text",true],["stock","Existencias","number",true],["precio","Precio unitario (COP)","number",true]]},
    ventas:{title:"Venta",fields:[["fecha","Fecha","date",true],["cliente","Cliente","text",true],["productoId","Producto del inventario","select",true],["cantidad","Cantidad","number",true],["valor","Valor unitario (COP)","number",true],["estado","Estado","select",true,["Registrada","Pagada","Pendiente"]]]},
    cotizaciones:{title:"Cotización",fields:[["numero","Número de cotización","text",true],["cliente","Nombre del cliente","text",true],["direccion","Dirección","text",true],["telefono","Teléfono","tel",true],["fecha","Fecha","date",true],["cantidad","Cantidad","number",true],["detalle","Detalle de los productos o servicios","textarea",true],["valorUnitario","Valor unitario (COP)","number",true],["firma","Nombre de quien genera la cotización","text",true],["estado","Estado","select",true,["Pendiente","Aprobada","Rechazada"]]]}
  };
  let editing = null;
  function openForm(type,id=null) {
    const schema=schemas[type], record=id?data[type].find(x=>x.id===Number(id)):null;
    editing={type,id:record?.id||null};
    document.getElementById("modalTitle").textContent=(record?"Editar ":"Nuevo ")+schema.title.toLowerCase();
    document.getElementById("formFields").innerHTML=schema.fields.map(([key,label,kind,required,opts])=>{
      const value=record?.[key]??(kind==="date"?new Date().toISOString().slice(0,10):"");
      if(kind==="select") { const choices = type==="ventas" && key==="productoId" ? data.inventario.map(p=>({value:String(p.id),label:`${p.producto} · Talla ${p.talla} · ${p.color} (Stock: ${p.stock})`})) : opts.map(o=>({value:o,label:o})); const selected = type==="ventas" && key==="productoId" ? String(record?.productoId ?? "") : String(value); return `<label>${label}<select name="${key}" ${required?"required":""}><option value="">Selecciona una opción</option>${choices.map(o=>`<option value="${esc(o.value)}" ${selected===o.value?"selected":""}>${esc(o.label)}</option>`).join("")}</select></label>`; }
      if(kind==="textarea") return `<label>${label}<textarea name="${key}" rows="3" ${required?"required":""}>${esc(value)}</textarea></label>`;
      return `<label>${label}<input name="${key}" type="${kind}" value="${esc(value)}" ${required?"required":""} ${kind==="number"?'min="0" step="1"':""}></label>`;
    }).join("");
    const modal=document.getElementById("modal"); modal.classList.add("show"); modal.setAttribute("aria-hidden","false");
  }
  function printQuote(id){
    const q=data.cotizaciones.find(x=>x.id===Number(id));if(!q)return;
    const w=window.open("","_blank","width=850,height=700");if(!w){alert("Permite las ventanas emergentes para imprimir la cotización.");return;}
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Cotización ${esc(q.numero)}</title><style>body{font-family:Arial,sans-serif;color:#26364a;margin:40px}header{border-bottom:4px solid #142d4e;padding-bottom:18px;display:flex;justify-content:space-between}.brand{font-size:28px;font-weight:bold;color:#142d4e}.brand span{color:#e99b31}.muted{color:#68788b;font-size:13px}.number{font-size:22px;color:#142d4e;margin-top:35px}.details{margin:28px 0;padding:18px;background:#f3f5f8;line-height:1.8}.line{display:flex;justify-content:space-between;border-bottom:1px solid #dce2e9;padding:16px 0}.total{font-size:21px;font-weight:bold;text-align:right;margin-top:24px}.sign{display:flex;justify-content:space-between;margin-top:100px}.sign div{width:42%;border-top:1px solid #526174;padding-top:9px;text-align:center;font-size:13px}.foot{margin-top:45px;text-align:center;color:#8290a2;font-size:11px}@media print{body{margin:20mm}}</style></head><body><header><div><div class="brand">GISELA <span>SPORT</span></div><div class="muted">Uniformes y artículos deportivos</div></div><div><b>COTIZACIÓN</b><div class="muted">Documento comercial</div></div></header><div class="number">Cotización ${esc(q.numero)}</div><div class="details"><b>Cliente:</b> ${esc(q.cliente)}<br><b>Dirección:</b> ${esc(q.direccion||"—")}<br><b>Teléfono:</b> ${esc(q.telefono||"—")}<br><b>Fecha:</b> ${esc(q.fecha)}<br><b>Estado:</b> ${esc(q.estado)}</div><div class="line"><b>Cantidad</b><b>Detalle</b><b>Valor unitario</b><b>Total</b></div><div class="line"><span>${Number(q.cantidad||1)}</span><span>${esc(q.detalle||q.descripcion||"—")}</span><span>${money(q.valorUnitario||q.valor)}</span><span>${money(q.total??q.valor)}</span></div><div class="total">TOTAL: ${money(q.total??q.valor)}</div><div class="sign"><div>Firma de quien genera<br>${esc(q.firma||"Gisela Sport")}</div><div>Aceptación del cliente</div></div><div class="foot">Gracias por confiar en Gisela Sport.</div><script>window.onload=()=>window.print();<\/script></body></html>`);
    w.document.close();
  }
  function closeForm(){const m=document.getElementById("modal");m.classList.remove("show");m.setAttribute("aria-hidden","true");editing=null;}
  function render() {
    if(page==="index") {
      const total=data.ventas.reduce((s,x)=>s+Number(x.total||0),0);
      shell(`<section class="stats">${stat("Ventas registradas",data.ventas.length,"Movimientos guardados")}${stat("Total vendido",money(total),"Suma de ventas registradas")}${stat("Productos registrados",data.inventario.length,"Referencias en inventario")}${stat("Clientes",data.clientes.length,"Registros guardados")}</section>
      <section class="panel"><h2>Actividad reciente</h2>${table(["Módulo","Detalle","Estado"],[
        ...data.ventas.slice(-3).reverse().map(x=>`<tr><td>Venta</td><td>${esc(x.cliente)} · ${esc(x.producto)}</td><td>${esc(x.estado)}</td></tr>`),
        ...data.cotizaciones.slice(-2).reverse().map(x=>`<tr><td>Cotización</td><td>${esc(x.numero)} · ${esc(x.cliente)}</td><td>${esc(x.estado)}</td></tr>`)
      ])}</section><p class="hint">Los indicadores se actualizan con los registros guardados en este navegador.</p>`);
    } else if(page==="clientes") {
      shell(`${toolbar("Buscar cliente","add:clientes","+ Nuevo cliente")}<section class="panel">${table(["Nombre","Tipo","Teléfono","Correo","Acciones"],data.clientes.map(x=>`<tr><td>${esc(x.nombre)}</td><td>${esc(x.tipo)}</td><td>${esc(x.telefono||"—")}</td><td>${esc(x.correo||"—")}</td><td>${actionButtons("clientes",x.id)}</td></tr>`))}</section>`);
    } else if(page==="inventario") {
      shell(`${toolbar("Buscar producto","add:inventario","+ Agregar producto")}<section class="panel">${table(["Producto","Talla","Color","Existencias","Precio unitario","Acciones"],data.inventario.map(x=>`<tr><td>${esc(x.producto)}</td><td>${esc(x.talla)}</td><td>${esc(x.color)}</td><td>${x.stock}</td><td>${money(x.precio)}</td><td>${actionButtons("inventario",x.id)}</td></tr>`))}</section>`);
    } else if(page==="ventas") {
      shell(`${toolbar("Buscar venta o cliente","add:ventas","+ Nueva venta")}<section class="panel">${table(["Fecha","Cliente","Producto","Cantidad","Total","Estado","Acciones"],data.ventas.map(x=>`<tr><td>${esc(x.fecha)}</td><td>${esc(x.cliente)}</td><td>${esc(x.producto)}</td><td>${x.cantidad}</td><td>${money(x.total)}</td><td>${esc(x.estado)}</td><td>${actionButtons("ventas",x.id)}</td></tr>`))}</section>`);
    } else if(page==="cotizaciones") {
      shell(`${toolbar("Buscar cotización o cliente","add:cotizaciones","+ Nueva cotización")}<section class="panel">${table(["Número","Cliente","Fecha","Descripción","Valor","Estado","Acciones"],data.cotizaciones.map(x=>`<tr><td>${esc(x.numero)}</td><td>${esc(x.cliente)}</td><td>${esc(x.fecha)}</td><td>${esc(x.descripcion)}</td><td>${money(x.total??x.valor)}</td><td><select class="status-select" data-status="${x.id}"><option ${x.estado==="Pendiente"?"selected":""}>Pendiente</option><option ${x.estado==="Aprobada"?"selected":""}>Aprobada</option><option ${x.estado==="Rechazada"?"selected":""}>Rechazada</option></select></td><td>${actionButtons("cotizaciones",x.id)}<button class="small-btn" data-print-quote="${x.id}">Imprimir</button></td></tr>`))}</section>`);
    } else if(page==="reportes") {
      const total=data.ventas.reduce((s,x)=>s+Number(x.total||0),0), stock=data.inventario.reduce((s,x)=>s+Number(x.stock||0),0);
      const max=Math.max(1,...data.ventas.map(x=>Number(x.total||0)));
      shell(`<section class="stats">${stat("Ventas registradas",data.ventas.length,"Total de operaciones")}${stat("Ingresos registrados",money(total),"Suma de ventas")}${stat("Unidades en inventario",stock,"Existencias actuales")}${stat("Cotizaciones pendientes",data.cotizaciones.filter(x=>x.estado==="Pendiente").length,"Por hacer seguimiento")}</section><section class="panel"><h2>Ventas registradas</h2><div class="bars">${data.ventas.length?data.ventas.slice(-8).map(x=>`<div style="height:${Math.max(12,Number(x.total||0)/max*85)}%"><span>${money(x.total)}</span><small>${esc(x.fecha)}</small></div>`).join(""):'<p class="hint">Aún no hay ventas para mostrar.</p>'}</div></section>`);
    }
    bind();
  }
  function bind(){
    document.querySelectorAll("[data-action]").forEach(b=>b.addEventListener("click",()=>openForm(b.dataset.action.split(":")[1])));
    document.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>openForm(b.dataset.edit,b.dataset.id)));
    document.querySelectorAll("[data-print-quote]").forEach(b=>b.addEventListener("click",()=>printQuote(b.dataset.printQuote)));
    document.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{
      const type=b.dataset.delete,id=Number(b.dataset.id);
      if(confirm("¿Deseas eliminar este registro?")){if(type==="ventas"){const sale=data.ventas.find(x=>x.id===id);const product=data.inventario.find(p=>p.id===Number(sale?.productoId));if(product)product.stock+=Number(sale.cantidad||0);}data[type]=data[type].filter(x=>x.id!==id);save();render();}
    }));
    const search=document.getElementById("searchInput");
    if(search) search.addEventListener("input",()=>{const q=search.value.toLocaleLowerCase("es");document.querySelectorAll("tbody tr").forEach(tr=>tr.style.display=tr.textContent.toLocaleLowerCase("es").includes(q)?"":"none");});
    document.querySelectorAll("[data-status]").forEach(s=>s.addEventListener("change",()=>{const x=data.cotizaciones.find(x=>x.id===Number(s.dataset.status));if(x){x.estado=s.value;save();}}));
    document.getElementById("recordForm")?.addEventListener("submit",e=>{
      e.preventDefault();if(!editing)return;
      const type=editing.type, values=Object.fromEntries(new FormData(e.currentTarget).entries());
      ["cantidad","valor","precio","stock"].forEach(k=>{if(values[k]!==undefined)values[k]=Number(values[k]);});
      if(type==="cotizaciones"){values.cantidad=Number(values.cantidad);values.valorUnitario=Number(values.valorUnitario);values.total=values.cantidad*values.valorUnitario;values.valor=values.total;values.descripcion=values.detalle;}
      if(type==="ventas"){const product=data.inventario.find(p=>p.id===Number(values.productoId));const quantity=Number(values.cantidad);if(!product){alert("Selecciona un producto válido del inventario.");return;}if(!Number.isInteger(quantity)||quantity<=0){alert("La cantidad debe ser un número entero mayor que cero.");return;}product.stock=Number(product.stock)||0;const old=editing.id?data.ventas.find(x=>x.id===editing.id):null;const oldProduct=old?data.inventario.find(p=>p.id===Number(old.productoId)):null;if(oldProduct){oldProduct.stock=Number(oldProduct.stock)||0;oldProduct.stock+=Number(old.cantidad||0);}if(product.stock<quantity){if(oldProduct)oldProduct.stock-=Number(old.cantidad||0);alert(`Existencias insuficientes. Stock disponible: ${product.stock} unidades.`);return;}product.stock-=quantity;values.producto=product.producto;values.valor=Number(product.precio)||0;values.productoId=product.id;values.cantidad=quantity;values.total=quantity*values.valor;}
      if(editing.id){const i=data[type].findIndex(x=>x.id===editing.id);data[type][i]={...data[type][i],...values};}
      else data[type].push({id:Date.now(),...values});
      save();closeForm();render();
    });
    document.querySelector(".close")?.addEventListener("click",closeForm);
    document.getElementById("cancelModal")?.addEventListener("click",closeForm);
    document.getElementById("modal")?.addEventListener("click",e=>{if(e.target.id==="modal")closeForm();});
  }
  save(); render();
})();