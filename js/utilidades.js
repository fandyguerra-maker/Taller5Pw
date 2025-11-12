var API_LIST = 'https://dragonball-api.com/api/characters?limit=60';
function API_DETAIL(id){ return 'https://dragonball-api.com/api/characters/' + id; }
function safe(u){ return encodeURI(u || ''); }
function norm(s){ return (s || '').toLowerCase().replace(/\s|-/g,''); }

var TARGET_ORDER = [
  'Goku','Vegeta','Piccolo','Bulma',
  'Freezer','Zarbon','Dodoria','Ginyu',
  'Cell','Gohan','Krillin','Tenshinhan'
];
function cargarListado(){
  var grid = document.getElementById('characterGrid');
  if(!grid){ console.error('No existe #characterGrid'); return; }

  fetch(API_LIST, { cache:'no-store' })
    .then(function(res){
      if(!res.ok) throw new Error('No se pudo obtener el listado ('+res.status+')');
      return res.json();
    })
    .then(function(data){
      var items = (data && data.items) ? data.items : [];

      var byName = {};
      items.forEach(function(p){ byName[norm(p.name)] = p; });

      var lista = [];
      TARGET_ORDER.forEach(function(n){
        var key = norm(n);
        if(key === 'cell'){ 
          var found = byName['celula'] || byName['cell'];
          if(found) lista.push(found);
        }else if(byName[key]){
          lista.push(byName[key]);
        }
      });

      if(lista.length < 12){
        items.some(function(p){
          if(lista.indexOf(p) === -1 && lista.length < 12){ lista.push(p); }
          return lista.length >= 12;
        });
      }

      grid.innerHTML = '';
      lista.forEach(function(p){
        var displayName = (norm(p.name) === 'celula') ? 'Cell' : (p.name || '');

        var card = document.createElement('article');
        card.className = 'card';
        card.innerHTML =
          '<div class="thumb"><img src="'+ safe(p.image) +'" alt="'+ displayName +'"></div>'+
          '<h2>'+ displayName +'</h2>'+
          '<div class="info">'+
            '<p><b>Race:</b> '+ (p.race || 'Unknown') +'</p>'+
            '<p><b>Gender:</b> '+ (p.gender || 'Unknown') +'</p>'+
            '<p><b>Ki:</b> '+ (p.ki || '---') +'</p>'+
            '<p><b>Affiliation:</b> '+ (p.affiliation || '---') +'</p>'+
          '</div>';

        card.addEventListener('click', function(){
          verDetalleEnModal(p.id);
        });

        grid.appendChild(card);
      });
    })
    .catch(function(err){
      console.error(err);
      grid.innerHTML = '<p style="color:#f66;text-align:center;">Error al cargar personajes.</p>';
    });
}

function verDetalleEnModal(id){
  var overlay = document.getElementById('overlay');
  var img = document.getElementById('detail-image');
  var name = document.getElementById('detail-name');
  var meta = document.getElementById('detail-meta');
  var desc = document.getElementById('detail-desc');
  var tSection = document.getElementById('transformations');
  var tList = document.getElementById('transformations-list');
  var tfTitle = document.getElementById('tf-title');

  fetch(API_DETAIL(id), { cache:'no-store' })
    .then(function(res){
      if(!res.ok) throw new Error('No se pudo obtener el detalle ('+res.status+')');
      return res.json();
    })
    .then(function(d){
      var displayName = (norm(d.name) === 'celula') ? 'Cell' : (d.name || '');

      img.src = safe(d.image);
      img.alt = displayName;
      name.textContent = displayName;

      meta.innerHTML =
        '<p><b>Race:</b> ' + (d.race || 'Unknown') + '</p>' +
        '<p><b>Gender:</b> ' + (d.gender || 'Unknown') + '</p>' +
        '<p><b>Ki:</b> ' + (d.ki || '---') + ' &nbsp; <b>Max Ki:</b> ' + (d.maxKi || '---') + '</p>' +
        '<p><b>Affiliation:</b> ' + (d.affiliation || '---') + '</p>';

      desc.textContent = d.description || 'Sin descripción disponible.';
      tfTitle.textContent = 'Transformaciones de ' + displayName;
      var list = (d.transformations || d.Transformations || d.transformationsList || []);
      if (Object.prototype.toString.call(list) === '[object Array]' && list.length > 0) {
        tList.innerHTML = '';
        list.forEach(function(t){
          var tImg = (t && (t.image || t.img)) ? safe(t.image || t.img) : '';
          var tName = (t && t.name) ? t.name : 'Transformación';
          var tKi   = (t && t.ki) ? ('<div class="t-ki">Ki: '+ t.ki +'</div>') : '';
          var card = document.createElement('div');
          card.className = 't-card';
          card.innerHTML =
            '<img src="'+ (tImg||'') +'" alt="'+ tName +'">'+
            '<div class="t-name">'+ tName +'</div>'+ tKi;
          tList.appendChild(card);
        });
        tSection.hidden = false;
      } else {
        tList.innerHTML = '<div class="t-empty">Sin transformaciones disponibles.</div>';
        tSection.hidden = false;
      }

      overlay.classList.add('active');
      overlay.setAttribute('aria-hidden','false');
    })
    .catch(function(err){
      console.error(err);
      alert('Error al cargar el personaje.');
    });
}

function cerrarModal(){
  var overlay = document.getElementById('overlay');
  if(overlay){
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden','true');
  }
}
function wireModalClose(){
  var overlay = document.getElementById('overlay');
  var btn = document.getElementById('close-overlay');

  if(btn) btn.addEventListener('click', cerrarModal);
  if(overlay){
    overlay.addEventListener('click', function(e){
      if(e.target && e.target.id === 'overlay'){ cerrarModal(); }
    });
  }
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){ cerrarModal(); }
  });
}
document.addEventListener('DOMContentLoaded', function(){
  wireModalClose();
  cargarListado();
});
