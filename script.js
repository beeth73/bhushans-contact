// ============================================
// Full CRUD, Search, Drag-Drop, localStorage
// ============================================

// --- AVATAR COLORS ARRAY ---
// Complete array of colors for consistent avatar backgrounds
const AVATAR_COLORS = [
    '#DB4437', // Red
    '#E91E63', // Pink
    '#9C27B0', // Purple
    '#673AB7', // Deep Purple
    '#3F51B5', // Indigo
    '#2196F3', // Blue
    '#03A9F4', // Light Blue
    '#00BCD4', // Cyan
    '#009688', // Teal
    '#4CAF50', // Green
    '#8BC34A', // Light Green
    '#CDDC39', // Lime
    '#FFC107', // Amber
    '#FF9800', // Orange
    '#FF5722', // Deep Orange
    '#795548', // Brown
    '#9E9E9E', // Grey
    '#607D8B'  // Blue Grey
];

// --- STATE MANAGEMENT ---
let contacts = JSON.parse(localStorage.getItem('google_contacts_app')) || [];
let editingId = null; // Track which contact is being edited
let draggedId = null; // Track dragged contact ID

// --- DOM ELEMENTS ---
const contactForm = document.getElementById('contactForm');
const nameInput = document.getElementById('nameInput');
const emailInput = document.getElementById('emailInput');
const phoneInput = document.getElementById('phoneInput');
const editIdInput = document.getElementById('editId');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const contactsList = document.getElementById('contactsList');
const searchInput = document.getElementById('searchInput');
const emptyState = document.getElementById('emptyState');

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Get consistent color based on contact name hash
 * @param {string} name - Contact name
 * @returns {string} Hex color from AVATAR_COLORS array
 */
function getAvatarColor(name) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        const char = name.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    const colorIndex = Math.abs(hash) % AVATAR_COLORS.length;
    return AVATAR_COLORS[colorIndex];
}

/**
 * Save contacts to localStorage
 */
function saveToLocalStorage() {
    localStorage.setItem('google_contacts_app', JSON.stringify(contacts));
}

/**
 * Format phone number for display (basic)
 * @param {string} phone - Phone number
 * @returns {string} Formatted phone
 */
function formatPhone(phone) {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
        return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
}

// ============================================
// RENDER FUNCTION
// ============================================

/**
 * Render contacts list with search filter
 * @param {string} searchText - Text to filter by
 */
function renderContacts(searchText = '') {
    // Filter contacts by name, email, or phone
    const filtered = contacts.filter(contact => {
        const name = contact.name.toLowerCase();
        const email = contact.email.toLowerCase();
        const phone = contact.phone.toLowerCase();
        const search = searchText.toLowerCase();
        
        return name.includes(search) || email.includes(search) || phone.includes(search);
    });

    // Clear list
    contactsList.innerHTML = '';

    // Show/hide empty state
    if (filtered.length === 0) {
        emptyState.style.display = 'flex';
        return;
    } else {
        emptyState.style.display = 'none';
    }

    // Render each contact
    filtered.forEach((contact, index) => {
        const contactDiv = document.createElement('div');
        contactDiv.className = 'contact-item';
        contactDiv.draggable = true;
        contactDiv.dataset.id = contact.id;
        contactDiv.style.animationDelay = `${index * 30}ms`;

        const initial = contact.name.charAt(0).toUpperCase();
        const avatarColor = getAvatarColor(contact.name);

        contactDiv.innerHTML = `
            <div class="avatar" style="background-color: ${avatarColor}">
                ${initial}
            </div>
            <div class="contact-info">
                <div class="contact-name">${escapeHtml(contact.name)}</div>
                <div class="contact-email">${escapeHtml(contact.email)}</div>
            </div>
            <div class="contact-phone">${escapeHtml(formatPhone(contact.phone))}</div>
            <div class="contact-actions">
                <button class="icon-btn edit-btn" title="Edit" data-id="${contact.id}">
                    <span class="material-icons">edit</span>
                </button>
                <button class="icon-btn delete-btn delete" title="Delete" data-id="${contact.id}">
                    <span class="material-icons">delete</span>
                </button>
            </div>
        `;

        // Drag and drop listeners
        contactDiv.addEventListener('dragstart', handleDragStart);
        contactDiv.addEventListener('dragover', handleDragOver);
        contactDiv.addEventListener('drop', handleDrop);
        contactDiv.addEventListener('dragend', handleDragEnd);
        contactDiv.addEventListener('dragleave', handleDragLeave);

        // Edit button
        contactDiv.querySelector('.edit-btn').addEventListener('click', () => {
            editContact(contact.id);
        });

        // Delete button
        contactDiv.querySelector('.delete-btn').addEventListener('click', () => {
            deleteContact(contact.id);
        });

        contactsList.appendChild(contactDiv);
    });
}

