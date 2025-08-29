document.addEventListener('DOMContentLoaded', function() {
    // Update cart count on page load without animation
    updateCartCount(false);
    
    // Handle add to cart forms with AJAX
    const addToCartForms = document.querySelectorAll('form[action*="add-to-cart"]');
    addToCartForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitButton = form.querySelector('button[type="submit"]');
            // Store the original HTML (including icon)
            const originalHTML = submitButton.innerHTML;
            
            // Log for debugging
            console.log("Original button HTML:", originalHTML);
            
            // Add loading state
            submitButton.innerHTML = '<span class="loading"></span> Adding...';
            submitButton.disabled = true;
            
            const formData = new FormData(form);
            const url = form.action;
            
            fetch(url, {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRFToken': getCookie('csrftoken')
                }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showNotification(data.message, 'success');
                    updateCartCount(true); // Show animation when adding to cart
                    
                    // Clear the button for success state
                    submitButton.innerHTML = '<i class="bi bi-check-circle-fill"></i>';
                    submitButton.classList.add('added-to-cart');
                    
                    // Create a separate container for confetti so it doesn't affect the button content
                    const confettiContainer = document.createElement('div');
                    confettiContainer.className = 'confetti-container';
                    document.body.appendChild(confettiContainer);
                    
                    // Get button position for confetti
                    const buttonRect = submitButton.getBoundingClientRect();
                    confettiContainer.style.position = 'fixed';
                    confettiContainer.style.top = buttonRect.top + 'px';
                    confettiContainer.style.left = buttonRect.left + 'px';
                    confettiContainer.style.width = buttonRect.width + 'px';
                    confettiContainer.style.height = buttonRect.height + 'px';
                    confettiContainer.style.pointerEvents = 'none';
                    confettiContainer.style.zIndex = '9999';
                    
                    // Add confetti effect
                    const confettiColors = ['#00b09b', '#96c93d', '#8fd3f4', '#ffd166'];
                    const confettiCount = 30;
                    
                    for (let i = 0; i < confettiCount; i++) {
                        const confetti = document.createElement('div');
                        const size = Math.random() * 8 + 5;
                        const color = confettiColors[Math.floor(Math.random() * confettiColors.length)];
                        
                        confetti.style.cssText = `
                            position: absolute;
                            width: ${size}px;
                            height: ${size}px;
                            background-color: ${color};
                            top: 50%;
                            left: 50%;
                            margin-left: ${(Math.random() - 0.5) * 60}px;
                            margin-top: ${(Math.random() - 0.5) * 60}px;
                            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                            transform: rotate(${Math.random() * 360}deg);
                            opacity: 0;
                            animation: confettiDrop 0.8s ease-out forwards;
                            animation-delay: ${Math.random() * 0.3}s;
                        `;
                        
                        confettiContainer.appendChild(confetti);
                    }
                    
                    // Remove confetti after animation is done
                    setTimeout(() => {
                        confettiContainer.remove();
                    }, 1200);                    // Create and animate a flying product to cart
                    const productCard = submitButton.closest('.product-card');
                    if (productCard) {
                        const productImg = productCard.querySelector('.product-image img');
                        const cartIcon = document.querySelector('.cart-nav');
                        
                        if (productImg && cartIcon) {
                            const flyingImg = document.createElement('div');
                            flyingImg.className = 'flying-item';
                            
                            // Position the flying element at the product image position
                            const imgRect = productImg.getBoundingClientRect();
                            const cartRect = cartIcon.getBoundingClientRect();
                            
                            // Get the real image path
                            const imgSrc = productImg.getAttribute('src');
                            
                            if (imgSrc) {
                                flyingImg.style.backgroundImage = `url(${imgSrc})`;
                            } else {
                                flyingImg.innerHTML = '<i class="bi bi-box-seam"></i>';
                                flyingImg.style.backgroundColor = '#f8f9fa';
                            }
                            
                            // Starting position
                            flyingImg.style.top = `${imgRect.top + window.scrollY}px`;
                            flyingImg.style.left = `${imgRect.left}px`;
                            flyingImg.style.width = '70px';
                            flyingImg.style.height = '70px';
                            flyingImg.style.opacity = '1';
                            
                            document.body.appendChild(flyingImg);
                            
                            // Create a path for animation (bezier curve)
                            const endX = cartRect.left + (cartRect.width / 2);
                            const endY = cartRect.top + (cartRect.height / 2) + window.scrollY;
                            const startX = imgRect.left + (imgRect.width / 2);
                            const startY = imgRect.top + (imgRect.height / 2) + window.scrollY;
                            
                            // Animate along a curve with physics
                            const animateFlight = () => {
                                let progress = 0;
                                const duration = 800; // ms
                                const startTime = performance.now();
                                
                                const animate = (currentTime) => {
                                    progress = (currentTime - startTime) / duration;
                                    
                                    if (progress >= 1) {
                                        flyingImg.remove();
                                        return;
                                    }
                                    
                                    // Easing function for smooth animation
                                    const easeOutQuart = progress => 1 - Math.pow(1 - progress, 4);
                                    const easedProgress = easeOutQuart(progress);
                                    
                                    // Bezier curve control point (arch)
                                    const controlX = (startX + endX) / 2;
                                    const controlY = Math.min(startY, endY) - 100; // Height of arch
                                    
                                    // Calculate position along bezier curve
                                    const x = Math.pow(1 - easedProgress, 2) * startX + 
                                              2 * (1 - easedProgress) * easedProgress * controlX + 
                                              Math.pow(easedProgress, 2) * endX;
                                              
                                    const y = Math.pow(1 - easedProgress, 2) * startY + 
                                              2 * (1 - easedProgress) * easedProgress * controlY + 
                                              Math.pow(easedProgress, 2) * endY;
                                    
                                    // Set position and scale down as it approaches cart
                                    flyingImg.style.left = `${x - flyingImg.offsetWidth / 2}px`;
                                    flyingImg.style.top = `${y - flyingImg.offsetHeight / 2}px`;
                                    flyingImg.style.transform = `scale(${1 - (easedProgress * 0.7)})`;
                                    flyingImg.style.opacity = `${1 - easedProgress}`;
                                    
                                    requestAnimationFrame(animate);
                                };
                                
                                requestAnimationFrame(animate);
                            };
                            
                            // Start animation after a tiny delay
                            setTimeout(animateFlight, 50);
                        }
                    }
                    
                    // Log for debugging
                    console.log("Original HTML to restore:", originalHTML);
                    
                    // Restore button after delay
                    setTimeout(() => {
                        // Restore original button content with smooth transition
                        submitButton.classList.remove('added-to-cart');
                        
                        // For product list button
                        if (form.closest('.product-actions')) {
                            submitButton.innerHTML = '<i class="bi bi-cart-plus"></i>';
                        } 
                        // For detail page button
                        else if (originalHTML.includes('Add to Cart')) {
                            submitButton.innerHTML = '<i class="bi bi-cart-plus me-2"></i>Add to Cart';
                        }
                        // Fallback to whatever we captured originally
                        else {
                            submitButton.innerHTML = originalHTML;
                        }
                        
                        submitButton.disabled = false;
                    }, 1500);
                } else {
                    showNotification('Error adding item to cart', 'error');
                    // Restore original button state in case of error
                    if (form.closest('.product-actions')) {
                        submitButton.innerHTML = '<i class="bi bi-cart-plus"></i>';
                    } else if (originalHTML.includes('Add to Cart')) {
                        submitButton.innerHTML = '<i class="bi bi-cart-plus me-2"></i>Add to Cart';
                    } else {
                        submitButton.innerHTML = originalHTML;
                    }
                    submitButton.disabled = false;
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('Error adding item to cart', 'error');
                // Restore original button state in case of error
                if (form.closest('.product-actions')) {
                    submitButton.innerHTML = '<i class="bi bi-cart-plus"></i>';
                } else if (originalHTML.includes('Add to Cart')) {
                    submitButton.innerHTML = '<i class="bi bi-cart-plus me-2"></i>Add to Cart';
                } else {
                    submitButton.innerHTML = originalHTML;
                }
                submitButton.disabled = false;
            });
        });
    });
    
    // Enhanced quantity input handling
    const quantityInputs = document.querySelectorAll('input[name="quantity"]');
    quantityInputs.forEach(input => {
        input.addEventListener('change', function() {
            const form = this.closest('form');
            if (form && form.action.includes('update-cart')) {
                // Auto-submit form when quantity changes
                setTimeout(() => {
                    form.submit();
                }, 500);
            }
        });
    });
});

