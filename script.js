const API_URL = 'https://ecommerce.routemisr.com/api/v1/products';
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
const PerPage = 6;
async function getProducts() {
    const response = await fetch(API_URL);
    const data = await response.json();
    return data.data;
}
function displayProducts(products) {
    const productsContainer = document.getElementById('products');
    productsContainer.innerHTML = '';
 
    if (products.length === 0) {
        productsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-box-open"></i>
                <p>No products found</p>
            </div>
        `;
        return;
    }
 
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.classList.add('card');
        productCard.innerHTML = `
            <img src="${product.imageCover}" alt="${product.title}" loading="lazy">
            <h3>${product.title}</h3>
            <p>${product.price} EGP</p>
            <div class="card-buttons">
                <button class="add-to-cart-btn"><i class="fa-solid fa-cart-plus"></i> Add</button>
                <button class="view-details-btn"><i class="fa-solid fa-eye"></i> Details</button>
            </div>
        `;
        productCard.querySelector('.add-to-cart-btn').addEventListener('click', () => {
            addToCart(product);
            showToast(`"${product.title.slice(0, 30)}..." added to cart!`);
        });
        productCard.querySelector('.view-details-btn').addEventListener('click', () => {
            viewProductDetails(product);
        });
        productsContainer.appendChild(productCard);
    });
}
async function init() {
    // Show loading
    document.getElementById('products').innerHTML = `
        <div class="loading">
            <i class="fa-solid fa-spinner"></i>
            Loading products...
        </div>
    `;
 
    allProducts = await getProducts();
    filteredProducts = allProducts;
 
    // Setup price range sliders
    const prices = allProducts.map(p => p.price);
    const minP = Math.floor(Math.min(...prices));
    const maxP = Math.ceil(Math.max(...prices));
 
    const minSlider = document.getElementById('minPrice');
    const maxSlider = document.getElementById('maxPrice');
 
    minSlider.min = minP; minSlider.max = maxP; minSlider.value = minP;
    maxSlider.min = minP; maxSlider.max = maxP; maxSlider.value = maxP;
 
    document.getElementById('minPriceDisplay').textContent = `${minP} EGP`;
    document.getElementById('maxPriceDisplay').textContent = `${maxP} EGP`;
 
    minSlider.addEventListener('input', () => {
        if (+minSlider.value > +maxSlider.value) minSlider.value = maxSlider.value;
        document.getElementById('minPriceDisplay').textContent = `${minSlider.value} EGP`;
        applyFilters();
    });
    maxSlider.addEventListener('input', () => {
        if (+maxSlider.value < +minSlider.value) maxSlider.value = minSlider.value;
        document.getElementById('maxPriceDisplay').textContent = `${maxSlider.value} EGP`;
        applyFilters();
    });
    loadCategories();
    document.getElementById('search').addEventListener('input', applyFilters);
    document.getElementById('category').addEventListener('change', applyFilters);
 
    update();
}
init();
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}
function viewProductDetails(product) {
    const modal = document.getElementById('productModal');
    const modalBody = document.getElementById('modalBody');
 
    const totalStars = 5;
    const filledStars = Math.round(product.ratingsAverage);
    let starsHTML = '';
    for (let i = 1; i <= totalStars; i++) {
        starsHTML += i <= filledStars
            ? '<i class="fa-solid fa-star"></i>'
            : '<i class="fa-regular fa-star"></i>';
    }
 
    modalBody.innerHTML = `
        <div class="product-details">
            <div class="product-image">
                <img src="${product.imageCover}" alt="${product.title}">
            </div>
            <div class="product-info">
                <span class="category-badge">${product.category.name}</span>
                <h2>${product.title}</h2>
                <p class="modal-description">${product.description}</p>
                <div class="rating">
                    <div class="stars">${starsHTML}</div>
                    <span class="rating-text">
                        ${product.ratingsAverage}
                        <span class="reviews">(${product.ratingsQuantity} reviews)</span>
                    </span>
                </div>
                <div class="modal-footer">
                    <span class="modal-price">${product.price} EGP</span>
                    <button class="modal-add-to-cart">
                        <i class="fa-solid fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
    modalBody.querySelector('.modal-add-to-cart').addEventListener('click', () => {
        addToCart(product);
        showToast(`"${product.title.slice(0, 30)}..." added to cart!`);
    });
 
    modal.style.display = 'block';
    // Close handlers (remove old ones to avoid stacking)
    const closeBtn = modal.querySelector('.close-btn');
    const newCloseBtn = closeBtn.cloneNode(true);
    closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);
    newCloseBtn.addEventListener('click', () => modal.style.display = 'none');
 
    const outsideClickHandler = (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            window.removeEventListener('click', outsideClickHandler);
        }
    };
    window.addEventListener('click', outsideClickHandler);
}
function loadCategories() {
    const categories = [...new Set(allProducts.map(p => p.category.name))];
    const categorySelect = document.getElementById('category');
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        categorySelect.appendChild(option);
    });
}
function update() {
    const start = (currentPage - 1) * PerPage;
    const end = start + PerPage;
    displayProducts(filteredProducts.slice(start, end));
 
    const total = filteredProducts.length;
    document.getElementById('resultsCount').textContent =
        `${total} product${total !== 1 ? 's' : ''} found`;
    document.getElementById('pageInfo').textContent =
        `Page ${currentPage} of ${Math.ceil(total / PerPage) || 1}`;
 
    renderPagination();
}
function applyFilters() {
    const searchValue = document.getElementById('search').value.toLowerCase();
    const categoryValue = document.getElementById('category').value;
    const minPrice = parseFloat(document.getElementById('minPrice').value) || 0;
    const maxPrice = parseFloat(document.getElementById('maxPrice').value) || Infinity;
 
    filteredProducts = allProducts.filter(product =>
        product.title.toLowerCase().includes(searchValue) &&
        (categoryValue === '' || product.category.name === categoryValue) &&
        product.price >= minPrice &&
        product.price <= maxPrice
    );
 
    currentPage = 1;
    update();
}
function sortProducts(order) {
    filteredProducts.sort((a, b) =>
        order === 'asc' ? a.price - b.price : b.price - a.price
    );
    update();
}
function renderPagination() {
    const paginationContainer = document.getElementById('pagination');
    paginationContainer.innerHTML = '';
    const totalPages = Math.ceil(filteredProducts.length / PerPage);
    if (totalPages <= 1) return;
 
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        if (i === currentPage) {
            btn.classList.add('active');
            btn.disabled = true;
        }
        btn.addEventListener('click', () => {
            currentPage = i;
            update();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        paginationContainer.appendChild(btn);
    }
}
function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCart();
}
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    const el = document.getElementById('cartCount');
    if (el) el.textContent = total;
}
 
