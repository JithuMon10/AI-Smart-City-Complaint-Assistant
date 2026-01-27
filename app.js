/* ========================================
   CityPulse AI - Smart City Complaint Assistant
   JavaScript Functionality
   ======================================== */

// ========================================
// DOM Elements
// ========================================
const navbar = document.getElementById('navbar');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileMenu = document.getElementById('mobileMenu');
const complaintForm = document.getElementById('complaintForm');
const uploadZone = document.getElementById('uploadZone');
const imageUpload = document.getElementById('imageUpload');
const imagePreview = document.getElementById('imagePreview');
const trackInput = document.getElementById('trackInput');
const trackBtn = document.getElementById('trackBtn');
const successModal = document.getElementById('successModal');

// ========================================
// Navigation
// ========================================
// Navbar scroll effect
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
mobileMenuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
    mobileMenuBtn.classList.toggle('active');
});

// Close mobile menu on link click
document.querySelectorAll('.mobile-nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        mobileMenuBtn.classList.remove('active');
    });
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ========================================
// Animated Counters
// ========================================
function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start).toLocaleString();
        }
    }, 16);
}

// Intersection Observer for counters
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const target = parseInt(entry.target.getAttribute('data-target'));
            animateCounter(entry.target, target);
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('[data-target]').forEach(counter => {
    counterObserver.observe(counter);
});

// ========================================
// Form Multi-Step Navigation
// ========================================
let currentStep = 1;
const totalSteps = 4;

function goToStep(step) {
    // Validate before moving forward
    if (step > currentStep && !validateStep(currentStep)) {
        return;
    }
    
    // Hide all steps
    document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.progress-step').forEach(s => {
        s.classList.remove('active', 'completed');
    });
    
    // Show target step
    document.getElementById(`step${step}`).classList.add('active');
    
    // Update progress indicators
    for (let i = 1; i <= totalSteps; i++) {
        const progressStep = document.querySelector(`.progress-step[data-step="${i}"]`);
        if (i < step) {
            progressStep.classList.add('completed');
        } else if (i === step) {
            progressStep.classList.add('active');
        }
    }
    
    currentStep = step;
    
    // Update review section if going to step 4
    if (step === 4) {
        updateReviewSection();
    }
}

function validateStep(step) {
    if (step === 1) {
        const category = document.getElementById('category').value;
        const title = document.getElementById('title').value;
        const description = document.getElementById('description').value;
        
        if (!category) {
            showToast('Please select a category', 'warning');
            return false;
        }
        if (!title.trim()) {
            showToast('Please enter a title', 'warning');
            document.getElementById('title').focus();
            return false;
        }
        if (!description.trim()) {
            showToast('Please enter a description', 'warning');
            document.getElementById('description').focus();
            return false;
        }
    }
    
    if (step === 2) {
        const address = document.getElementById('address').value;
        if (!address.trim()) {
            showToast('Please enter the location', 'warning');
            document.getElementById('address').focus();
            return false;
        }
    }
    
    return true;
}

// Next/Prev button handlers
document.querySelectorAll('.form-next').forEach(btn => {
    btn.addEventListener('click', () => {
        const nextStep = parseInt(btn.getAttribute('data-next'));
        goToStep(nextStep);
    });
});

document.querySelectorAll('.form-prev').forEach(btn => {
    btn.addEventListener('click', () => {
        const prevStep = parseInt(btn.getAttribute('data-prev'));
        goToStep(prevStep);
    });
});

// ========================================
// Category Selection
// ========================================
const categoryBtns = document.querySelectorAll('.cat-btn');
const categoryInput = document.getElementById('category');

categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        categoryBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        categoryInput.value = btn.getAttribute('data-value');
    });
});

// Category card click handler
document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
        const category = card.getAttribute('data-category');
        // Scroll to report section
        document.getElementById('report').scrollIntoView({ behavior: 'smooth' });
        
        // Select the category
        setTimeout(() => {
            categoryBtns.forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-value') === category) {
                    btn.classList.add('active');
                    categoryInput.value = category;
                }
            });
        }, 500);
    });
});

// ========================================
// Image Upload
// ========================================
let uploadedImages = [];

uploadZone.addEventListener('click', () => {
    imageUpload.click();
});

uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('dragover');
});

uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('dragover');
});

uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('dragover');
    handleFiles(e.dataTransfer.files);
});

imageUpload.addEventListener('change', (e) => {
    handleFiles(e.target.files);
});

function handleFiles(files) {
    if (uploadedImages.length + files.length > 5) {
        showToast('Maximum 5 images allowed', 'warning');
        return;
    }
    
    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) {
            showToast('Please upload only images', 'warning');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) {
            showToast('Image size should be less than 5MB', 'warning');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            uploadedImages.push({
                name: file.name,
                data: e.target.result
            });
            updateImagePreview();
            simulateAIAnalysis();
        };
        reader.readAsDataURL(file);
    });
}

