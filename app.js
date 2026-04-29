let products = [];
let cart = [];
let bgImages = [];
let siteInfo = {};
let currentBgIndex = 0;
let bgInterval = null;

const notification = document.getElementById('notification');

function showNotification(msg, type = 'info', duration = 3000) {
    notification.textContent = msg;
    notification.classList.remove('hidden');
    const colors = { success: '#2d6a4f', error: '#c25b4a', info: '#c4a06a' };
    notification.style.borderLeftColor = colors[type];
    clearTimeout(window.notifyTimeout);
    window.notifyTimeout = setTimeout(() => notification.classList.add('hidden'), duration);
}

function saveCart() {
    localStorage.setItem('mirbleska_cart', JSON.stringify(cart));
}

function loadCart() {
    const savedCart = localStorage.getItem('mirbleska_cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
    updateCart();
}

async function apiCall(url, options = {}) {
    try {
        const response = await fetch(url, {
            headers: { 'Content-Type': 'application/json', ...options.headers },
            ...options
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        showNotification('Ошибка соединения с сервером', 'error');
        throw error;
    }
}

async function loadProducts() {
    try {
        const data = await apiCall('/api/products');
        products = data;
        renderProducts();
    } catch (error) {
        console.error('Failed to load products:', error);
    }
}

async function loadBackgrounds() {
    try {
        const data = await apiCall('/api/backgrounds');
        bgImages = data;
        renderBackgrounds();
        startBgRotation();
    } catch (error) {
        console.error('Failed to load backgrounds:', error);
    }
}

async function loadSiteInfo() {
    try {
        const data = await apiCall('/api/info');
        siteInfo = data;
        updateSiteInfo();
    } catch (error) {
        console.error('Failed to load site info:', error);
    }
}

async function createOrder(orderData) {
    try {
        const data = await apiCall('/api/orders', {
            method: 'POST',
            body: JSON.stringify(orderData)
        });
        return data;
    } catch (error) {
        return null;
    }
}

function renderProducts() {
    const grid = document.getElementById('productGrid');
    if (!products || products.length === 0) {
        grid.innerHTML = '<p>Товары загружаются...</p>';
        return;
    }
    
    let html = '';
    products.forEach(product => {
        let labelHtml = '';
        if (product.label === 'hit') labelHtml = '<div style="position:absolute;top:16px;left:16px;padding:6px 16px;background:var(--secondary);color:white;border-radius:20px;">Хит</div>';
        else if (product.label === 'new') labelHtml = '<div style="position:absolute;top:16px;left:16px;padding:6px 16px;background:var(--primary);color:white;border-radius:20px;">Новинка</div>';
        
        const stockBadge = !product.inStock ? '<div style="position:absolute;top:16px;right:16px;padding:6px 16px;background:var(--danger);color:white;border-radius:20px;">Нет в наличии</div>' : '';
        
        html += `
            <div class="product-card">
                <div class="product-media" style="background: url(${product.image}) center/cover;">
                    ${labelHtml}${stockBadge}
                </div>
                <div class="product-details">
                    <h3>${product.title}</h3>
                    <p style="color:var(--gray);margin:8px 0;">${product.description || ''}</p>
                    <div class="product-footer">
                        <span class="product-price">${(product.price || 0).toLocaleString()} ₽</span>
                        <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}" ${!product.inStock ? 'disabled' : ''}>
                            ${product.inStock ? 'В корзину' : 'Нет в наличии'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    grid.innerHTML = html;
    
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            addToCart(id);
        });
    });
}

function renderBackgrounds() {
    const bgContainer = document.getElementById('backgroundContainer');
    bgContainer.innerHTML = '';
    if (!bgImages || bgImages.length === 0) return;
    
    bgImages.forEach((bg, index) => {
        const div = document.createElement('div');
        div.className = 'bg-slide' + (index === currentBgIndex ? ' active' : '');
        div.style.backgroundImage = `url('${bg.url}')`;
        bgContainer.appendChild(div);
    });
}

function startBgRotation() {
    if (bgInterval) clearInterval(bgInterval);
    if (!bgImages || bgImages.length <= 1) return;
    
    bgInterval = setInterval(() => {
        currentBgIndex = (currentBgIndex + 1) % bgImages.length;
        const slides = document.querySelectorAll('.bg-slide');
        slides.forEach((slide, index) => {
            slide.classList.toggle('active', index === currentBgIndex);
        });
    }, 6000);
}

function updateSiteInfo() {
    document.getElementById('displayAddress').textContent = `📍 ${siteInfo.address || ''}`;
    document.getElementById('displayContacts').textContent = `📞 ${siteInfo.phone || ''}`;
    document.getElementById('heroSubtitle').textContent = siteInfo.heroSubtitle || '';
    document.getElementById('heroTitle').innerHTML = siteInfo.heroTitle || '';
    document.getElementById('heroDescription').textContent = siteInfo.heroDescription || '';
    document.getElementById('footerCopyright').textContent = siteInfo.footerCopyright || '';
    document.getElementById('footerLocation').textContent = siteInfo.footerLocation || '';
}

function updateCart() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align:center;padding:40px;">✨ Корзина пуста</p>';
    } else {
        let html = '';
        cart.forEach(item => {
            html += `
                <div class="cart-item">
                    <div class="cart-item-image" style="background-image: url(${item.image})"></div>
                    <div class="cart-item-details">
                        <h4>${item.title}</h4>
                        <p>${item.price.toLocaleString()} ₽</p>
                        <div class="cart-item-controls">
                            <button class="cart-qty-btn" data-id="${item.id}" data-delta="-1">-</button>
                            <span>${item.quantity}</span>
                            <button class="cart-qty-btn" data-id="${item.id}" data-delta="1">+</button>
                            <button class="cart-remove-btn" data-id="${item.id}">🗑️</button>
                        </div>
                    </div>
                </div>
            `;
        });
        cartItems.innerHTML = html;
        
        document.querySelectorAll('.cart-qty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const delta = parseInt(btn.dataset.delta);
                updateQuantity(id, delta);
            });
        });
        
        document.querySelectorAll('.cart-remove-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                removeFromCart(id);
            });
        });
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toLocaleString() + ' ₽';
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product || !product.inStock) {
        showNotification('❌ Товар не доступен', 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    updateCart();
    saveCart();
    showNotification(`✅ ${product.title} добавлен в корзину`, 'success');
}

function updateQuantity(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        updateCart();
        saveCart();
    }
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    updateCart();
    saveCart();
    showNotification('🗑️ Товар удалён', 'info');
}

function closeCart() {
    document.getElementById('cartSidebar').classList.add('hidden');
    document.getElementById('cartOverlay').classList.add('hidden');
}

function closeContactModal() {
    document.getElementById('contactModal').classList.add('hidden');
}

async function init() {
    await Promise.all([loadProducts(), loadBackgrounds(), loadSiteInfo()]);
    loadCart();
    
    document.getElementById('cartBtn').addEventListener('click', () => {
        document.getElementById('cartSidebar').classList.remove('hidden');
        document.getElementById('cartOverlay').classList.remove('hidden');
    });
    
    document.getElementById('closeCartBtn').addEventListener('click', closeCart);
    document.getElementById('cartOverlay').addEventListener('click', closeCart);
    
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('🛒 Корзина пуста', 'error');
            return;
        }
        document.getElementById('contactModal').classList.remove('hidden');
    });
    
    document.getElementById('closeContactModalBtn').addEventListener('click', closeContactModal);
    document.getElementById('cancelContactBtn').addEventListener('click', closeContactModal);
    
    document.getElementById('contactForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('customerName').value.trim();
        const phone = document.getElementById('customerPhone').value.trim();
        const email = document.getElementById('customerEmail').value.trim();
        const comment = document.getElementById('orderComment').value.trim();
        const agreeTerms = document.getElementById('agreeTerms').checked;
        
        if (!name || !phone) {
            showNotification('❌ Укажите имя и телефон', 'error');
            return;
        }
        
        if (!agreeTerms) {
            showNotification('❌ Подтвердите согласие на обработку данных', 'error');
            return;
        }
        
        const orderData = {
            customerName: name,
            customerPhone: phone,
            customerEmail: email || null,
            comment: comment || null,
            items: cart.map(item => ({
                id: item.id,
                title: item.title,
                price: item.price,
                quantity: item.quantity
            })),
            total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
        };
        
        const result = await createOrder(orderData);
        if (result && result.success) {
            cart = [];
            updateCart();
            saveCart();
            closeContactModal();
            closeCart();
            document.getElementById('contactForm').reset();
            showNotification(`🎉 Заказ #${result.orderNumber} оформлен!`, 'success', 5000);
        } else {
            showNotification('❌ Ошибка оформления заказа', 'error');
        }
    });
    
    document.getElementById('catalogBtn').addEventListener('click', () => {
        document.querySelector('.catalog').scrollIntoView({ behavior: 'smooth' });
    });
    
    document.getElementById('customerPhone').addEventListener('input', function(e) {
        let value = this.value.replace(/\D/g, '');
        if (value.length === 0) {
            this.value = '';
            return;
        }
        let formatted = '+7';
        if (value.length > 1) formatted += ' (' + value.substring(1, 4);
        if (value.length >= 4) formatted += ') ' + value.substring(4, 7);
        if (value.length >= 7) formatted += '-' + value.substring(7, 9);
        if (value.length >= 9) formatted += '-' + value.substring(9, 11);
        this.value = formatted;
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeCart();
            closeContactModal();
        }
    });
    
    document.getElementById('contactModal').addEventListener('click', (e) => {
        if (e.target === document.getElementById('contactModal')) closeContactModal();
    });
}

init();