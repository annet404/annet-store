// ============================================
// ANNET STORE - PUNTO DE VENTA
// ============================================
// AUTOR: Annet Store
// DESCRIPCIÓN: Sistema de punto de venta para tienda de mangas, peluches, ropa
// ============================================

// ============================================
// DATOS DE PRODUCTOS (15 productos para mostrar)
// ============================================
const productosData = [
    { id: 1, name: 'Naruto Volumen 1', category: 'Manga', price: 45000, stock: 25, author: 'Masashi Kishimoto' },
    { id: 2, name: 'One Piece Volumen 1', category: 'Manga', price: 48000, stock: 30, author: 'Eiichiro Oda' },
    { id: 3, name: 'Attack on Titan Vol 1', category: 'Manga', price: 52000, stock: 20, author: 'Hajime Isayama' },
    { id: 4, name: 'Demon Slayer Vol 1', category: 'Manga', price: 49000, stock: 35, author: 'Koyoharu Gotouge' },
    { id: 5, name: 'My Hero Academia Vol 1', category: 'Manga', price: 51000, stock: 28, author: 'Kohei Horikoshi' },
    { id: 6, name: 'Solo Leveling Vol 1', category: 'Manhua', price: 62000, stock: 22, author: 'Chugong' },
    { id: 7, name: 'El Principito', category: 'Novela', price: 89000, stock: 12, author: 'Antoine de Saint-Exupéry' },
    { id: 8, name: 'Cien Años de Soledad', category: 'Novela', price: 120000, stock: 8, author: 'Gabriel García Márquez' },
    { id: 9, name: 'Peluche Naruto', category: 'Peluche', price: 250000, stock: 15, author: null },
    { id: 10, name: 'Peluche Pikachu', category: 'Peluche', price: 280000, stock: 20, author: null },
    { id: 11, name: 'Camiseta Naruto', category: 'Ropa', price: 180000, stock: 25, author: null },
    { id: 12, name: 'Hoodie One Piece', category: 'Ropa', price: 450000, stock: 18, author: null },
    { id: 13, name: 'Zapatillas Anime', category: 'Zapatos', price: 650000, stock: 10, author: null },
    { id: 14, name: 'Gorro Pikachu', category: 'Gorro', price: 85000, stock: 20, author: null },
    { id: 15, name: 'Tokyo Revengers Vol 1', category: 'Manga', price: 49000, stock: 18, author: 'Ken Wakui' }
];

// ============================================
// VARIABLES GLOBALES
// ============================================
let cart = [];              // Array para almacenar productos del carrito
let products = [];         // Array para almacenar productos (copia de productosData)
let clients = [];          // Array para almacenar clientes
let selectedPayment = '';  // Método de pago seleccionado
let currentClientId = 1;   // ID del cliente actual (1 = Cliente General)
let currentSale = null;    // Datos de la venta actual para factura

// ============================================
// INICIALIZAR PRODUCTOS
// ============================================
function initProducts() {
    products = [...productosData];  // Copiar productosData a products
    renderProducts();               // Mostrar productos en pantalla
    console.log(' Productos cargados:', products.length);
}

// ============================================
// INICIALIZAR CLIENTES
// ============================================
function initClients() {
    // Clientes de ejemplo (simulando base de datos)
    clients = [
        { id: 1, name: 'Cliente General', ruc: '0', email: null, phone: null, city: 'Asunción', country: 'Paraguay', points: 0 },
        { id: 2, name: 'Ana García', ruc: '1234567-8', email: 'ana@email.com', phone: '0981123456', city: 'Asunción', country: 'Paraguay', points: 150 },
        { id: 3, name: 'Carlos López', ruc: '8765432-1', email: 'carlos@email.com', phone: '0981765432', city: 'Ciudad del Este', country: 'Paraguay', points: 75 }
    ];
    renderClientSelect();
    console.log('✅ Clientes cargados:', clients.length);
}

// ============================================
// MOSTRAR CLIENTES EN EL SELECTOR
// ============================================
function renderClientSelect() {
    const select = document.getElementById('clientSelect');
    if (!select) return;
    
    select.innerHTML = clients.map(c => 
        `<option value="${c.id}">${c.name} ${c.ruc !== '0' ? `(${c.ruc})` : ''}</option>`
    ).join('');
    
    if (clients.length > 0) {
        currentClientId = clients[0].id;
        updateClientPoints();
    }
}

