document.addEventListener('DOMContentLoaded', () => {
    const tg = window.Telegram.WebApp;
    tg.ready();

    // Sample product data
    const products = [
        {
            id: 'prod_001',
            title: 'Вибратор-кролик',
            price: '1500 грн',
            imageUrl: 'https://via.placeholder.com/150/FFC0CB/000000?Text=Toy1'
        },
        {
            id: 'prod_002',
            title: 'Массажное масло',
            price: '500 грн',
            imageUrl: 'https://via.placeholder.com/150/FFD700/000000?Text=Oil'
        },
        {
            id: 'prod_003',
            title: 'Эротическое белье',
            price: '2200 грн',
            imageUrl: 'https://via.placeholder.com/150/E6E6FA/000000?Text=Lingerie'
        },
        {
            id: 'prod_004',
            title: 'Анальная пробка',
            price: '950 грн',
            imageUrl: 'https://via.placeholder.com/150/DDA0DD/000000?Text=Toy2'
        },
        {
            id: 'prod_005',
            title: 'Набор BDSM',
            price: '3500 грн',
            imageUrl: 'https://via.placeholder.com/150/DC143C/FFFFFF?Text=BDSM'
        },
        {
            id: 'prod_006',
            title: 'Смазка на водной основе',
            price: '450 грн',
            imageUrl: 'https://via.placeholder.com/150/ADD8E6/000000?Text=Lube'
        }
    ];

    const productList = document.getElementById('product-list');

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.imageUrl}" alt="${product.title}">
            <div class="title">${product.title}</div>
            <div class="price">${product.price}</div>
            <button class="btn">В корзину</button>
        `;
        productList.appendChild(card);
    });

    // Example of using Telegram Web App functionality
    const mainButton = tg.MainButton;
    mainButton.setText('Перейти в корзину');
    mainButton.onClick(() => {
        // Here you would typically navigate to a cart view or show an alert
        tg.showAlert('Корзина пока не реализована.');
    });
    // Show the main button only if there's something to do
    // For this example, let's just show it.
    // In a real app, you might show it after an item is added to the cart.
    tg.MainButton.show();
});