function updateCartCount(showAnimation = false) {
    fetch('/store/cart-count/', {
        method: 'GET',
        headers: {
            'X-Requested-With': 'XMLHttpRequest',
            'X-CSRFToken': getCookie('csrftoken')
        }
    })
    .then(response => response.json())
    .then(data => {
        const cartCountElement = document.getElementById('cart-count');
        if (cartCountElement) {
            const oldCount = parseInt(cartCountElement.textContent) || 0;
            const newCount = data.count || 0;
            
            // Update the count immediately
            cartCountElement.textContent = newCount;
            
            // Only show animation if requested (when adding to cart) and count increased
            if (showAnimation && newCount > oldCount) {
                const difference = newCount - oldCount;
                const incrementElement = document.createElement('div');
                incrementElement.className = 'count-increment';
                incrementElement.textContent = '+' + difference;
                incrementElement.style.cssText = `
                    position: absolute;
                    top: -5px;
                    right: -10px;
                    color: #ff6a00;
                    font-weight: bold;
                    font-size: 1.2rem;
                    background: rgba(255, 255, 255, 0.9);
                    border-radius: 50%;
                    width: 30px;
                    height: 30px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                    opacity: 0;
                    transform: scale(0.5);
                    animation: incrementPopAndFade 1.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
                    z-index: 100;
                `;
                
                // Add the increment element
                cartCountElement.parentElement.style.position = 'relative';
                cartCountElement.parentElement.appendChild(incrementElement);
                
                // Play shake animation on cart icon
                const cartNav = document.querySelector('.cart-nav');
                if (cartNav) {
                    cartNav.classList.add('cart-shake');
                    setTimeout(() => {
                        cartNav.classList.remove('cart-shake');
                    }, 500);
                }
                
                // Remove increment element after animation
                setTimeout(() => {
                    incrementElement.remove();
                }, 1500);
                
                // Add pulse class to the count only if showing animation
                cartCountElement.classList.add('cart-pulse');
                setTimeout(() => {
                    cartCountElement.classList.remove('cart-pulse');
                }, 700);
            }
        }
    })
    .catch(error => {
        console.error('Error updating cart count:', error);
    });
}