// ============================================
// FORM HANDLERS
// ============================================

/**
 * Handle form submission (Add or Update)
 */
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();

    // Validation
    if (!name || !email || !phone) {
        alert('Please fill in all fields');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Please enter a valid email');
        return;
    }

    if (editingId) {
        // UPDATE existing contact
        const contactIndex = contacts.findIndex(c => c.id === editingId);
        if (contactIndex !== -1) {
            contacts[contactIndex] = {
                id: editingId,
                name,
                email,
                phone
            };
        }
        resetForm();
    } else {
        // ADD new contact
        const newContact = {
            id: Date.now().toString(),
            name,
            email,
            phone
        };
        contacts.unshift(newContact); // Add to beginning
    }

    saveToLocalStorage();
    renderContacts(searchInput.value);
    contactForm.reset();
    nameInput.focus();
});

/**
 * Edit a contact by ID
 * @param {string} id - Contact ID
 */
function editContact(id) {
    const contact = contacts.find(c => c.id === id);
    if (!contact) return;

    // Populate form
    nameInput.value = contact.name;
    emailInput.value = contact.email;
    phoneInput.value = contact.phone;
    editingId = id;

    // Update form UI
    submitBtn.textContent = 'Update';
    cancelBtn.style.display = 'block';

    // Scroll to form
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    nameInput.focus();
}

/**
 * Delete a contact by ID
 * @param {string} id - Contact ID
 */
function deleteContact(id) {
    if (confirm('Are you sure you want to delete this contact?')) {
        contacts = contacts.filter(c => c.id !== id);
        saveToLocalStorage();
        renderContacts(searchInput.value);
    }
}

/**
 * Reset form to Add mode
 */
function resetForm() {
    contactForm.reset();
    editingId = null;
    submitBtn.textContent = 'Add Contact';
    cancelBtn.style.display = 'none';
    nameInput.focus();
}

/**
 * Cancel button click
 */
cancelBtn.addEventListener('click', resetForm);

// ============================================
// SEARCH FUNCTIONALITY
// ============================================

searchInput.addEventListener('input', (e) => {
    renderContacts(e.target.value);
});

// ============================================
// DRAG AND DROP IMPLEMENTATION
// ============================================

/**
 * Handle drag start event
 */
function handleDragStart(e) {
    draggedId = e.currentTarget.dataset.id;
    e.currentTarget.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.currentTarget.innerHTML);
}

/**
 * Handle drag over event
 */
function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    const draggingItem = document.querySelector('.contact-item.dragging');
    const afterElement = getDragAfterElement(contactsList, e.clientY);
    
    if (afterElement == null) {
        contactsList.appendChild(draggingItem);
    } else {
        contactsList.insertBefore(draggingItem, afterElement);
    }
}

/**
 * Handle drag leave event
 */
function handleDragLeave(e) {
    // Optional: visual feedback
}

/**
 * Handle drop event
 */
function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();

    const targetItem = e.currentTarget;
    const targetId = targetItem.dataset.id;

    if (draggedId && draggedId !== targetId) {
        // Find indices
        const draggedIndex = contacts.findIndex(c => c.id === draggedId);
        const targetIndex = contacts.findIndex(c => c.id === targetId);

        if (draggedIndex !== -1 && targetIndex !== -1) {
            // Reorder array
            const [draggedContact] = contacts.splice(draggedIndex, 1);
            contacts.splice(targetIndex, 0, draggedContact);
            
            // Save and re-render
            saveToLocalStorage();
            renderContacts(searchInput.value);
        }
    }
}

/**
 * Handle drag end event
 */
function handleDragEnd(e) {
    e.currentTarget.classList.remove('dragging');
    draggedId = null;
}

/**
 * Get the element after which to insert dragged element
 * @param {HTMLElement} container - Container element
 * @param {number} y - Y coordinate
 * @returns {HTMLElement|null} Element to insert before
 */
function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.contact-item:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;

        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// ============================================
// UTILITY: HTML ESCAPE
// ============================================

/**
 * Escape HTML to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// ============================================
// INITIALIZATION
// ============================================

// Render contacts on page load
renderContacts();
nameInput.focus();