// ============================================
// ACTUALIZAR PUNTOS DEL CLIENTE
// ============================================
function updateClientPoints() {
    const client = clients.find(c => c.id == currentClientId);
    if (client) {
        const pointsElement = document.getElementById('clientPoints');
        if (pointsElement) {
            pointsElement.innerHTML = `⭐ Puntos acumulados: ${client.points || 0}`;
        }
    }
}

// ============================================
// RENDERIZAR PRODUCTOS EN PANTALLA
// ============================================
function renderProducts() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    
    // Filtrar productos por nombre o categoría
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) || 
        p.category.toLowerCase().includes(searchTerm)
    );
    
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    if (filtered.length === 0) {
        grid.innerHTML = '<div class="empty-cart" style="text-align:center; padding:40px;">🔍 No se encontraron productos</div>';
        return;
    }
    
    // Generar HTML para cada producto
    grid.innerHTML = filtered.map(p => `
        <div class="product-card" onclick="addToCart(${p.id}, '${p.name.replace(/'/g, "\\'")}', ${p.price}, ${p.stock})">
            <div class="product-name">${p.name}</div>
            <div class="product-price">₲ ${p.price.toLocaleString()}</div>
            <div class="product-stock ${p.stock < 5 ? 'low' : ''}">📦 Stock: ${p.stock}</div>
            <div class="product-category">${p.category}</div>
        </div>
    `).join('');
}

// ============================================
// AGREGAR PRODUCTO AL CARRITO
// ============================================
function addToCart(id, name, price, stock) {
    // Buscar si el producto ya está en el carrito
    const existingItem = cart.find(item => item.id === id);
    
    // Buscar el producto original para verificar stock
    const product = products.find(p => p.id === id);
    
    if (existingItem) {
        // Si ya existe, aumentar cantidad si hay stock
        if (existingItem.quantity < stock) {
            existingItem.quantity++;
        } else {
            alert(`⚠️ No hay suficiente stock de ${name}. Stock disponible: ${stock}`);
            return;
        }
    } else {
        // Si no existe, agregar nuevo item
        if (stock > 0) {
            cart.push({
                id: id,
                name: name,
                price: price,
                quantity: 1
            });
        } else {
            alert(`⚠️ ${name} está agotado. No se puede agregar.`);
            return;
        }
    }
    
    // Actualizar la interfaz del carrito
    renderCart();
}