function updateImagePreview() {
    imagePreview.innerHTML = uploadedImages.map((img, index) => `
        <div class="preview-item">
            <img src="${img.data}" alt="${img.name}">
            <button class="preview-remove" onclick="removeImage(${index})">×</button>
        </div>
    `).join('');
}

function removeImage(index) {
    uploadedImages.splice(index, 1);
    updateImagePreview();
}

// Make removeImage available globally
window.removeImage = removeImage;

function simulateAIAnalysis() {
    const aiStatus = document.querySelector('.ai-status');
    aiStatus.textContent = 'Analyzing...';
    aiStatus.style.background = 'rgba(0, 212, 255, 0.2)';
    aiStatus.style.color = '#00d4ff';
    
    setTimeout(() => {
        aiStatus.textContent = 'Analysis Complete';
        aiStatus.style.background = 'rgba(16, 185, 129, 0.2)';
        aiStatus.style.color = '#10b981';
        
        showToast('AI detected: Issue categorized successfully!', 'success');
    }, 1500);
}

// ========================================
// Form Submission
// ========================================
complaintForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const consent = document.getElementById('consent').checked;
    if (!consent) {
        showToast('Please accept the consent checkbox', 'warning');
        return;
    }
    
    // Generate complaint ID
    const complaintId = 'CMP-' + (15851 + Math.floor(Math.random() * 100));
    document.getElementById('newComplaintId').textContent = complaintId;
    
    // Save to local storage
    saveComplaint(complaintId);
    
    // Show success modal
    successModal.classList.add('active');
    
    // Reset form
    complaintForm.reset();
    categoryBtns.forEach(b => b.classList.remove('active'));
    uploadedImages = [];
    updateImagePreview();
    goToStep(1);
});

function saveComplaint(id) {
    const complaint = {
        id: id,
        category: document.getElementById('category').value,
        title: document.getElementById('title').value,
        description: document.getElementById('description').value,
        address: document.getElementById('address').value,
        landmark: document.getElementById('landmark').value,
        pincode: document.getElementById('pincode').value,
        urgency: document.querySelector('input[name="urgency"]:checked')?.value || 'medium',
        images: uploadedImages.length,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        status: 'pending'
    };
    
    let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    complaints.unshift(complaint);
    localStorage.setItem('complaints', JSON.stringify(complaints));
}

function updateReviewSection() {
    const categoryNames = {
        'garbage': '🗑️ Garbage & Waste',
        'roads': '🚧 Road Damage',
        'water': '💧 Water Supply',
        'lights': '💡 Street Lights',
        'traffic': '🚦 Traffic & Signals',
        'safety': '🛡️ Public Safety'
    };
    
    const urgencyNames = {
        'low': 'Low',
        'medium': 'Medium',
        'high': 'High',
        'critical': 'Critical'
    };
    
    document.getElementById('reviewCategory').textContent = 
        categoryNames[document.getElementById('category').value] || '-';
    document.getElementById('reviewTitle').textContent = 
        document.getElementById('title').value || '-';
    document.getElementById('reviewDescription').textContent = 
        document.getElementById('description').value || '-';
    
    const address = document.getElementById('address').value;
    const landmark = document.getElementById('landmark').value;
    document.getElementById('reviewLocation').textContent = 
        landmark ? `${address} (Near ${landmark})` : address || '-';
    
    const urgency = document.querySelector('input[name="urgency"]:checked')?.value;
    document.getElementById('reviewUrgency').textContent = urgencyNames[urgency] || 'Medium';
    document.getElementById('reviewImages').textContent = 
        uploadedImages.length ? `${uploadedImages.length} image(s) attached` : 'No images';
}

// ========================================
// Modal
// ========================================
function closeModal() {
    successModal.classList.remove('active');
}

window.closeModal = closeModal;

// Close modal on backdrop click
successModal.addEventListener('click', (e) => {
    if (e.target === successModal) {
        closeModal();
    }
});

// Close modal on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && successModal.classList.contains('active')) {
        closeModal();
    }
});

// ========================================
// Tracking
// ========================================
trackBtn.addEventListener('click', searchComplaint);
trackInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchComplaint();
    }
});

function searchComplaint() {
    const query = trackInput.value.trim().toUpperCase();
    
    if (!query) {
        showToast('Please enter a complaint ID', 'warning');
        return;
    }
    
    // Check local storage for user's complaints
    const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    const found = complaints.find(c => c.id.toUpperCase() === query);
    
    if (found) {
        showToast(`Found complaint: ${found.title}`, 'success');
        // Could add logic to highlight/scroll to the complaint
    } else if (query.includes('CMP-158')) {
        showToast('Showing demo complaints', 'info');
    } else {
        showToast('Complaint not found. Try: CMP-15847', 'info');
    }
}

