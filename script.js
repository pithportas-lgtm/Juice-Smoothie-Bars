document.addEventListener('DOMContentLoaded', () => {
    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.padding = '0 5%';
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 5px 20px rgba(0,0,0,0.05)';
        } else {
            navbar.style.padding = '0 5%';
            navbar.style.background = 'rgba(255, 255, 255, 0.8)';
            navbar.style.boxShadow = 'none';
        }
    });

    // Smart Ordering System Logic
    const bases = {
        green: { name: 'Evergreen Detox', price: 8.99 },
        mango: { name: 'Mango Power Up', price: 9.49 },
        berry: { name: 'Antioxidant Blast', price: 9.99 },
        passion: { name: 'Tropical Passion', price: 9.29 }
    };

    const sizeMultipliers = {
        12: 1,
        16: 1.2,
        24: 1.5
    };

    const boosterPrice = 1.50;

    let currentBase = 'green';
    let currentSize = 12;
    let activeBoosters = new Set();
    let currentCalculatedPrice = 0; // Store for adding to cart

    // DOM Elements
    const baseBtns = document.querySelectorAll('.select-btn');
    const sizeRadios = document.querySelectorAll('input[name="size"]');
    const boosterChecks = document.querySelectorAll('.booster-check input');

    const summaryBase = document.getElementById('summary-base');
    const summarySize = document.getElementById('summary-size');
    const summaryBoosters = document.getElementById('summary-boosters');
    const totalPriceEl = document.querySelector('.total-price');

    // Init
    updateTotal();

    // Event Listeners
    baseBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            baseBtns.forEach(b => b.classList.remove('active'));
            // Add to clicked
            btn.classList.add('active');
            // Update state
            currentBase = btn.dataset.base;
            // Update UI
            updateTotal();
        });
    });

    sizeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            currentSize = parseInt(e.target.value);
            updateTotal();
        });
    });

    boosterChecks.forEach(check => {
        check.addEventListener('change', (e) => {
            if (e.target.checked) {
                activeBoosters.add(e.target.value);
            } else {
                activeBoosters.delete(e.target.value);
            }
            updateTotal();
        });
    });

    function updateTotal() {
        // Calculate
        const basePrice = bases[currentBase].price;
        const sizeMult = sizeMultipliers[currentSize];
        const boostersCost = activeBoosters.size * boosterPrice;

        const total = (basePrice * sizeMult) + boostersCost;
        currentCalculatedPrice = total;

        // Render Summary
        summaryBase.textContent = bases[currentBase].name;
        summarySize.textContent = `${currentSize}oz`;

        // Render Boosters List
        summaryBoosters.innerHTML = '';
        if (activeBoosters.size === 0) {
            summaryBoosters.innerHTML = '<li><span>No Boosters</span><span>-</span></li>';
        } else {
            activeBoosters.forEach(booster => {
                const li = document.createElement('li');
                li.innerHTML = `<span style="text-transform: capitalize">${booster}</span><span>+$${boosterPrice.toFixed(2)}</span>`;
                summaryBoosters.appendChild(li);
            });
        }

        // Animate Price
        animateValue(totalPriceEl, parseFloat(totalPriceEl.textContent.replace('$', '') || 0), total, 300);
    }

    function animateValue(obj, start, end, duration) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const val = start + (end - start) * progress;
            obj.innerHTML = '$' + val.toFixed(2);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    /* --- CART & CHECKOUT LOGIC --- */
    let cart = [];

    // Elements
    const cartModal = document.getElementById('cart-modal');
    const itemsContainer = document.getElementById('cart-items-container');
    const cartTotalEl = document.getElementById('cart-final-total');
    const cartBadge = document.querySelector('.cart-icon .badge');
    const checkoutSection = document.getElementById('checkout-section');
    const cartSection = document.getElementById('cart-section');
    const orderIdDisplay = document.getElementById('order-id-display');

    // Generate simulated Order ID on load
    const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    orderIdDisplay.textContent = orderId;

    // Modal Events
    document.querySelector('.cart-icon').addEventListener('click', openCart);
    document.querySelector('.close-modal').addEventListener('click', closeCart);

    // Close on outside click
    window.onclick = function (event) {
        if (event.target == cartModal) {
            closeCart();
        }
    };

    function openCart() {
        cartModal.style.display = 'flex';
        // forced reflow for transition
        cartModal.offsetHeight;
        cartModal.classList.add('show');
        renderCart();
    }

    function closeCart() {
        cartModal.classList.remove('show');
        setTimeout(() => {
            cartModal.style.display = 'none';
            resetCheckoutView();
        }, 300);
    }

    // Add to Cart: Gallery Items
    document.querySelectorAll('.product-card .add-to-cart').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            const title = card.querySelector('h3').textContent;
            const price = parseFloat(card.querySelector('.price').textContent.replace('$', ''));
            const img = card.querySelector('img').src;

            addItemToCart({
                title: title,
                desc: 'Standard 12oz',
                price: price,
                img: img
            });
        });
    });

    // Add to Cart: Smart Order
    document.getElementById('checkout-btn').addEventListener('click', () => {
        // Resolve image
        let imgName = 'green.png';
        if (currentBase === 'mango') imgName = 'mango.png';
        if (currentBase === 'berry') imgName = 'berry.png';
        if (currentBase === 'passion') imgName = 'passion.png';

        let desc = `${currentSize}oz`;
        if (activeBoosters.size > 0) {
            desc += ' + ' + Array.from(activeBoosters).join(', ');
        }

        addItemToCart({
            title: bases[currentBase].name,
            desc: desc,
            price: currentCalculatedPrice,
            img: `images/${imgName}`
        });

        // Open cart to show addition
        openCart();
    });

    function addItemToCart(item) {
        cart.push(item);
        updateBadge();

        // Simple visual feedback on cart icon
        const icon = document.querySelector('.cart-icon');
        icon.style.transform = 'scale(1.2)';
        setTimeout(() => icon.style.transform = 'scale(1)', 200);
    }

    function updateBadge() {
        cartBadge.textContent = cart.length;
    }

    function renderCart() {
        itemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            itemsContainer.innerHTML = '<p class="empty-msg" style="text-align:center; color:#888; margin: 2rem 0;">Your bag is currently empty.</p>';
        } else {
            cart.forEach((item) => {
                total += item.price;
                const html = `
                    <div class="cart-item">
                        <div class="item-left">
                            <img src="${item.img}" class="item-img" alt="Juice">
                            <div class="item-details">
                                <h4>${item.title}</h4>
                                <span style="text-transform: capitalize">${item.desc}</span>
                            </div>
                        </div>
                        <div class="item-price">$${item.price.toFixed(2)}</div>
                    </div>
                `;
                itemsContainer.insertAdjacentHTML('beforeend', html);
            });
        }

        cartTotalEl.textContent = '$' + total.toFixed(2);
    }

    // Checkout Flow Logic
    const btnReveal = document.getElementById('btn-reveal-checkout');
    const btnBack = document.getElementById('btn-back-cart');

    btnReveal.addEventListener('click', () => {
        if (cart.length === 0) return;
        cartSection.classList.add('hidden');
        checkoutSection.classList.remove('hidden');
    });

    btnBack.addEventListener('click', resetCheckoutView);

    function resetCheckoutView() {
        cartSection.classList.remove('hidden');
        checkoutSection.classList.add('hidden');
    }

    // Payment Method Selection
    document.querySelectorAll('.method-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.method-card').forEach(c => c.classList.remove('selected'));
            const radio = card.querySelector('input');
            if (radio) radio.checked = true;
            card.classList.add('selected');
        });
    });

    // Confirm Payment
    document.getElementById('payment-form').addEventListener('submit', (e) => {
        e.preventDefault();
        alert(`Success! Order ${orderId} has been confirmed. Your fresh juice is on the way.`);

        // Reset
        cart = [];
        updateBadge();
        closeCart();
        resetCheckoutView();
    });
});