// ============================================
// RENDERIZAR CARRITO DE COMPRAS
// ============================================
function renderCart() {
    const container = document.getElementById('cartItems');
    if (!container) return;
    
    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart">🛍️ No hay productos en el carrito</div>';
    } else {
        container.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">₲ ${item.price.toLocaleString()} c/u</div>
                </div>
                <div class="cart-item-controls">
                    <button onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span class="cart-item-qty">${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)">+</button>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">✖</button>
                </div>
                <div class="cart-item-total">₲ ${(item.price * item.quantity).toLocaleString()}</div>
            </div>
        `).join('');
    }
    
    updateTotals();
}

// ============================================
// ACTUALIZAR CANTIDAD DE PRODUCTO
// ============================================
function updateQuantity(id, delta) {
    const itemIndex = cart.findIndex(i => i.id === id);
    if (itemIndex === -1) return;
    
    const item = cart[itemIndex];
    const product = products.find(p => p.id === id);
    const newQuantity = item.quantity + delta;
    
    if (newQuantity <= 0) {
        // Eliminar si la cantidad es 0
        cart.splice(itemIndex, 1);
    } else if (product && newQuantity <= product.stock) {
        // Actualizar cantidad
        item.quantity = newQuantity;
    } else {
        alert(`⚠️ Stock máximo disponible: ${product?.stock || 0}`);
        return;
    }
    
    renderCart();
}

// ============================================
// ELIMINAR PRODUCTO DEL CARRITO
// ============================================
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    renderCart();
}

// ============================================
// ACTUALIZAR TOTALES (subtotal, descuento, total)
// ============================================
function updateTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discount = parseFloat(document.getElementById('discountInput')?.value) || 0;
    const total = Math.max(0, subtotal - discount);
    
    const subtotalElement = document.getElementById('subtotal');
    const totalElement = document.getElementById('total');
    
    if (subtotalElement) subtotalElement.innerText = `₲ ${subtotal.toLocaleString()}`;
    if (totalElement) totalElement.innerText = `₲ ${total.toLocaleString()}`;
}

// ============================================
// SELECCIONAR MÉTODO DE PAGO
// ============================================
function selectPayment(method) {
    selectedPayment = method;
    
    // Actualizar estilo visual de los botones
    document.querySelectorAll('.payment-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    event.target.classList.add('selected');
}

// ============================================
// COMPLETAR VENTA
// ============================================
function completeSale() {
    // Validaciones
    if (cart.length === 0) {
        alert('❌ El carrito está vacío. Agrega productos para continuar.');
        return;
    }
    
    if (!selectedPayment) {
        alert('❌ Selecciona un método de pago (Efectivo, Tarjeta o Transferencia)');
        return;
    }
    
    const discount = parseFloat(document.getElementById('discountInput')?.value) || 0;
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = Math.max(0, subtotal - discount);
    const pointsEarned = Math.floor(total / 100000);  // 1 punto por cada 100,000 GS
    
    // Actualizar stock de productos (descontar)
    for (const item of cart) {
        const product = products.find(p => p.id === item.id);
        if (product) {
            product.stock -= item.quantity;
        }
    }
    
    // Guardar datos de la venta para la factura
    currentSale = {
        invoiceNumber: 'FAC-' + Date.now(),
        date: new Date().toLocaleString(),
        items: [...cart],
        subtotal: subtotal,
        discount: discount,
        total: total,
        paymentMethod: selectedPayment,
        pointsEarned: pointsEarned,
        clientName: clients.find(c => c.id == currentClientId)?.name || 'Cliente General'
    };
    
    // Actualizar puntos del cliente
    const client = clients.find(c => c.id == currentClientId);
    if (client && pointsEarned > 0) {
        client.points = (client.points || 0) + pointsEarned;
        updateClientPoints();
    }
    
    // Mostrar factura
    showInvoice();
    
    // Mostrar alerta de éxito
    alert(` ¡Venta completada con éxito!\n\n Total: ₲ ${total.toLocaleString()}\n⭐ Puntos ganados: ${pointsEarned}\n🧾 Factura: ${currentSale.invoiceNumber}`);
    
    // Limpiar carrito
    cart = [];
    renderCart();
    
    // Resetear formulario
    const discountInput = document.getElementById('discountInput');
    if (discountInput) discountInput.value = 0;
    
    selectedPayment = '';
    document.querySelectorAll('.payment-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    // Actualizar productos (para reflejar stock)
    renderProducts();
}

// ============================================
// MOSTRAR FACTURA EN MODAL
// ============================================
function showInvoice() {
    if (!currentSale) return;
    
    const invoiceHtml = `
        <div class="invoice-header">
            <h2> Annet Store</h2>
            <p>Mangas | Manhuas | Novelas | Peluches | Ropa</p>
            <p><strong>Factura N°:</strong> ${currentSale.invoiceNumber}</p>
            <p><strong>Fecha:</strong> ${currentSale.date}</p>
            <p><strong>Cliente:</strong> ${currentSale.clientName}</p>
        </div>
        
        <table class="invoice-table">
            <thead>
                <tr>
                    <th>Producto</th>
                    <th>Cant.</th>
                    <th>Precio</th>
                    <th>Subtotal</th>
                </tr>
            </thead>
            <tbody>
                ${currentSale.items.map(item => `
                    <tr>
                        <td>${item.name}</td>
                        <td style="text-align: center">${item.quantity}</td>
                        <td style="text-align: right">₲ ${item.price.toLocaleString()}</td>
                        <td style="text-align: right">₲ ${(item.price * item.quantity).toLocaleString()}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        
        <div class="invoice-total">
            <p><strong>Subtotal:</strong> ₲ ${currentSale.subtotal.toLocaleString()}</p>
            <p><strong>Descuento:</strong> ₲ ${currentSale.discount.toLocaleString()}</p>
            <p class="grand-total"><strong>TOTAL:</strong> ₲ ${currentSale.total.toLocaleString()}</p>
            <p><strong>Método de pago:</strong> ${currentSale.paymentMethod}</p>
            <p><strong>Puntos ganados:</strong> ${currentSale.pointsEarned} ⭐</p>
        </div>
        
        <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #999;">
            ¡Gracias por tu compra!
        </div>
    `;
    
    const invoiceContent = document.getElementById('invoiceContent');
    if (invoiceContent) {
        invoiceContent.innerHTML = invoiceHtml;
    }
    
    const invoiceModal = document.getElementById('invoiceModal');
    if (invoiceModal) {
        invoiceModal.style.display = 'flex';
    }
}

// ============================================
// CERRAR MODAL DE FACTURA
// ============================================
function closeInvoiceModal() {
    const invoiceModal = document.getElementById('invoiceModal');
    if (invoiceModal) {
        invoiceModal.style.display = 'none';
    }
}

// ============================================
// IMPRIMIR FACTURA
// ============================================
function printInvoice() {
    const invoiceContent = document.getElementById('invoiceContent');
    if (!invoiceContent) return;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>Factura Annet Store</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                .invoice-header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #667eea; }
                .invoice-header h2 { color: #667eea; }
                table { width: 100%; border-collapse: collapse; margin: 15px 0; }
                th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
                th { background: #f5f5f5; }
                .invoice-total { text-align: right; margin-top: 15px; padding-top: 15px; border-top: 2px solid #ddd; }
                .grand-total { font-size: 18px; font-weight: bold; color: #667eea; }
                @media print {
                    button { display: none; }
                }
            </style>
        </head>
        <body>${invoiceContent.innerHTML}</body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// ============================================
// MODAL: ABRIR FORMULARIO DE CLIENTE
// ============================================
function openClientModal() {
    const modal = document.getElementById('clientModal');
    if (modal) {
        modal.style.display = 'flex';
        // Resetear formulario
        const form = document.getElementById('clientForm');
        if (form) form.reset();
        const clientId = document.getElementById('clientId');
        if (clientId) clientId.value = '';
    }
}

// ============================================
// MODAL: CERRAR FORMULARIO DE CLIENTE
// ============================================
function closeClientModal() {
    const modal = document.getElementById('clientModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// ============================================
// GUARDAR CLIENTE
// ============================================
function saveClient(event) {
    event.preventDefault();
    
    const clientData = {
        id: Date.now(),  // ID temporal
        name: document.getElementById('clientName')?.value || '',
        ruc: document.getElementById('clientRuc')?.value || '0',
        email: document.getElementById('clientEmail')?.value || null,
        phone: document.getElementById('clientPhone')?.value || null,
        city: document.getElementById('clientCity')?.value || 'Asunción',
        country: document.getElementById('clientCountry')?.value || 'Paraguay',
        points: 0
    };
    
    if (!clientData.name) {
        alert('❌ El nombre es requerido');
        return;
    }
    
    // Agregar cliente a la lista
    clients.push(clientData);
    
    // Actualizar selector de clientes
    renderClientSelect();
    
    // Cerrar modal
    closeClientModal();
    
    alert(` Cliente "${clientData.name}" guardado exitosamente`);
}

// ============================================
// EVENT LISTENERS
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar datos
    initProducts();
    initClients();
    
    // Configurar event listeners
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', renderProducts);
    }
    
    const discountInput = document.getElementById('discountInput');
    if (discountInput) {
        discountInput.addEventListener('input', updateTotals);
    }
    
    const clientSelect = document.getElementById('clientSelect');
    if (clientSelect) {
        clientSelect.addEventListener('change', (e) => {
            currentClientId = parseInt(e.target.value);
            updateClientPoints();
        });
    }
    
    const clientForm = document.getElementById('clientForm');
    if (clientForm) {
        clientForm.addEventListener('submit', saveClient);
    }
    
    // Cerrar modal al hacer clic fuera
    window.onclick = (event) => {
        const clientModal = document.getElementById('clientModal');
        const invoiceModal = document.getElementById('invoiceModal');
        
        if (event.target === clientModal) {
            closeClientModal();
        }
        if (event.target === invoiceModal) {
            closeInvoiceModal();
        }
    };
    
    console.log(' Annet Store POS - Aplicación lista');
});
