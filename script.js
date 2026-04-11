const API_URL = 'https://ecommerce.routemisr.com/api/v1/products';
let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
const PerPage = 3;
async function getProducts() {
    const response = await fetch(API_URL);
    const data = await response.json();
    return data.data;
    
}
function displayProducts(products) {
    const productsContainer = document.getElementById('products');
    productsContainer.innerHTML = '';
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.classList.add('card');
        productCard.innerHTML = `
            <img src="${product.imageCover}" alt="${product.title}">
            <h3>${product.title}</h3>
            <p>$${product.price}</p>
            <button class="add-to-cart-btn">Add to Cart</button>
            <button class="view-details-btn">View Details</button>
        `;
        const addToCartBtn = productCard.querySelector('.add-to-cart-btn');
        addToCartBtn.addEventListener('click', () => {
            addToCart(product);
            showToast(`Added "${product.title}" to cart!`);
        });
        const viewDetailsBtn = productCard.querySelector('.view-details-btn');
        viewDetailsBtn.addEventListener('click', () => {
            viewProductDetails(product);
        });
        productsContainer.appendChild(productCard);
    });
}
async function init() {
    allProducts = await getProducts();
    filteredProducts = allProducts;
    loadCategories();
    document.getElementById('search').addEventListener('input', applyFilters);
    document.getElementById('category').addEventListener('change', applyFilters);
    document.getElementById('minPrice').addEventListener('input', applyFilters);
    document.getElementById('maxPrice').addEventListener('input', applyFilters);
    update();
}
init();
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
function viewProductDetails(product) {
    const modal = document.getElementById('productModal');
    const modalBody = document.getElementById('modalBody');
    
    const totalStars = 5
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
                    <span class="rating-text">${product.ratingsAverage} <span class="reviews">(${product.ratingsQuantity} reviews)</span></span>
                </div>
                <div class="modal-footer">
                    <span class="modal-price">$${product.price}</span>
                    <button class="modal-add-to-cart">
                        <i class="fa-solid fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `;
    modalBody.querySelector('.modal-add-to-cart').addEventListener('click', () => {
        addToCart(product);
        showToast(`Added "${product.title}" to cart!`);
     });
    modal.style.display = 'block';
    modal.querySelector('.close-btn').addEventListener('click', () => {
        modal.style.display = 'none';
    });
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}
function loadCategories() {
    const categories = [...new Set(allProducts.map(product => product.category.name))];
    const categorySelect = document.getElementById('category');
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });
}
function update() {
    const start = (currentPage - 1) * PerPage;
    const end = start + PerPage;
    displayProducts(filteredProducts.slice(start, end));
    document.getElementById('pageInfo').textContent = `Page ${currentPage} of ${Math.ceil(filteredProducts.length / PerPage)}`;
    renderPagination();
}
function applyFilters() {
    const searchValue = document.getElementById('search').value.toLowerCase();
    const categoryValue = document.getElementById('category').value;
    
    const minPrice = parseFloat(document.getElementById('minPrice').value) || 0;
    const maxPrice = parseFloat(document.getElementById('maxPrice').value) || Infinity;

    filteredProducts = allProducts.filter(product => {
        return (
            product.title.toLowerCase().includes(searchValue) &&
            (categoryValue === "" || product.category.name === categoryValue) &&
            product.price >= minPrice &&
            product.price <= maxPrice
        );
    });

    currentPage = 1;
    update();
}
function sortProducts(order) {
    filteredProducts.sort((a, b) => {
        return order === 'asc' ? a.price - b.price : b.price - a.price;
    });
    update();
}
function renderPagination() {
    const paginationContainer = document.getElementById('pagination');
    paginationContainer.innerHTML = '';
    const totalPages = Math.ceil(filteredProducts.length / PerPage);
    if (totalPages <= 1) return;
    for (let i = 1; i <= totalPages; i++) {
        const pageButton = document.createElement('button');
        pageButton.textContent = i;
        if (i === currentPage) {
            pageButton.classList.add('active');
            pageButton.disabled = true;
        }
        
        pageButton.addEventListener('click', () => {
            currentPage = i;
            update();
        });
        paginationContainer.appendChild(pageButton);
    }
}
function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const existingProduct = cart.find(item => item.id === product.id);
    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCart();
}
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = totalCount;
    }
}
updateCartCount();

function renderCart() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartContainer = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    cartContainer.innerHTML = '';
    if (cart.length === 0) {
        cartContainer.innerHTML = '<p>Your cart is empty.</p>';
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
                    <p>$${item.price.toFixed(2)}</p>
                     <div class="quantity-controls">
                          <button class="decrease-btn">-</button>
                          <span class="quantity">${item.quantity}</span>
                          <button class="increase-btn">+</button> 
                    </div>
                </div>    
             </div>
        `;
        cartItem.querySelector('.decrease-btn').addEventListener('click', () => {
            item.quantity -= 1;
            if (item.quantity <= 0) {
                const index = cart.findIndex(cartItem => cartItem.id === item.id);
                cart.splice(index, 1);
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
const cartIcon = document.getElementById('cartIcon');
const cartModal = document.getElementById('cartModal');
const closeCartBtn = document.getElementById('closeCart');

cartIcon.addEventListener('click', () => {
    renderCart();
    cartModal.style.display = 'block';
});

closeCartBtn.addEventListener('click', () => {
    cartModal.style.display = 'none';
});

window.addEventListener('click', (event) => {
    if (event.target === cartModal) {
        cartModal.style.display = 'none';
    }
});