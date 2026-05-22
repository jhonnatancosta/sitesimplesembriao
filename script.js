if (!localStorage.getItem('embryos')) {
  const defaultEmbryos = [
    { id: 1, breed: "Nelore", name: "Embrião Nelore PO", genetics: "Touro: Garouro | Doadora: JADE FIV", price: 3800, installment: "12x R$ 350", image: "imagensboivinos/embriaonelorepotourogarouro.png", sex: "Fêmea", stock: 8 },
    { id: 2, breed: "Angus", name: "Angus Certificado", genetics: "Touro: Black Thunder", price: 4500, installment: "12x R$ 415", image: "imagensboivinos/anguscertificadotouroblackthunder.png", sex: "Macho", stock: 5 },
    { id: 3, breed: "Brahman", name: "Brahman Branco", genetics: "Touro: Indian Gold", price: 4200, installment: "12x R$ 387", image: "imagensboivinos/brahmanbrancotouroindiangold.png", sex: "Fêmea", stock: 12 },
    { id: 4, breed: "Senepol", name: "Senepol Elite", genetics: "Touro: Dakar", price: 5100, installment: "12x R$ 470", image: "imagensboivinos/senepolelitetourodakar.png", sex: "Macho", stock: 3 },
    { id: 5, breed: "Nelore", name: "Nelore Super", genetics: "Touro: Cabaré", price: 3900, installment: "12x R$ 360", image: "imagensboivinos/neloresupertourocabare.png", sex: "Fêmea", stock: 6 },
    { id: 6, breed: "Angus", name: "Angus DNA", genetics: "Touro: Red Angus", price: 4900, installment: "12x R$ 452", image: "imagensboivinos/angusdnatouroredangus.png", sex: "Macho", stock: 4 },
    { id: 7, breed: "Girolando", name: "Girolando Leiteiro", genetics: "Touro: Sol Nascente | Doadora: Vitória", price: 5200, installment: "12x R$ 480", image: "imagensboivinos/girolandoleiteirotourosolnascentedoadoravitoria.png", sex: "Fêmea", stock: 10 },
    { id: 8, breed: "Hereford", name: "Hereford Premium", genetics: "Touro: Colorado", price: 4700, installment: "12x R$ 433", image: "imagensboivinos/herefordpremiumtourocolorado.png", sex: "Macho", stock: 7 },
    { id: 9, breed: "Nelore", name: "Nelore Campeão", genetics: "Touro: Diamante Negro", price: 6200, installment: "12x R$ 570", image: "imagensboivinos/nelorecampeaotourodiamantenegro.png", sex: "Macho", stock: 2 }
  ];
  localStorage.setItem('embryos', JSON.stringify(defaultEmbryos));
  let estoque = {};
  defaultEmbryos.forEach(p => estoque[p.id] = p.stock);
  localStorage.setItem('estoqueAtual', JSON.stringify(estoque));
}
if (!localStorage.getItem('ia_responses')) {
  localStorage.setItem('ia_responses', JSON.stringify([
    { keywords: ["preço", "quanto custa", "preços"], answer: "Nossos embriões variam de R$ 3.800 a R$ 5.100, dependendo da genética e da raça. Posso te enviar uma lista completa pelo WhatsApp, quer?" },
    { keywords: ["como comprar", "compra", "processo"], answer: "A compra é simples: escolha o embrião, fale com nosso time via WhatsApp, realizamos o seu cadastro e entregamos em 5 dias úteis. Aceitamos boleto, pix ou cartão." },
    { keywords: ["vendedor", "humano", "falar com alguém"], answer: "Claro! Vou te conectar com um especialista agora mesmo." },
    { keywords: ["entrega", "frete"], answer: "Entregamos para todo Brasil em tanques criogênicos. O frete é calculado por região, mas temos condições especiais para compras acima de 5 embriões." }
  ]));
}
if (!localStorage.getItem('leads')) localStorage.setItem('leads', JSON.stringify([]));

let embryos = JSON.parse(localStorage.getItem('embryos'));
let estoque = JSON.parse(localStorage.getItem('estoqueAtual'));