// ========================================
// Toast Notifications
// ========================================
function showToast(message, type = 'info') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icons = {
        success: '✓',
        warning: '⚠',
        error: '✕',
        info: 'ℹ'
    };
    
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <span class="toast-message">${message}</span>
    `;
    
    // Add toast styles dynamically
    if (!document.getElementById('toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
            .toast {
                position: fixed;
                bottom: 30px;
                left: 50%;
                transform: translateX(-50%) translateY(100px);
                padding: 12px 24px;
                background: rgba(20, 20, 35, 0.95);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                display: flex;
                align-items: center;
                gap: 12px;
                z-index: 3000;
                backdrop-filter: blur(20px);
                box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
                animation: toastIn 0.4s ease forwards;
            }
            
            .toast.hiding {
                animation: toastOut 0.3s ease forwards;
            }
            
            @keyframes toastIn {
                to { transform: translateX(-50%) translateY(0); }
            }
            
            @keyframes toastOut {
                to { transform: translateX(-50%) translateY(100px); opacity: 0; }
            }
            
            .toast-icon {
                width: 24px;
                height: 24px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                font-weight: bold;
            }
            
            .toast-success .toast-icon {
                background: rgba(16, 185, 129, 0.2);
                color: #10b981;
            }
            
            .toast-warning .toast-icon {
                background: rgba(245, 158, 11, 0.2);
                color: #f59e0b;
            }
            
            .toast-error .toast-icon {
                background: rgba(239, 68, 68, 0.2);
                color: #ef4444;
            }
            
            .toast-info .toast-icon {
                background: rgba(0, 212, 255, 0.2);
                color: #00d4ff;
            }
            
            .toast-message {
                font-size: 0.95rem;
                color: #fff;
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ========================================
// Scroll Animations
// ========================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            scrollObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

// Add scroll animation classes
document.querySelectorAll('.category-card, .process-step, .stat-card, .complaint-card').forEach(el => {
    el.classList.add('scroll-animate');
    scrollObserver.observe(el);
});

// Add scroll animation styles
const scrollAnimStyles = document.createElement('style');
scrollAnimStyles.textContent = `
    .scroll-animate {
        opacity: 0;
        transform: translateY(30px);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }
    
    .scroll-animate.visible {
        opacity: 1;
        transform: translateY(0);
    }
    
    .category-card.scroll-animate:nth-child(1) { transition-delay: 0s; }
    .category-card.scroll-animate:nth-child(2) { transition-delay: 0.1s; }
    .category-card.scroll-animate:nth-child(3) { transition-delay: 0.2s; }
    .category-card.scroll-animate:nth-child(4) { transition-delay: 0.3s; }
    .category-card.scroll-animate:nth-child(5) { transition-delay: 0.4s; }
    .category-card.scroll-animate:nth-child(6) { transition-delay: 0.5s; }
`;
document.head.appendChild(scrollAnimStyles);

// ========================================
// Hero Phone Chat Animation
// ========================================
function animateChat() {
    const chatBubbles = document.querySelectorAll('.chat-bubble');
    chatBubbles.forEach((bubble, index) => {
        bubble.style.opacity = '0';
        bubble.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            bubble.style.transition = 'all 0.5s ease';
            bubble.style.opacity = '1';
            bubble.style.transform = 'translateY(0)';
        }, index * 800);
    });
}

// Run chat animation on load
setTimeout(animateChat, 1000);

// ========================================
// Keyboard Navigation
// ========================================
document.addEventListener('keydown', (e) => {
    // Form navigation with arrow keys
    if (e.target.closest('.report-form')) {
        if (e.key === 'ArrowRight' && e.altKey) {
            const nextBtn = document.querySelector('.form-step.active .form-next');
            if (nextBtn) nextBtn.click();
        }
        if (e.key === 'ArrowLeft' && e.altKey) {
            const prevBtn = document.querySelector('.form-step.active .form-prev');
            if (prevBtn) prevBtn.click();
        }
    }
});

// ========================================
// Nav CTA Button
// ========================================
document.querySelector('.nav-cta')?.addEventListener('click', () => {
    document.getElementById('report').scrollIntoView({ behavior: 'smooth' });
});

// ========================================
// Initialize
// ========================================
console.log('🏙️ CityPulse AI - Smart City Complaint Assistant');
console.log('📱 Version 1.0 | Competition Edition');

// Preload animations
document.body.classList.add('loaded');
