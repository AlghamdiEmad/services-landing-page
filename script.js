let cart = [];
const WHATSAPP_NUMBER = "966500778604";

// إضافة خدمة بسعر ثابت
function addToCart(name, price, unit, qtyInputId) {
    const qtyInput = document.getElementById(qtyInputId);
    const qty = parseInt(qtyInput.value) || 1;

    const existing = cart.find(item => item.name === name && item.price === price);
    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ name, price, unit, qty, isCustom: false });
    }

    updateCartUI();
    showToast(`تمت إضافة "${name}" إلى طلبك`);
}

// إضافة خدمة بخيارات متعددة (مثل السيرة الذاتية وملف الإنجاز)
function addSelectToCart(baseName, selectId, unit, qtyInputId) {
    const selectEl = document.getElementById(selectId);
    const price = parseFloat(selectEl.value);
    const optionText = selectEl.options[selectEl.selectedIndex].text.split('-')[0].trim();
    const fullName = `${baseName} (${optionText})`;

    const qtyInput = document.getElementById(qtyInputId);
    const qty = parseInt(qtyInput.value) || 1;

    const existing = cart.find(item => item.name === fullName && item.price === price);
    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ name: fullName, price, unit, qty, isCustom: false });
    }

    updateCartUI();
    showToast(`تمت إضافة "${fullName}" إلى طلبك`);
}

// إضافة خدمة سعرها حسب الطلب
function addCustomItem(name) {
    const existing = cart.find(item => item.name === name);
    if (!existing) {
        cart.push({ name, price: 0, unit: 'طلب', qty: 1, isCustom: true });
    }
    updateCartUI();
    showToast('تمت إضافة الاستفسار إلى سلتك');
}

// حذف عنصر من السلة
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

// تحديث واجهة السلة والحسابات
function updateCartUI() {
    const cartItemsContainer = document.getElementById('cartItems');
    const totalPriceEl = document.getElementById('totalPrice');
    const cartCountEl = document.getElementById('cartCount');
    const floatingCountEl = document.getElementById('floatingCount');

    cartCountEl.textContent = cart.length;
    floatingCountEl.textContent = cart.length;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-msg">سلة الطلبات فارغة حالياً، أضف الخدمات التي تحتاجها.</p>';
        totalPriceEl.textContent = '0.00 ريال';
        return;
    }

    let total = 0;
    let html = '';

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.qty;
        total += itemTotal;

        const priceLabel = item.isCustom
            ? 'يُحدد حسب المطلوب'
            : `${item.qty} ${item.unit} × ${item.price} ريال = ${itemTotal.toFixed(2)} ريال`;

        html += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <span>${priceLabel}</span>
                </div>
                <button class="remove-item" onclick="removeFromCart(${index})" title="حذف">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
    });

    cartItemsContainer.innerHTML = html;
    const hasCustom = cart.some(i => i.isCustom);
    totalPriceEl.textContent = hasCustom
        ? `${total.toFixed(2)} ريال + تسعير المشروع`
        : `${total.toFixed(2)} ريال`;
}

// إرسال الطلب للواتساب
document.getElementById('sendWhatsappBtn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert('الرجاء إضافة خدمة واحدة على الأقل قبل إرسال الطلب.');
        return;
    }

    let message = "السلام عليكم، حاب أطلب الخدمات التالية:\n\n";
    let total = 0;

    cart.forEach((item, i) => {
        if (item.isCustom) {
            message += `${i + 1}. ${item.name}\n`;
        } else {
            const sub = item.price * item.qty;
            total += sub;
            message += `${i + 1}. ${item.name} (${item.qty} ${item.unit}) - ${sub.toFixed(2)} ريال\n`;
        }
    });

    message += `\n*الإجمالي التقديري:* ${total.toFixed(2)} ريال`;

    const notes = document.getElementById('orderNotes').value.trim();
    if (notes) {
        message += `\n*ملاحظات إضافية:* ${notes}`;
    }

    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, '_blank');
});

// التحكم بفتح وإغلاق نافذة السلة
const modal = document.getElementById('cartModal');
document.getElementById('openCartBtn').onclick = () => modal.style.display = 'flex';
document.getElementById('floatingCartBtn').onclick = () => modal.style.display = 'flex';
document.getElementById('closeCartBtn').onclick = () => modal.style.display = 'none';

window.onclick = (e) => {
    if (e.target === modal) modal.style.display = 'none';
};

// إشعار الإضافة السريع
function showToast(text) {
    const toast = document.getElementById('toast');
    toast.textContent = text;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
}