function renderProducts() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const activeBreed = document.querySelector('.filter-chip.active')?.getAttribute('data-breed') || 'all';
  const filtered = embryos.filter(p => {
    const matchBreed = activeBreed === 'all' || p.breed === activeBreed;
    const matchSearch = p.name.toLowerCase().includes(searchTerm) || p.breed.toLowerCase().includes(searchTerm) || (p.genetics && p.genetics.toLowerCase().includes(searchTerm));
    return matchBreed && matchSearch && (estoque[p.id] || 0) > 0;
  });
  const grid = document.getElementById("productsGrid");
  if (filtered.length === 0) {
    grid.innerHTML = "<div style='grid-column:1/-1; text-align:center; padding:3rem;'>Nenhum embrião encontrado. 🧬</div>";
    return;
  }
  grid.innerHTML = filtered.map(p => `
    <div class="embryo-card" data-id="${p.id}">
      <div class="card-img">
        <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://placehold.co/400x300?text=Embrião'">
        <span class="card-badge">${p.sex}</span>
      </div>
      <div class="card-body">
        <div class="breed">${p.breed}</div>
        <div class="title">${p.name}</div>
        <div class="genetics">${p.genetics || ''}</div>
        <div class="price">R$ ${p.price.toLocaleString()}</div>
        <div class="installment">${p.installment || '12x sem juros'}</div>
        <div class="card-footer">
          <button class="btn-details" onclick="openProductModal(${p.id})">Ver detalhes</button>
          <button class="btn-wpp-card" onclick="redirectWhatsApp('Tenho interesse no ${p.name} - R$ ${p.price}')"><i class="fab fa-whatsapp"></i></button>
        </div>
      </div>
    </div>
  `).join('');
}

function loadBreedFilters() {
  const breeds = [...new Set(embryos.map(p => p.breed))];
  const container = document.getElementById('breedFilters');
  container.innerHTML = `<button class="filter-chip active" data-breed="all">Todos</button>` + breeds.map(b => `<button class="filter-chip" data-breed="${b}">${b}</button>`).join('');
  document.querySelectorAll('.filter-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProducts();
    });
  });
}

window.openProductModal = function (id) {
  const p = embryos.find(e => e.id === id);
  const estoqueAtual = estoque[p.id] || 0;
  const modal = document.getElementById('productModal');
  const modalBody = document.getElementById('modalBody');
  modalBody.innerHTML = `
    <div style="text-align: center;">
      <img src="${p.image}" alt="${p.name}" style="width: 100%; max-height: 200px; object-fit: cover; border-radius: 16px; margin-bottom: 1rem;">
      <span class="card-badge" style="position: static; display: inline-block; margin-bottom: 0.5rem;">${p.sex}</span>
      <h2 style="color: var(--primary); margin: 0.5rem 0;">${p.name}</h2>
      <p style="color: var(--text-muted);"><i class="fas fa-tag"></i> ${p.breed}</p>
      <p><strong>🧬 Genética:</strong> ${p.genetics}</p>
      <p><strong>💰 Preço:</strong> <span style="font-size: 1.8rem; color: var(--primary);">R$ ${p.price.toLocaleString()}</span></p>
      <p><strong>📦 Parcelamento:</strong> ${p.installment || '12x sem juros'}</p>
      <p><strong>📊 Estoque disponível:</strong> ${estoqueAtual} unidades</p>
      <hr style="margin: 1rem 0;">
      <button class="btn-primary" onclick="redirectWhatsApp('Tenho interesse no ${p.name} - R$ ${p.price}')" style="width: 100%; justify-content: center;">
        <i class="fab fa-whatsapp"></i> Comprar agora
      </button>
      <button class="btn-outline" onclick="closeModal()" style="width: 100%; margin-top: 0.5rem;">Fechar</button>
    </div>
  `;
  modal.style.display = 'flex';
};

window.closeModal = function () {
  document.getElementById('productModal').style.display = 'none';
};

document.getElementById('closeModalBtn')?.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
  const modal = document.getElementById('productModal');
  if (e.target === modal) closeModal();
});

window.redirectWhatsApp = function (message) {
  const numero = "5565981047790";
  window.open(`https://wa.me/${numero}?text=${encodeURIComponent(message + " - Vindo do site Embriões Elite")}`, "_blank");
};

const chatContainer = document.getElementById('chatContainer');
const chatWidget = document.getElementById('chatWidget');
const closeChat = document.getElementById('closeChat');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendChat');

