if (localStorage.getItem('adminLogado') !== 'true') window.location.href = 'admin-login.html';

document.getElementById('logoutBtn').onclick = () => {
  localStorage.removeItem('adminLogado');
  window.location.href = 'admin-login.html';
};

let embryos = JSON.parse(localStorage.getItem('embryos') || '[]');
let estoque = JSON.parse(localStorage.getItem('estoqueAtual') || '{}');
let iaResponses = JSON.parse(localStorage.getItem('ia_responses') || '[]');
let leads = JSON.parse(localStorage.getItem('leads') || '[]');
let historicoVendas = JSON.parse(localStorage.getItem('historicoVendas') || '{}');

async function hashString(str) {
  const enc = new TextEncoder();
  const hash = await crypto.subtle.digest('SHA-256', enc.encode(str));
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function saveAll() {
  localStorage.setItem('embryos', JSON.stringify(embryos));
  localStorage.setItem('estoqueAtual', JSON.stringify(estoque));
  localStorage.setItem('ia_responses', JSON.stringify(iaResponses));
  localStorage.setItem('leads', JSON.stringify(leads));
  localStorage.setItem('historicoVendas', JSON.stringify(historicoVendas));
  atualizarStats();
  window.dispatchEvent(new StorageEvent('storage', { key: 'embryos', newValue: JSON.stringify(embryos) }));
  window.dispatchEvent(new StorageEvent('storage', { key: 'estoqueAtual', newValue: JSON.stringify(estoque) }));
  window.dispatchEvent(new StorageEvent('storage', { key: 'ia_responses', newValue: JSON.stringify(iaResponses) }));
}

function atualizarStats() {
  const total = embryos.length;
  const zeroStock = embryos.filter(p => (estoque[p.id] || 0) === 0).length;
  const totalLeads = leads.length;
  document.getElementById('statsArea').innerHTML = `
    <div class="stat-card"><h3>Total Produtos</h3><div>${total}</div></div>
    <div class="stat-card"><h3>Esgotados</h3><div>${zeroStock}</div></div>
    <div class="stat-card"><h3>Total Leads</h3><div>${totalLeads}</div></div>
  `;
}

function loadProducts() {
  const container = document.getElementById('productList');
  container.innerHTML = `<table><thead><tr><th>ID</th><th>Raça</th><th>Nome</th><th>Preço</th><th>Estoque</th><th>Ações</th></tr></thead><tbody>
    ${embryos.map(p => `
      <tr>
        <td>${p.id}</td>
        <td>${p.breed}</td>
        <td>${p.name}</td>
        <td>R$ ${p.price}</td>
        <td>${estoque[p.id] || 0}</td>
        <td>
          <button onclick="editProduct(${p.id})">✏️</button>
          <button class="btn-danger btn-small" onclick="deleteProduct(${p.id})">🗑️</button>
        </td>
      </tr>
    `).join('')}
  </tbody></table>`;
}

function showProductForm() {
  document.getElementById('productForm').style.display = 'block';
  document.getElementById('productId').value = '';
  document.querySelectorAll('#productForm input, #productForm select').forEach(i => i.value = '');
}

function cancelProductForm() {
  document.getElementById('productForm').style.display = 'none';
}

function saveProduct() {
  const id = document.getElementById('productId').value;
  const newProd = {
    id: id ? parseInt(id) : Date.now(),
    breed: document.getElementById('prodBreed').value,
    name: document.getElementById('prodName').value,
    genetics: document.getElementById('prodGenetics').value,
    price: parseFloat(document.getElementById('prodPrice').value),
    stock: parseInt(document.getElementById('prodStock').value),
    image: document.getElementById('prodImage').value,
    sex: document.getElementById('prodSex').value,
    installment: document.getElementById('prodInstallment').value
  };
  if (id) {
    const idx = embryos.findIndex(p => p.id == id);
    embryos[idx] = newProd;
  } else {
    embryos.push(newProd);
  }
  estoque[newProd.id] = newProd.stock;
  saveAll();
  loadProducts();
  loadOutOfStock();
  cancelProductForm();
}

function editProduct(id) {
  const p = embryos.find(p => p.id == id);
  document.getElementById('productId').value = p.id;
  document.getElementById('prodBreed').value = p.breed;
  document.getElementById('prodName').value = p.name;
  document.getElementById('prodGenetics').value = p.genetics || '';
  document.getElementById('prodPrice').value = p.price;
  document.getElementById('prodStock').value = estoque[p.id] || p.stock;
  document.getElementById('prodImage').value = p.image || '';
  document.getElementById('prodSex').value = p.sex;
  document.getElementById('prodInstallment').value = p.installment || '';
  document.getElementById('productForm').style.display = 'block';
}

function deleteProduct(id) {
  if (confirm('Remover este embrião?')) {
    embryos = embryos.filter(p => p.id != id);
    delete estoque[id];
    saveAll();
    loadProducts();
    loadOutOfStock();
  }
}

function loadOutOfStock() {
  const zero = embryos.filter(p => (estoque[p.id] || 0) === 0);
  const container = document.getElementById('outOfStockList');
  if (zero.length === 0) {
    container.innerHTML = '<p>Todos os produtos têm estoque!</p>';
    return;
  }
  container.innerHTML = zero.map(p => `
    <div style="border:1px solid var(--alert); margin:0.5rem; padding:0.5rem; border-radius:12px;">
      <strong>${p.name}</strong><br>
      <input type="number" id="qty_${p.id}" value="1">
      <button onclick="reabastecer(${p.id})">Reabastecer</button>
    </div>
  `).join('');
}

function reabastecer(id) {
  const qty = parseInt(document.getElementById(`qty_${id}`).value);
  if (isNaN(qty) || qty <= 0) return;
  estoque[id] = (estoque[id] || 0) + qty;
  saveAll();
  loadOutOfStock();
  loadProducts();
}

function loadIaResponses() {
  const container = document.getElementById('iaList');
  container.innerHTML = `<table><thead><tr><th>Palavras-chave</th><th>Resposta</th><th>Ações</th></tr></thead><tbody>
    ${iaResponses.map((r, idx) => `
      <tr>
        <td>${r.keywords.join(', ')}</td>
        <td>${r.answer.substring(0, 60)}</td>
        <td>
          <button onclick="editIaResponse(${idx})">✏️</button>
          <button class="btn-danger btn-small" onclick="deleteIaResponse(${idx})">🗑️</button>
        </td>
      </tr>
    `).join('')}
  </tbody></table>`;
}

function showIaForm() {
  document.getElementById('iaForm').style.display = 'block';
  window.currentIa = null;
  document.getElementById('iaKeywords').value = '';
  document.getElementById('iaAnswer').value = '';
}

function cancelIaForm() {
  document.getElementById('iaForm').style.display = 'none';
}

function saveIaResponse() {
  const keywords = document.getElementById('iaKeywords').value.split(',').map(k => k.trim().toLowerCase());
  const answer = document.getElementById('iaAnswer').value;
  if (window.currentIa !== undefined) {
    iaResponses[window.currentIa] = { keywords, answer };
  } else {
    iaResponses.push({ keywords, answer });
  }
  saveAll();
  loadIaResponses();
  cancelIaForm();
}

function editIaResponse(idx) {
  window.currentIa = idx;
  document.getElementById('iaKeywords').value = iaResponses[idx].keywords.join(', ');
  document.getElementById('iaAnswer').value = iaResponses[idx].answer;
  document.getElementById('iaForm').style.display = 'block';
}

function deleteIaResponse(idx) {
  iaResponses.splice(idx, 1);
  saveAll();
  loadIaResponses();
}

function loadLeads() {
  const container = document.getElementById('leadsList');
  if (leads.length === 0) {
    container.innerHTML = '<p>Nenhum lead capturado ainda.</p>';
    return;
  }
  container.innerHTML = `<table><thead><tr><th>Data</th><th>Mensagem</th></tr></thead><tbody>
    ${leads.map(l => `
      <tr>
        <td>${new Date(l.data).toLocaleString()}</td>
        <td>${l.mensagem}</td>
      </tr>
    `).join('')}
  </tbody></table>`;
}

function calcularTotalVendas() {
  let total = 0;
  Object.values(historicoVendas).forEach(v => total += v.valor || 0);
  return total;
}

function mostrarHistorico(periodo) {
  const hoje = new Date();
  const filtrados = Object.entries(historicoVendas).filter(([data, info]) => {
    const dataVenda = new Date(data.split('/').reverse().join('-'));
    if (periodo === 'diario') return data === hoje.toLocaleDateString('pt-BR');
    if (periodo === 'semanal') return (hoje - dataVenda) <= 7 * 24 * 3600000;
    if (periodo === 'mensal') return hoje.getMonth() === dataVenda.getMonth() && hoje.getFullYear() === dataVenda.getFullYear();
    return true;
  });
  let totalVendas = 0, totalValor = 0;
  filtrados.forEach(([d, info]) => {
    totalVendas += info.vendas || 0;
    totalValor += info.valor || 0;
  });
  document.getElementById('historyStats').innerHTML = `
    <div class="stat-card"><div>Vendas período</div><div>${totalVendas}</div></div>
    <div class="stat-card"><div>Valor período</div><div>R$ ${totalValor.toFixed(2)}</div></div>
  `;
  document.getElementById('historyList').innerHTML = filtrados.map(([data, info]) =>
    `<div class="history-item"><span>${data}</span><span>${info.vendas} vendas - R$ ${(info.valor || 0).toFixed(2)}</span></div>`
  ).join('');
  document.getElementById('totalGeralVendas').innerHTML = `R$ ${calcularTotalVendas().toFixed(2)}`;
}

function zerarVendasDia() {
  if (confirm('Zerar vendas do dia? Elas serão salvas no histórico.')) {
    const hoje = new Date().toLocaleDateString('pt-BR');
    const totalVendas = parseInt(localStorage.getItem('total_vendas') || '0');
    const valorTotal = parseFloat(localStorage.getItem('valor_total_vendas') || '0');
    if (totalVendas > 0) historicoVendas[hoje] = { vendas: totalVendas, valor: valorTotal, data: hoje };
    localStorage.setItem('total_vendas', '0');
    localStorage.setItem('valor_total_vendas', '0');
    saveAll();
    mostrarHistorico('diario');
    alert('Vendas zeradas!');
  }
}

function exportarHistoricoVendas() {
  const dados = JSON.stringify(historicoVendas, null, 2);
  const blob = new Blob([dados], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `historico_vendas_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

document.getElementById('configForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const newUser = document.getElementById('newUser').value.trim();
  const newPass = document.getElementById('newPass').value;
  const confirm = document.getElementById('confirmPass').value;
  const email = document.getElementById('recoveryEmail').value.trim();
  if (newPass && newPass !== confirm) {
    alert('Senhas não conferem');
    return;
  }
  if (newUser) localStorage.setItem('adminUsuario', newUser);
  if (newPass) {
    const hash = await hashString(newPass);
    localStorage.setItem('adminSenhaHash', hash);
  }
  if (email) localStorage.setItem('adminEmail', email);
  alert('Configurações salvas!');
});

function exportarDados() {
  const dados = { embryos, estoque, iaResponses, leads, historicoVendas };
  const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `backup_embrioes_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function restaurarPadrao() {
  if (!confirm('Isso apagará todos os produtos, leads e histórico. Deseja continuar?')) return;
  const defaultEmbryos = [
    { id: 1, breed: "Nelore", name: "Nelore PO", genetics: "Touro Garouro", price: 3800, stock: 8, image: "https://images.unsplash.com/photo-1620076544788-1c19a4b5db09?w=300&q=80", sex: "Fêmea", installment: "12x R$ 350" },
    { id: 2, breed: "Angus", name: "Angus Certificado", genetics: "Touro Black Thunder", price: 4500, stock: 5, image: "https://images.unsplash.com/photo-1571939228382-b2f7b7cd6a9e?w=300&q=80", sex: "Macho", installment: "12x R$ 415" },
    { id: 3, breed: "Brahman", name: "Brahman Branco", genetics: "Touro Indian Gold", price: 4200, stock: 12, image: "https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=300&q=80", sex: "Fêmea", installment: "12x R$ 387" },
    { id: 4, breed: "Senepol", name: "Senepol Elite", genetics: "Touro Dakar", price: 5100, stock: 3, image: "https://images.unsplash.com/photo-1546445317-29e4545c9d53?w=300&q=80", sex: "Macho", installment: "12x R$ 470" }
  ];
  embryos = defaultEmbryos;
  let newEstoque = {};
  defaultEmbryos.forEach(p => newEstoque[p.id] = p.stock);
  estoque = newEstoque;
  iaResponses = [
    { keywords: ["preço", "quanto custa"], answer: "Os preços variam de R$ 3.800 a R$ 5.100." },
    { keywords: ["como comprar"], answer: "Entre em contato pelo WhatsApp." },
    { keywords: ["vendedor"], answer: "Vou te conectar com um vendedor." }
  ];
  leads = [];
  historicoVendas = {};
  saveAll();
  loadProducts();
  loadOutOfStock();
  loadIaResponses();
  loadLeads();
  mostrarHistorico('diario');
  alert('Produtos padrão restaurados!');
}

function init() {
  atualizarStats();
  loadProducts();
  loadOutOfStock();
  loadIaResponses();
  loadLeads();
  mostrarHistorico('diario');

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.tab-content').forEach(cont => cont.classList.remove('active'));
      document.getElementById(tab.getAttribute('data-tab')).classList.add('active');
    });
  });

  document.querySelectorAll('.history-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.history-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      mostrarHistorico(tab.getAttribute('data-period'));
    });
  });

  document.getElementById('recoveryEmail').value = localStorage.getItem('adminEmail') || '';
}

init();