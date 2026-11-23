const menuItems = [
  { id: 'sj-tacos-poulet', name: 'Tacos poulet', price: 2500, category: 'tacos', image: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-tacos-viande', name: 'Tacos viande', price: 3000, category: 'tacos', image: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-tacos-mixte', name: 'Tacos mixte', price: 3500, category: 'tacos', image: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-tacos-maxi', name: 'Tacos maxi', price: 4500, category: 'tacos', image: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-burger-classique', name: 'Burger classique', price: 2000, category: 'burger', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-cheeseburger', name: 'Cheeseburger', price: 2500, category: 'burger', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-burger-poulet-croustillant', name: 'Burger poulet croustillant', price: 3000, category: 'burger', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-double-burger', name: 'Double burger', price: 4000, category: 'burger', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-chawarma-poulet', name: 'Chawarma poulet', price: 2000, category: 'chawarma', image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-chawarma-viande', name: 'Chawarma viande', price: 2500, category: 'chawarma', image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-chawarma-mixte', name: 'Chawarma mixte', price: 3000, category: 'chawarma', image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-chawarma-maxi', name: 'Chawarma maxi', price: 3500, category: 'chawarma', image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-pates-bolognaise', name: 'Pâtes bolognaise', price: 3000, category: 'pates', image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-pates-carbonara', name: 'Pâtes carbonara', price: 3500, category: 'pates', image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-pates-poulet-creme', name: 'Pâtes poulet à la crème', price: 3500, category: 'pates', image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-frites', name: 'Portion de frites', price: 1000, category: 'supplements', image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-supplement-fromage', name: 'Supplément fromage', price: 500, category: 'supplements', image: 'https://images.unsplash.com/photo-1485963631004-f2f00b1d6606?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-menu-tacos', name: 'Menu tacos poulet + boisson', price: 4000, category: 'speciaux', image: 'https://images.unsplash.com/photo-1552332386-f8dd00dc2f85?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-menu-burger', name: 'Menu cheeseburger + frites', price: 3500, category: 'speciaux', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85' },
  { id: 'sj-menu-duo', name: 'Menu duo chawarma', price: 7000, category: 'speciaux', image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=900&q=85' }
];
let cart = [];
let currentCategory = 'all';

const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('fr-FR') + ' F';

// --- 1. AFFICHAGE DU MENU ---
function renderMenu() {
  const grid = $('menuGrid');
  if (!grid) return;

  const filtered = currentCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category === currentCategory);

  if (filtered.length === 0) {
    grid.innerHTML = '<div class="loading">Aucun produit disponible dans cette catégorie.</div>';
    return;
  }

  grid.innerHTML = filtered.map(item => `
    <article class="menu-card">
      <img src="${item.image || 'https://via.placeholder.com/300'}" alt="${item.name}" class="menu-img" />
      <div class="menu-card-body">
        <div class="menu-cat">${item.category || ''}</div>
        <h3>${item.name || 'Sans nom'}</h3>
        <div class="menu-card-bottom">
          <span class="menu-price">${fmt(item.price || 0)}</span>
          <button class="add-btn" onclick="addToCart('${item.id}')">+</button>
        </div>
      </div>
    </article>
  `).join('');
}

// --- 3. GESTION DU PANIER ---

// Ajouter un article au panier
window.addToCart = (id) => {
  const product = menuItems.find(item => item.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      qty: 1
    });
  }

  updateCartUI();
  showToast(`${product.name} ajouté au panier !`);
};

// Modifier la quantité (+1 / -1)
window.updateQty = (id, delta) => {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== id);
  }

  updateCartUI();
};

// Mettre à jour l'affichage du panier (Compteur, Liste, Total)
function updateCartUI() {
  const totalCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);

  if ($('cartCount')) $('cartCount').textContent = totalCount;
  if ($('cartTotal')) $('cartTotal').textContent = fmt(totalPrice);
  if ($('checkoutTotal')) $('checkoutTotal').textContent = fmt(totalPrice);

  const cartItemsContainer = $('cartItems');
  if (cartItemsContainer) {
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="cart-empty">Votre panier est vide.</p>';
    } else {
      cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <span>${fmt(item.price)} x ${item.qty} = ${fmt(item.price * item.qty)}</span>
          </div>
          <div class="cart-qty">
            <button class="qty-btn" onclick="updateQty('${item.id}', -1)">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
          </div>
        </div>
      `).join('');
    }
  }
}

// Ouvrir / Fermer le tiroir du panier
window.toggleCart = () => {
  const panel = $('cartPanel');
  const chevron = $('cartChevron');
  if (panel) panel.classList.toggle('open');
  if (chevron) chevron.classList.toggle('open');
  document.body.classList.toggle('cart-open', panel?.classList.contains('open') || false);
};

// Notification Toast rapide
function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// --- 4. ENREGISTREMENT LOCAL DE LA COMMANDE ---
window.placeOrder = (e) => {
  e.preventDefault();

  if (cart.length === 0) {
    alert("Votre panier est vide !");
    return;
  }

  const clientName = $('clientName').value.trim();
  const clientPhone = $('clientPhone').value.trim();
  const orderBtn = $('orderBtn');

  if (!clientName || !clientPhone) return;

  try {
    const storedOrders = JSON.parse(localStorage.getItem('smartjuice_orders') || '[]');
    if (!Array.isArray(storedOrders)) throw new Error('Les commandes enregistrées sont invalides.');
    let trackingCode;
    do {
      trackingCode = 'SJ-' + (Date.now().toString().slice(-3) + Math.floor(Math.random() * 10));
    } while (storedOrders.some(order => order.tracking_code === trackingCode));

    const totalPrice = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const newOrder = {
      id: trackingCode,
      tracking_code: trackingCode,
      client_name: clientName,
      client_whatsapp: clientPhone,
      items: cart.map(item => ({ ...item })),
      total: totalPrice,
      status: 'new',
      created_at: new Date().toISOString()
    };

    storedOrders.unshift(newOrder);
    localStorage.setItem('smartjuice_orders', JSON.stringify(storedOrders));
    sessionStorage.setItem('last_order_code', trackingCode);
    window.location.href = `suivre.html?code=${trackingCode}`;
  } catch (error) {
    console.error('Erreur lors de l’enregistrement local de la commande :', error);
    alert('Impossible d’enregistrer la commande dans ce navigateur. Vérifie que le stockage local est activé.');
    if (orderBtn) {
      orderBtn.disabled = false;
      orderBtn.textContent = 'COMMANDER →';
    }
  }
};

// --- 5. INITIALISATION DES ÉVÉNEMENTS ---
document.addEventListener('DOMContentLoaded', () => {
  renderMenu();

  // Gestion des filtres par catégorie
  const catTabs = $('catTabs');
  if (catTabs) {
    catTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.cat-tab');
      if (!btn) return;

      document.querySelectorAll('.cat-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      currentCategory = btn.dataset.cat;
      renderMenu();
    });
  }
});