// escapa o texto do banco antes de ir pro innerHTML
function esc(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

// o arquivo da imagem tem o nome do título sem acento e com hífen
function slug(texto) {
  return texto
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function preco(valor) {
  return Number(valor).toFixed(2).replace('.', ',');
}

function dataBR(iso) {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

// tipo é destaque para o banner grande, capa para a vertical e banner para o da lista
function imagem(tipo, titulo) {
  const nome = slug(titulo);
  return `<div class="img">
    <img src="/img/${tipo}/${nome}.jpg" alt="${esc(titulo)}" data-tipo="${tipo}" data-nome="${nome}"
         onerror="imagemFalhou(this)">
    <span class="fallback">${esc(titulo)}</span>
  </div>`;
}

function imagemFalhou(img) {
  // sem banner próprio tenta o destaque, mostrando o topo onde fica o título
  if (img.dataset.tipo === 'banner') {
    img.dataset.tipo = 'destaque';
    img.classList.add('topo');
    img.src = `/img/destaque/${img.dataset.nome}.jpg`;
    return;
  }
  img.parentNode.classList.add('sem-img');
  img.remove();
}

// o localStorage pode estar bloqueado no navegador
function lerLocal(chave) {
  try { return localStorage.getItem(chave); } catch { return null; }
}

function guardarSessao(id, nome) {
  localStorage.setItem('usuarioId', id);
  localStorage.setItem('usuarioNome', nome);
}

function limparSessao() {
  localStorage.removeItem('usuarioId');
  localStorage.removeItem('usuarioNome');
}

async function postar(url, corpo) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo)
  });
  return { ok: res.ok, dados: await res.json() };
}

// só aceita páginas do próprio site, para ninguém mandar o usuário pra fora pela URL
const DESTINOS_PERMITIDOS = ['assinatura.html', 'index.html', 'catalogo.html', 'perfil.html'];
function destinoSeguro(padrao) {
  const pedido = new URLSearchParams(location.search).get('proximo');
  return DESTINOS_PERMITIDOS.includes(pedido) ? pedido : padrao;
}

// volta pelo histórico quando dá, senão usa o endereço padrão
function seta(padrao) {
  return `<a class="seta" href="${padrao}" aria-label="Voltar"
             onclick="if (history.length > 1) { history.back(); return false; }">←</a>`;
}

function montarCabecalho() {
  const el = document.getElementById('cabecalho');
  if (!el) return;

  const logo = `<a class="logo" href="index.html" aria-label="Folhetim - Início"><span>F</span><i></i></a>`;
  const nome = lerLocal('usuarioNome');
  const perfil = (lerLocal('usuarioId') && nome)
    ? `<a class="perfil logado" href="perfil.html" aria-label="Meu perfil (${esc(nome)})">${esc(nome.trim().charAt(0).toUpperCase())}</a>`
    : `<a class="perfil" href="login.html?proximo=perfil.html" aria-label="Entrar na minha conta">
    <svg viewBox="0 0 54 54"><circle cx="27" cy="20" r="9" fill="#5B7FA3"/>
    <path d="M10 50c0-10 8-16 17-16s17 6 17 16z" fill="#5B7FA3"/></svg></a>`;

  if (el.dataset.modo === 'busca') {
    const busca = new URLSearchParams(location.search).get('busca') || '';
    el.className = 'cab';
    el.innerHTML = `${logo}
      <input class="busca" id="campo-busca" type="search" value="${esc(busca)}"
             placeholder="Buscar novela, ator ou autor">
      ${perfil}`;
    document.getElementById('campo-busca').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const texto = e.target.value.trim();
        location.href = 'catalogo.html' + (texto ? '?busca=' + encodeURIComponent(texto) : '');
      }
    });
  } else {
    el.className = 'cab cab-assinatura';
    el.innerHTML = `${logo}<span class="titulo-pilula">${esc(el.dataset.titulo || 'ASSINATURA')}</span>${perfil}`;
  }
}

document.addEventListener('DOMContentLoaded', montarCabecalho);