function showNotification(message, type) {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.floating-notification');
    existingNotifications.forEach(n => n.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `floating-notification mt-5 ${type === 'success' ? 'notification-success' : 'notification-error'}`;
    
    // Create notification content
    notification.innerHTML = `
        <div class="notification-inner">
            <div class="notification-icon">
                <i class="bi bi-${type === 'success' ? 'check-circle-fill' : 'exclamation-triangle-fill'}"></i>
            </div>
            <div class="notification-content">
                <p class="notification-title">${type === 'success' ? 'Success!' : 'Error!'}</p>
                <p class="notification-message">${message}</p>
            </div>
            <button type="button" class="notification-close" aria-label="Close">
                <i class="bi bi-x"></i>
            </button>
        </div>
        <div class="notification-progress"></div>
    `;
    
    document.body.appendChild(notification);
    
    // Add close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.classList.add('notification-hiding');
        setTimeout(() => notification.remove(), 300);
    });
    
    // Add progress bar animation
    const progressBar = notification.querySelector('.notification-progress');
    progressBar.style.width = '100%';
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.classList.add('notification-hiding');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    @keyframes cartPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.8); box-shadow: 0 0 15px rgba(255,106,0,0.8); }
        100% { transform: scale(1); }
    }
    
    @keyframes cartShake {
        0% { transform: rotate(0); }
        20% { transform: rotate(15deg); }
        40% { transform: rotate(-15deg); }
        60% { transform: rotate(5deg); }
        80% { transform: rotate(-5deg); }
        100% { transform: rotate(0); }
    }
    
    @keyframes progressShrink {
        from { width: 100%; }
        to { width: 0%; }
    }
    
    @keyframes incrementPopAndFade {
        0% { opacity: 0; transform: scale(0.5); }
        20% { opacity: 1; transform: scale(1.2); }
        50% { opacity: 1; transform: scale(1); }
        80% { opacity: 0.8; transform: scale(1) translateY(-20px); }
        100% { opacity: 0; transform: scale(0.8) translateY(-40px); }
    }
    
    @keyframes confettiDrop {
        0% { 
            transform: translateY(0) rotate(0deg); 
            opacity: 1; 
        }
        100% { 
            transform: translateY(20px) rotate(360deg); 
            opacity: 0; 
        }
    }
    
    .cart-pulse {
        animation: cartPulse 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    
    .cart-shake {
        animation: cartShake 0.5s ease;
    }
    
    .floating-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 320px;
        max-width: 450px;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        backdrop-filter: blur(10px);
        overflow: hidden;
        animation: slideInRight 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        color: white;
    }
    
    .notification-hiding {
        animation: slideOutRight 0.3s ease-out forwards;
    }
    
    .notification-inner {
        display: flex;
        align-items: center;
        padding: 15px 20px;
        gap: 15px;
    }
    
    .notification-success {
        background: linear-gradient(135deg, #00b09b, #96c93d);
    }
    
    .notification-error {
        background: linear-gradient(135deg, #ff416c, #ff4b2b);
    }
    
    .notification-icon {
        width: 36px;
        height: 36px;
        min-width: 36px;
        border-radius: 50%;
        background: rgba(255,255,255,0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
    }
    
    .notification-content {
        flex-grow: 1;
    }
    
    .notification-title {
        font-weight: 700;
        font-size: 1rem;
        margin: 0 0 4px 0;
    }
    
    .notification-message {
        font-size: 0.9rem;
        opacity: 0.9;
        margin: 0;
        line-height: 1.4;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        opacity: 0.7;
        cursor: pointer;
        padding: 0;
        width: 28px;
        height: 28px;
        min-width: 28px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s;
    }
    
    .notification-close:hover {
        opacity: 1;
        background: rgba(255,255,255,0.2);
    }
    
    .notification-progress {
        height: 4px;
        background: rgba(255,255,255,0.3);
        width: 100%;
        animation: progressShrink 3s linear forwards;
    }
    
    .flying-item {
        position: fixed;
        width: 50px;
        height: 50px;
        background-size: cover;
        background-position: center;
        border-radius: 50%;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 9999;
        pointer-events: none;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        color: #666;
        background-color: white;
    }
    
    .action-btn.added-to-cart {
        background: linear-gradient(135deg, #00b09b, #96c93d) !important;
        color: white;
        transform: scale(1.1);
        box-shadow: 0 5px 15px rgba(0, 176, 155, 0.4);
        position: relative;
        overflow: visible !important;
    }
    
    .button-success-content {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
    }
    
    .confetti-container {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 2;
    }
    
    #cart-count {
        transition: transform 0.3s ease;
        display: inline-block;
        min-width: 18px;
        text-align: center;
    }
    
    .count-increment {
        z-index: 1000;
        pointer-events: none;
        font-weight: bold;
        text-shadow: 0 1px 3px rgba(0,0,0,0.2);
    }
`;
document.head.appendChild(style);

// Quantity input validation
document.addEventListener('input', function(e) {
    if (e.target.type === 'number' && e.target.name === 'quantity') {
        const value = parseInt(e.target.value);
        if (value < 1) {
            e.target.value = 1;
        }
    }
});