function addMessage(text, sender) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${sender}`;
  msgDiv.innerText = text;
  chatMessages.appendChild(msgDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function simulateTypingAndReply(userMsg) {
  addMessage("🤔", "bot");
  setTimeout(() => {
    chatMessages.removeChild(chatMessages.lastChild);
    let reply = "";
    const lower = userMsg.toLowerCase();
    if (lower.includes("preço") || lower.includes("quanto custa") || lower.includes("preços")) {
      reply = "Nossos embriões variam de R$ 3.800 a R$ 5.100, dependendo da genética e da raça. Posso te enviar uma lista completa pelo WhatsApp, quer?";
    } else if (lower.includes("como comprar") || lower.includes("compra") || lower.includes("processo")) {
      reply = "A compra é simples: escolha o embrião, fale com nosso time via WhatsApp, realizamos o seu cadastro e entregamos em 5 dias úteis. Aceitamos boleto, pix ou cartão. Quer ajuda com algum lote específico?";
    } else if (lower.includes("catálogo") || lower.includes("todos")) {
      reply = "Você pode ver todos os nossos embriões diretamente na página de catálogo. Use os filtros por raça. Quer que eu te mostre os mais vendidos?";
    } else if (lower.includes("vendedor") || lower.includes("humano") || lower.includes("falar com alguém")) {
      reply = "Claro! Vou te conectar com um especialista agora mesmo. Por favor, clique no botão abaixo para iniciar a conversa no WhatsApp. 😊";
      addMessage(reply, "bot");
      setTimeout(() => {
        const wppBtnHtml = document.createElement("div");
        wppBtnHtml.className = "attendant-buttons";
        wppBtnHtml.innerHTML = `<button class="quick-btn" style="background:#25d366;color:white;" onclick="redirectWhatsApp('Olá, gostaria de falar com um vendedor sobre embriões')"><i class="fab fa-whatsapp"></i> Falar com vendedor agora</button>`;
        chatMessages.appendChild(wppBtnHtml);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }, 300);
      return;
    } else if (lower.includes("entrega") || lower.includes("frete")) {
      reply = "Entregamos para todo Brasil em tanques criogênicos. O frete é calculado por região, mas temos condições especiais para compras acima de 5 embriões.";
    } else {
      reply = "Ótima pergunta! Posso te ajudar melhor via WhatsApp, onde um especialista pode te dar todas as informações. Deseja que eu abra o WhatsApp agora? (responda 'sim' ou 'não')";
      if (lower.includes("sim")) {
        redirectWhatsApp("Quero informações sobre embriões");
        return;
      }
    }
    addMessage(reply, "bot");
    if (!lower.includes("vendedor")) {
      setTimeout(() => {
        addMessage("🌱 Se preferir, fale diretamente com um humano através do WhatsApp. É só clicar no botão 'Falar com vendedor' aqui no chat.", "bot");
      }, 1000);
    }
  }, 800);
}

function processUserMessage(msg) {
  addMessage(msg, "user");
  let leads = JSON.parse(localStorage.getItem('leads') || '[]');
  leads.push({ mensagem: msg, data: new Date().toISOString(), origem: 'chat' });
  localStorage.setItem('leads', JSON.stringify(leads));
  simulateTypingAndReply(msg);
}

sendBtn.addEventListener("click", () => {
  const msg = chatInput.value.trim();
  if (!msg) return;
  processUserMessage(msg);
  chatInput.value = "";
});
chatInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendBtn.click();
});
chatWidget.addEventListener("click", () => {
  chatContainer.style.display = "flex";
});
closeChat.addEventListener("click", () => {
  chatContainer.style.display = "none";
});
document.getElementById("heroChatBtn").addEventListener("click", () => {
  chatContainer.style.display = "flex";
});
document.getElementById("navWppBtn").addEventListener("click", (e) => {
  e.preventDefault();
  redirectWhatsApp("Olá, vim pelo site e quero ajuda com embriões.");
});

const quickDiv = document.getElementById('quickButtons');
quickDiv.innerHTML = `<button class="quick-btn" data-msg="Preços">💰 Preços</button>
                      <button class="quick-btn" data-msg="Como comprar?">📦 Comprar</button>
                      <button class="quick-btn" data-msg="Falar com vendedor">👤 Vendedor</button>
                      <button class="quick-btn" data-msg="Catálogo">📋 Catálogo</button>
                      <button class="quick-btn" data-msg="Entrega">🚚 Entrega</button>`;
document.querySelectorAll('.quick-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const text = btn.getAttribute('data-msg');
    if (text) processUserMessage(text);
  });
});

document.getElementById('searchInput').addEventListener('input', renderProducts);
loadBreedFilters();
renderProducts();

window.addEventListener('storage', (e) => {
  if (e.key === 'embryos') { embryos = JSON.parse(e.newValue); loadBreedFilters(); renderProducts(); }
  if (e.key === 'estoqueAtual') { estoque = JSON.parse(e.newValue); renderProducts(); }
});

const mobileBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.querySelector('.nav-links');
mobileBtn.addEventListener('click', () => {
  if (navLinks.style.display === 'flex') navLinks.style.display = 'none';
  else navLinks.style.display = 'flex';
});

const menuLinks = document.querySelectorAll('.nav-links a[href^="#"]');
menuLinks.forEach(link => {
  link.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      e.preventDefault();
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});