updateCartCount();
 
function renderCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartContainer = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    cartContainer.innerHTML = '';
    if (cart.length === 0) {
        cartContainer.innerHTML = '<p style="text-align:center;color:#9ca3af;padding:30px 0;">Your cart is empty.</p>';
        cartTotal.textContent = '0.00';
        return;
    }
    let total = 0;
    cart.forEach(item => {
        total += item.price * item.quantity;
        const cartItem = document.createElement('div');
        cartItem.classList.add('cart-item');
        cartItem.innerHTML = `
            <img src="${item.imageCover}" alt="${item.title}">
            <div class="cart-info">
                <h4>${item.title}</h4>
                <div class="cart-bottom">
                    <p>${item.price.toFixed(2)} EGP</p>
                    <div class="quantity-controls">
                        <button class="decrease-btn">−</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="increase-btn">+</button>
                    </div>
                </div>
            </div>
        `;
        cartItem.querySelector('.decrease-btn').addEventListener('click', () => {
            item.quantity -= 1;
            if (item.quantity <= 0) {
                cart.splice(cart.findIndex(c => c.id === item.id), 1);
            }
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            renderCart();
        });
        cartItem.querySelector('.increase-btn').addEventListener('click', () => {
            item.quantity += 1;
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            renderCart();
        });
        cartContainer.appendChild(cartItem);
    });
 
    cartTotal.textContent = total.toFixed(2);
}
document.getElementById('cartIcon').addEventListener('click', () => {
    renderCart();
    document.getElementById('cartModal').style.display = 'block';
});
 
document.getElementById('closeCart').addEventListener('click', () => {
    document.getElementById('cartModal').style.display = 'none';
});
 
window.addEventListener('click', (e) => {
    const cartModal = document.getElementById('cartModal');
    if (e.target === cartModal) cartModal.style.display = 'none';
});
 