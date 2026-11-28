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
let unavailableIds = new Set();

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

  grid.innerHTML = filtered.map(item => {
    const missing = unavailableIds.has(item.id);
    return `
    <article class="menu-card ${missing ? 'is-unavailable' : ''}" aria-disabled="${missing}">
      ${missing ? '<span class="menu-badge-missing">Manquant</span>' : ''}
      <img src="${item.image || 'https://via.placeholder.com/300'}" alt="${item.name}" class="menu-img" />
      <div class="menu-card-body">
        <div class="menu-cat">${item.category || ''}</div>
        <h3>${item.name || 'Sans nom'}</h3>
        <div class="menu-card-bottom">
          <span class="menu-price">${fmt(item.price || 0)}</span>
          <button class="add-btn" ${missing ? 'disabled' : ''} onclick="addToCart('${item.id}')">+</button>
        </div>
      </div>
    </article>`;
  }).join('');
}

// --- 3. GESTION DU PANIER ---

// Ajouter un article au panier
window.addToCart = (id) => {
  const product = menuItems.find(item => item.id === id);
  if (!product) return;

  if (unavailableIds.has(id)) {
    showToast(`${product.name} est momentanément indisponible.`);
    return;
  }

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

// --- 4. ENREGISTREMENT DE LA COMMANDE ---
window.placeOrder = async (e) => {
  e.preventDefault();

  if (cart.length === 0) {
    alert("Votre panier est vide !");
    return;
  }

  const missingItems = cart.filter(i => unavailableIds.has(i.id));
  if (missingItems.length) {
    alert(`Ces produits ne sont plus disponibles : ${missingItems.map(i => i.name).join(', ')}. Retire-les de ton panier.`);
    return;
  }

  const clientName = $('clientName').value.trim();
  const clientPhone = $('clientPhone').value.trim();
  const orderBtn = $('orderBtn');
  const receiptFile = $('receiptFile')?.files?.[0];

  if (!clientName || !clientPhone) return;
  if (!/^[0-9]{10}$/.test(clientPhone)) {
    $('clientPhone').setCustomValidity('Saisis les 10 chiffres de ton numéro ivoirien, sans espaces.');
    $('clientPhone').reportValidity();
    return;
  }
  if (!receiptFile) {
    $('receiptUploadStatus').classList.add('is-error');
    $('receiptUploadStatus').textContent = 'Ajoute une capture de ton reçu avant de valider la commande.';
    $('receiptDropzone').focus();
    return;
  }
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(receiptFile.type)) {
    $('receiptUploadStatus').classList.add('is-error');
    $('receiptUploadStatus').textContent = 'Choisis une image PNG, JPG ou WebP.';
    return;
  }
  if (receiptFile.size > 8 * 1024 * 1024) {
    $('receiptUploadStatus').classList.add('is-error');
    $('receiptUploadStatus').textContent = 'L’image dépasse la limite de 8 Mo.';
    return;
  }

  // Lecture de la capture en mémoire avant toute création de commande
  let receiptBlob;
  try {
    receiptBlob = new Blob([await receiptFile.arrayBuffer()], { type: receiptFile.type });
  } catch (readError) {
    console.error('Lecture de la capture impossible :', readError);
    $('receiptUploadStatus').classList.add('is-error');
    $('receiptUploadStatus').textContent = 'Impossible de lire cette capture. Enregistre-la sur ton téléphone, puis choisis-la à nouveau.';
    return;
  }

  if (orderBtn) {
    orderBtn.disabled = true;
    orderBtn.textContent = 'ENVOI...';
  }

  let supabase;
  let createdOrder = null;
  let uploadedReceiptPath = null;
  let trackingCode = null;
  try {
    supabase = await window.getSmartJuiceSupabase();
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    let user = sessionData.session?.user;
    if (!user) {
      const { data, error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
      user = data.user;
    }
    if (!user) throw new Error('Impossible de créer une session client.');

    // Empêche de commander avec une session administrateur
    const { data: isAdmin } = await supabase.rpc('is_smartjuice_admin');
    if (isAdmin === true) {
      throw new Error('Tu es connecté en administrateur sur ce navigateur. Déconnecte-toi du panel ou utilise la navigation privée pour commander.');
    }

    if (!crypto.randomUUID) {
      throw new Error('Ton navigateur ne permet pas de sécuriser l’envoi du reçu. Essaie avec un navigateur récent.');
    }

    const trackingBytes = crypto.getRandomValues(new Uint8Array(6));
    trackingCode = `SJ-${Array.from(trackingBytes, byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    const { data: order, error: orderError } = await supabase.from('orders').insert({
      tracking_code: trackingCode,
      owner_uid: user.id,
      client_name: clientName,
      client_whatsapp: `225${clientPhone}`,
      items: cart.map(({ id, name, price, qty }) => ({ id, name, price, qty }))
    }).select('id').single();
    if (orderError) throw orderError;
    if (!order) throw new Error('Supabase n’a pas confirmé la création de la commande.');
    createdOrder = order;

    uploadedReceiptPath = `${user.id}/${order.id}/${crypto.randomUUID()}`;
    const { error: uploadError } = await supabase.storage
      .from('smartjuice-receipts')
      .upload(uploadedReceiptPath, receiptBlob, { contentType: receiptFile.type, upsert: false });
    if (uploadError) throw uploadError;

    const { data: savedOrder, error: saveError } = await supabase.from('orders')
      .update({ receipt_path: uploadedReceiptPath })
      .eq('id', order.id)
      .neq('status', 'completed')
      .select('id')
      .maybeSingle();
    if (saveError) throw saveError;
    if (!savedOrder) throw new Error('La capture n’a pas pu être associée à la commande.');

    window.location.href = `suivre.html?code=${trackingCode}`;
  } catch (error) {
    console.error('Erreur lors de l’enregistrement Supabase de la commande :', error);
    let message = error.message || 'Impossible d’envoyer ta commande. Vérifie ta connexion et réessaie.';
    if (/failed to fetch|networkerror|load failed/i.test(message)) {
      message = 'Connexion impossible avec le serveur. Vérifie ta connexion internet, désactive le bloqueur de publicités ou le VPN, et choisis une capture enregistrée sur ton téléphone, puis réessaie.';
    }
    if (createdOrder) {
      let receiptCleanupFailed = false;
      let rollbackFailed = false;
      try {
        if (uploadedReceiptPath) {
          const { error: cleanupError } = await supabase.storage
            .from('smartjuice-receipts')
            .remove([uploadedReceiptPath]);
          if (cleanupError) throw cleanupError;
        }
      } catch (cleanupError) {
        receiptCleanupFailed = true;
        console.error('Impossible de supprimer la capture non associée :', cleanupError);
      }
      try {
        const { data: deletedOrder, error: rollbackError } = await supabase.from('orders')
          .delete()
          .eq('id', createdOrder.id)
          .eq('status', 'new')
          .select('id')
          .maybeSingle();
        if (rollbackError) throw rollbackError;
        if (!deletedOrder) throw new Error('La commande a déjà été prise en charge.');
      } catch (cleanupError) {
        rollbackFailed = true;
        console.error('Impossible d’annuler la commande créée sans reçu :', cleanupError);
      }
      if (rollbackFailed) {
        message += ` La commande ${trackingCode} est peut-être déjà enregistrée. Contacte le restaurant si elle apparaît dans ton suivi.`;
      } else if (receiptCleanupFailed) {
        message += ' Un fichier temporaire n’a pas pu être supprimé.';
      }
    }
    alert(message);
    if (orderBtn) {
      orderBtn.disabled = false;
      orderBtn.textContent = 'COMMANDER →';
    }
  }
};

// --- 5. DISPONIBILITÉ DU MENU (produits « manquants ») ---
async function initAvailability() {
  try {
    const supabase = await window.getSmartJuiceSupabase();
    const refresh = async () => {
      const { data, error } = await supabase.from('menu_availability')
        .select('product_id')
        .eq('available', false);
      if (error) throw error;
      unavailableIds = new Set((data || []).map(r => r.product_id));
      const removed = cart.filter(i => unavailableIds.has(i.id));
      if (removed.length) {
        cart = cart.filter(i => !unavailableIds.has(i.id));
        updateCartUI();
        showToast(`${removed.map(i => i.name).join(', ')} retiré du panier (indisponible)`);
      }
      renderMenu();
    };
    await refresh();
    supabase.channel('smartjuice-menu-availability')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_availability' }, () => void refresh())
      .subscribe();
  } catch (error) {
    console.error('Impossible de charger la disponibilité du menu :', error);
  }
}

// --- 6. INITIALISATION DES ÉVÉNEMENTS ---
document.addEventListener('DOMContentLoaded', () => {
  renderMenu();
  initAvailability();
  $('clientPhone')?.addEventListener('input', (event) => event.target.setCustomValidity(''));
  const receiptFile = $('receiptFile');
  const receiptDropzone = $('receiptDropzone');
  if (receiptFile && receiptDropzone) {
    const showReceiptSelection = () => {
      const file = receiptFile.files?.[0];
      if (!file) return;
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        $('receiptUploadStatus').classList.add('is-error');
        $('receiptUploadStatus').textContent = 'Choisis une image PNG, JPG ou WebP.';
        receiptFile.value = '';
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        $('receiptUploadStatus').classList.add('is-error');
        $('receiptUploadStatus').textContent = 'L’image dépasse la limite de 8 Mo.';
        receiptFile.value = '';
        return;
      }
      $('receiptUploadStatus').classList.remove('is-error');
      $('receiptDropzoneText').textContent = file.name;
      $('receiptUploadStatus').textContent = 'Capture ajoutée. Tu peux valider la commande.';
    };

    receiptFile.addEventListener('change', showReceiptSelection);
    receiptDropzone.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        receiptFile.click();
      }
    });
    ['dragenter', 'dragover'].forEach((eventName) => {
      receiptDropzone.addEventListener(eventName, (event) => {
        event.preventDefault();
        receiptDropzone.classList.add('is-dragging');
      });
    });
    ['dragleave', 'drop'].forEach((eventName) => {
      receiptDropzone.addEventListener(eventName, (event) => {
        event.preventDefault();
        receiptDropzone.classList.remove('is-dragging');
      });
    });
    receiptDropzone.addEventListener('drop', (event) => {
      const file = event.dataTransfer?.files?.[0];
      if (!file) return;
      const transfer = new DataTransfer();
      transfer.items.add(file);
      receiptFile.files = transfer.files;
      receiptFile.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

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