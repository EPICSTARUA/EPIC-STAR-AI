window.addEventListener('load', function() {
    const tg = window.Telegram.WebApp;
    tg.ready();

    const productListContainer = document.getElementById('product-list');
    const cart = {};

    function renderProducts() {
        if (!products || products.length === 0) {
            productListContainer.innerHTML = '<p>No products found. Please try again later.</p>';
            return;
        }

        productListContainer.innerHTML = ''; // Clear existing products

        products.forEach(product => {
            const item = document.createElement('div');
            item.className = 'product-item';

            const imageHtml = product.image
                ? `<img src="${product.image}" alt="${product.name}" class="product-image">`
                : '<div class="product-image-placeholder"></div>';

            // Use innerHTML to render the HTML from the description
            const descriptionHtml = `<div class="product-description">${product.description || ''}</div>`;

            item.innerHTML = `
                ${imageHtml}
                <h3>${product.name}</h3>
                ${descriptionHtml}
                <p class="product-price">$${product.price.toFixed(2)}</p>
                <button class="add-to-cart-btn" data-product-id="${product.id}">Add to Cart</button>
            `;

            // Sanitize and set description to avoid XSS from feed, but for this task we trust the source.
            // A more robust solution would use a library to sanitize the HTML in product.description.

            productListContainer.appendChild(item);
        });
    }

    function updateMainButton() {
        let totalItems = 0;
        let totalPrice = 0;
        for (const id in cart) {
            const product = products.find(p => p.id === id);
            if (product) {
                totalItems += cart[id];
                totalPrice += cart[id] * product.price;
            }
        }

        if (totalItems > 0) {
            tg.MainButton.setText(`Checkout ($${totalPrice.toFixed(2)})`);
            tg.MainButton.show();
        } else {
            tg.MainButton.hide();
        }
    }

    productListContainer.addEventListener('click', function(event) {
        if (event.target.classList.contains('add-to-cart-btn')) {
            const productId = event.target.dataset.productId;
            if (cart[productId]) {
                cart[productId]++;
            } else {
                cart[productId] = 1;
            }
            tg.HapticFeedback.impactOccurred('light');
            updateMainButton();
        }
    });

    tg.MainButton.onClick(function() {
        if (Object.keys(cart).length > 0) {
            const orderData = {
                items: cart,
                user: tg.initDataUnsafe.user
            };
            tg.sendData(JSON.stringify(orderData));
            tg.close();
        }
    });

    tg.MainButton.setParams({
        text: 'Checkout',
        color: '#ff5c5c',
        text_color: '#ffffff'
    });

    // Initial render
    renderProducts();
    updateMainButton();
});
