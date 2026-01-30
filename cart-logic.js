// 1. عرض المنتجات في صفحة الشنطة
function displayCart() {
    const cart = JSON.parse(localStorage.getItem('mayaCart')) || [];
    const listContainer = document.getElementById('cartItemsList');
    const badge = document.getElementById('cartCount');
    
    if (!listContainer) return;

    if (cart.length === 0) {
        listContainer.innerHTML = `
            <div style="text-align:center; padding: 50px 20px;">
                <i class="fa-solid fa-bag-shopping" style="font-size: 50px; color: #eee; margin-bottom: 20px;"></i>
                <p style="font-family: 'Montserrat', sans-serif;">Your bag is empty!</p>
                <a href="index.html" style="color: #e5989b; text-decoration: underline;">Go back to shop</a>
            </div>`;
        if (badge) badge.innerText = "0";
        document.getElementById('finalOrderSection').style.display = 'none';
        return;
    }

    document.getElementById('finalOrderSection').style.display = 'block';
    let totalItems = 0;
    let html = '';

    cart.forEach((item, index) => {
        totalItems += item.quantity;
        html += `
            <div class="cart-item" style="display: flex; align-items: center; background: #fff; padding: 15px; border-radius: 15px; margin-bottom: 15px; box-shadow: 0 2px 10px rgba(0,0,0,0.03);">
                <img src="${item.image}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 10px;">
                <div style="flex: 1; margin-left: 15px;">
                    <h4 style="margin: 0; font-size: 16px; font-family: 'Playfair Display', serif;">${item.name}</h4>
                    <p style="margin: 5px 0; font-size: 13px; color: #666;">Variant: ${item.variant} ${item.size ? '| Size: ' + item.size : ''}</p>
                    ${item.extra ? `<p style="font-size: 12px; color: #e5989b; font-style: italic;">Note: ${item.extra}</p>` : ''}
                    <div style="display: flex; align-items: center; gap: 10px; margin-top: 5px;">
                        <button onclick="changeQty(${index}, -1)" style="border:1px solid #ddd; background:none; border-radius:5px; width:25px; cursor:pointer;">-</button>
                        <span style="font-weight: 500;">${item.quantity}</span>
                        <button onclick="changeQty(${index}, 1)" style="border:1px solid #ddd; background:none; border-radius:5px; width:25px; cursor:pointer;">+</button>
                        <b style="margin-left: auto; color: #e5989b;">${item.price * item.quantity} EGP</b>
                    </div>
                </div>
                <button onclick="removeItem(${index})" style="background:none; border:none; color:#ff4d4d; cursor:pointer; margin-left: 10px;">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
    });

    listContainer.innerHTML = html;
    if (badge) badge.innerText = totalItems;
    calculateFinalTotal();
}

// 2. تغيير الكمية
window.changeQty = function(index, delta) {
    let cart = JSON.parse(localStorage.getItem('mayaCart')) || [];
    cart[index].quantity += delta;
    if (cart[index].quantity < 1) cart[index].quantity = 1;
    localStorage.setItem('mayaCart', JSON.stringify(cart));
    displayCart();
};

// 3. حذف منتج
window.removeItem = function(index) {
    if(confirm("Remove this item from your bag?")) {
        let cart = JSON.parse(localStorage.getItem('mayaCart')) || [];
        cart.splice(index, 1);
        localStorage.setItem('mayaCart', JSON.stringify(cart));
        displayCart();
    }
};

// 4. حساب المجموع والشحن والعربون
window.calculateFinalTotal = function() {
    const cart = JSON.parse(localStorage.getItem('mayaCart')) || [];
    const govSelect = document.getElementById('gov');
    const selectedOption = govSelect.options[govSelect.selectedIndex];
    
    let subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let ship = selectedOption.value ? parseInt(selectedOption.getAttribute('data-ship')) : 0;
    let total = subtotal + ship;
    
    let dep = 0;
    if (selectedOption.value) {
        dep = (selectedOption.value === 'Suez') ? Math.round(total / 2) : (ship + 50);
    }

    document.getElementById('cartSummaryBox').innerHTML = `
        <div style="background: #fff; padding: 15px; border-radius: 12px; border: 1px dashed #e5989b; margin-top: 20px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>Subtotal:</span> <span>${subtotal} EGP</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span>Shipping:</span> <span>${ship} EGP</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.1em; color: #e5989b; margin-top: 10px;">
                <span>Total:</span> <span>${total} EGP</span>
            </div>
            <hr style="border: 0.5px solid #eee; margin: 15px 0;">
            <div style="text-align: center;">
                <p style="color: #e63946; font-weight: bold; margin-bottom: 10px;">⚠️ Deposit Required: ${dep} EGP</p>
                <div style="background: #fff5f5; padding: 10px; border-radius: 8px; border: 1px solid #ffebeb;">
                    <p style="font-size: 12px; color: #666; margin-bottom: 5px;">InstaPay Account:</p>
                    <b style="font-size: 16px; color: #000;">01020127108</b>
                </div>
            </div>
        </div>
    `;
};

// 5. إرسال الطلب الكامل للواتساب (معدل بالتفاصيل الكاملة)
window.sendFullOrder = function(event) {
    event.preventDefault();
    const cart = JSON.parse(localStorage.getItem('mayaCart')) || [];
    
    // سحب الداتا
    const name = document.getElementById('custName').value;
    const phone1 = document.getElementById('custPhone').value;
    const phone2 = document.getElementById('custPhone2').value;
    const addr = document.getElementById('fullAddress').value;
    const govSelect = document.getElementById('gov');
    const govText = govSelect.options[govSelect.selectedIndex].text; // اسم المحافظة المختارة

    if (!name || !phone1 || !addr || govSelect.value === "") {
        alert("Please fill in all your shipping details! ✨");
        return;
    }

    // بناء الرسالة
    let message = `🌸 *New Order from MAYA!* 🌸%0A%0A`;
    message += `👤 *Name:* ${name}%0A`;
    message += `📞 *Phone 1:* ${phone1}%0A`;
    if(phone2) message += `📞 *Phone 2:* ${phone2}%0A`;
    message += `📍 *Region:* ${govText}%0A`;
    message += `🏠 *Address:* ${addr}%0A`;
    message += `──────────────────%0A`;
    message += `🛒 *Order List:*%0A`;
    
    let subtotal = 0;
    cart.forEach((item, i) => {
        message += `%0A${i+1}. *${item.name}*%0A`;
        message += `   - Variant: ${item.variant}%0A`;
        if (item.size) message += `   - Size: ${item.size}%0A`;
        if (item.extra) message += `   - Note: ${item.extra}%0A`;
        message += `   - Qty: ${item.quantity} x ${item.price} EGP%0A`;
        subtotal += (item.price * item.quantity);
    });

    const ship = parseInt(govSelect.options[govSelect.selectedIndex].getAttribute('data-ship'));
    const total = subtotal + ship;
    const dep = (govSelect.value === 'Suez') ? Math.round(total / 2) : (ship + 50);

    message += `%0A──────────────────%0A`;
    message += `💰 *Subtotal:* ${subtotal} EGP%0A`;
    message += `🚚 *Shipping:* ${ship} EGP%0A`;
    message += `⭐ *Grand Total:* ${total} EGP%0A`;
    message += `⚠️ *Required Deposit:* ${dep} EGP%0A%0A`;
    message += `✅ *Customer is transferring the deposit now...*`;

    // توجيه للواتساب بالرسالة الكاملة
    window.open(`https://wa.me/201020127108?text=${message}`, '_blank');
};

// تشغيل العرض عند فتح الصفحة
document.addEventListener('DOMContentLoaded', displayCart);