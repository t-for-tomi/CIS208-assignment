// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBN__GKIZB6rv3_QEYaqfM5C71BaMr1ufI",
  authDomain: "truth-ledger-by-t.firebaseapp.com",
  projectId: "truth-ledger-by-t",
  storageBucket: "truth-ledger-by-t.firebasestorage.app",
  messagingSenderId: "157008878194",
  appId: "1:157008878194:web:7b87e2969d6c358afc40eb",
  measurementId: "G-DRN18GHY42"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

document.addEventListener('DOMContentLoaded', function() {
    // Handle auth state changes
    auth.onAuthStateChanged(function(user) {
        updateNav(user);
    });

    // Update navigation based on login state
    function updateNav(user) {
        const navLinks = document.getElementById('navLinks');
        if (!navLinks) return;

        // Remove login/logout items first
        const items = navLinks.querySelectorAll('li');
        items.forEach(item => {
            if (item.textContent.includes('Login') || item.textContent.includes('Logout')) {
                item.remove();
            }
        });

        // Add appropriate item
        const li = document.createElement('li');
        if (user) {
            // Logged in
            const logoutBtn = document.createElement('a');
            logoutBtn.href = '#';
            logoutBtn.textContent = 'Logout';
            logoutBtn.addEventListener('click', async function(e) {
                e.preventDefault();
                try {
                    await auth.signOut();
                    alert('Logged out successfully!');
                    window.location.href = 'index.html';
                } catch (error) {
                    alert('Error logging out: ' + error.message);
                }
            });
            li.appendChild(logoutBtn);
        } else {
            // Logged out
            const loginLink = document.createElement('a');
            loginLink.href = 'login.html';
            loginLink.textContent = 'Login';
            li.appendChild(loginLink);
        }
        navLinks.appendChild(li);
    }

    // Google sign-in
    const googleLoginBtn = document.getElementById('googleLoginBtn');
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', async function(e) {
            e.preventDefault();
            try {
                const provider = new firebase.auth.GoogleAuthProvider();
                await auth.signInWithPopup(provider);
                alert('Logged in with Google successfully!');
                window.location.href = 'index.html';
            } catch (error) {
                alert('Error logging in with Google: ' + error.message);
            }
        });
    }

    // Show/hide password toggles
    const showLoginPasswordCheckbox = document.getElementById('showLoginPassword');
    const loginPasswordInput = document.getElementById('loginPassword');
    if (showLoginPasswordCheckbox && loginPasswordInput) {
        showLoginPasswordCheckbox.addEventListener('change', function() {
            loginPasswordInput.type = this.checked ? 'text' : 'password';
        });
    }

    const showRegPasswordCheckbox = document.getElementById('showRegPassword');
    const regPasswordInput = document.getElementById('regPassword');
    if (showRegPasswordCheckbox && regPasswordInput) {
        showRegPasswordCheckbox.addEventListener('change', function() {
            regPasswordInput.type = this.checked ? 'text' : 'password';
        });
    }

    const showRegConfirmPasswordCheckbox = document.getElementById('showRegConfirmPassword');
    const regConfirmPasswordInput = document.getElementById('regConfirmPassword');
    if (showRegConfirmPasswordCheckbox && regConfirmPasswordInput) {
        showRegConfirmPasswordCheckbox.addEventListener('change', function() {
            regConfirmPasswordInput.type = this.checked ? 'text' : 'password';
        });
    }

    // Registration form
    const registrationForm = document.getElementById('registrationForm');
    if (registrationForm) {
        registrationForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const name = document.getElementById('regName').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('regConfirmPassword').value;
            
            if (password !== confirmPassword) {
                alert('Passwords do not match!');
                return;
            }

            try {
                // Create user with Firebase Auth
                const userCredential = await auth.createUserWithEmailAndPassword(email, password);
                // Update user's display name
                await userCredential.user.updateProfile({
                    displayName: name
                });
                alert('Registration successful!');
                window.location.href = 'login.html';
            } catch (error) {
                alert('Error: ' + error.message);
            }
        });
    }

    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            try {
                await auth.signInWithEmailAndPassword(email, password);
                alert('Login successful!');
                window.location.href = 'index.html';
            } catch (error) {
                alert('Error: ' + error.message);
            }
        });
    }

    // Address form (still local since addresses don't need to be shared)
    const addressForm = document.getElementById('addressForm');
    const addressList = document.getElementById('addressList');
    
    if (addressForm && addressList) {
        addressForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const label = document.getElementById('addressLabel').value;
            const street = document.getElementById('street').value;
            const city = document.getElementById('city').value;
            const state = document.getElementById('state').value;
            const zipCode = document.getElementById('zipCode').value;
            const country = document.getElementById('country').value;
            
            const addressCard = document.createElement('div');
            addressCard.className = 'address-card';
            addressCard.innerHTML = `
                <h4>${label}</h4>
                <p>${street}</p>
                <p>${city}, ${state} ${zipCode}</p>
                <p>${country}</p>
            `;
            
            addressList.appendChild(addressCard);
            addressForm.reset();
        });
    }

    // Share form
    const shareForm = document.getElementById('shareForm');
    if (shareForm) {
        shareForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const title = document.getElementById('contentTitle').value;
            const type = document.getElementById('contentType').value;
            const body = document.getElementById('contentBody').value;
            
            const user = auth.currentUser;
            if (!user) {
                alert('Please log in to share a truth!');
                window.location.href = 'login.html';
                return;
            }
            
            try {
                // Add content to Firestore with user info
                await db.collection('content').add({
                    title,
                    type,
                    author: user.displayName || 'Anonymous',
                    userId: user.uid,
                    body,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
                alert('Your truth has been shared!');
                shareForm.reset();
                window.location.href = 'index.html';
            } catch (error) {
                alert('Error: ' + error.message);
            }
        });
    }

    // Home page content feed
    const contentFeed = document.getElementById('contentFeed');
    if (contentFeed) {
        loadContentFeed();
    }

    // Home page truth tables feed
    const truthTablesFeed = document.getElementById('truthTablesFeed');
    if (truthTablesFeed) {
        loadTruthTablesFeed();
    }

    async function loadTruthTablesFeed() {
        try {
            const snapshot = await db.collection('truthTables')
                .orderBy('createdAt', 'desc')
                .get();
            
            const tables = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                date: doc.data().createdAt ? doc.data().createdAt.toDate().toLocaleDateString() : 'Just now'
            }));
            renderTruthTablesFeed(tables);
        } catch (error) {
            console.error('Error loading truth tables:', error);
            renderTruthTablesFeed([]);
        }
    }

    function renderTruthTablesFeed(tables) {
        if (!truthTablesFeed) return;
        
        if (tables.length === 0) {
            truthTablesFeed.innerHTML = '<p style="color: var(--text-muted); text-align: center;">No truth tables saved yet.</p>';
            return;
        }

        truthTablesFeed.innerHTML = tables.map(table => `
            <div class="address-card">
                <h4>Reflection - ${table.date}</h4>
                <p style="margin-bottom: 0.5rem;"><strong>Your Perspective:</strong></p>
                <p style="margin-bottom: 1rem;">${table.yourPerspective}</p>
                <p style="margin-bottom: 0.5rem;"><strong>Their Perspective:</strong></p>
                <p style="margin-bottom: 1rem;">${table.theirPerspective}</p>
                <p style="margin-bottom: 0.5rem;"><strong>Common Ground:</strong></p>
                <p>${table.commonGround}</p>
            </div>
        `).join('');
    }

    async function loadContentFeed() {
        try {
            // Get content from Firestore, ordered by newest first
            const snapshot = await db.collection('content')
                .orderBy('createdAt', 'desc')
                .get();
            
            const contentItems = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                date: doc.data().createdAt ? doc.data().createdAt.toDate().toLocaleDateString() : 'Just now'
            }));
            renderContentFeed(contentItems);
        } catch (error) {
            console.error('Error loading content:', error);
            renderContentFeed([]);
        }
    }

    function renderContentFeed(content) {
        if (!contentFeed) return;
        
        if (content.length === 0) {
            contentFeed.innerHTML = '<p style="color: var(--text-muted); text-align: center;">No shares yet. Be the first to <a href="share.html" style="color: var(--primary-color);">share your truth</a>!</p>';
            return;
        }

        const currentUser = auth.currentUser;

        contentFeed.innerHTML = content.map(item => {
            const isOwner = currentUser && currentUser.uid === item.userId;
            return `
                <div class="address-card" id="content-${item.id}">
                    <h4>${item.title}</h4>
                    <p style="color: var(--primary-color); font-size: 0.875rem; margin-bottom: 0.5rem;">${item.type} • by ${item.author} • ${item.date}</p>
                    <p class="content-body" id="body-${item.id}">${item.body.replace(/\n/g, '<br>')}</p>
                    ${isOwner ? `
                        <div style="margin-top: 1rem; gap: 0.5rem; display: flex;">
                            <button class="btn btn-outline btn-sm edit-btn" data-id="${item.id}">Edit</button>
                            <button class="btn btn-danger btn-sm delete-btn" data-id="${item.id}">Delete</button>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');

        // Attach event listeners to edit/delete buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => editContent(btn.dataset.id));
        });
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => deleteContent(btn.dataset.id));
        });
    }

    async function editContent(id) {
        const docRef = db.collection('content').doc(id);
        const doc = await docRef.get();
        if (!doc.exists) return;

        const data = doc.data();
        const newBody = prompt('Edit your truth:', data.body);
        if (newBody && newBody.trim()) {
            try {
                await docRef.update({ body: newBody.trim() });
                alert('Updated successfully!');
                loadContentFeed();
            } catch (error) {
                alert('Error updating: ' + error.message);
            }
        }
    }

    async function deleteContent(id) {
        if (confirm('Are you sure you want to delete this?')) {
            try {
                await db.collection('content').doc(id).delete();
                alert('Deleted successfully!');
                loadContentFeed();
            } catch (error) {
                alert('Error deleting: ' + error.message);
            }
        }
    }

    // Truth Table page
    const saveTruthTableBtn = document.getElementById('saveTruthTable');
    const savedTruthTablesDiv = document.getElementById('savedTruthTables');
    if (saveTruthTableBtn && savedTruthTablesDiv) {
        loadTruthTables();

        saveTruthTableBtn.addEventListener('click', async function() {
            const user = auth.currentUser;
            if (!user) {
                alert('Please log in to save a truth table!');
                window.location.href = 'login.html';
                return;
            }

            const tableItem = {
                yourPerspective: document.getElementById('yourPerspective').value,
                yourFeelings: document.getElementById('yourFeelings').value,
                yourNeeds: document.getElementById('yourNeeds').value,
                theirPerspective: document.getElementById('theirPerspective').value,
                theirFeelings: document.getElementById('theirFeelings').value,
                theirNeeds: document.getElementById('theirNeeds').value,
                commonGround: document.getElementById('commonGround').value,
                agreements: document.getElementById('agreements').value,
                userId: user.uid,
                author: user.displayName || 'Anonymous',
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            try {
                await db.collection('truthTables').add(tableItem);
                loadTruthTables();
                if (truthTablesFeed) loadTruthTablesFeed();
                alert('Your truth table has been saved!');
            } catch (error) {
                alert('Error: ' + error.message);
            }
        });
    }

    async function loadTruthTables() {
        if (!savedTruthTablesDiv) return;
        
        try {
            const snapshot = await db.collection('truthTables')
                .orderBy('createdAt', 'desc')
                .get();
            
            const tables = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                date: doc.data().createdAt ? doc.data().createdAt.toDate().toLocaleDateString() : 'Just now'
            }));
            renderSavedTruthTables(tables);
        } catch (error) {
            console.error('Error loading truth tables:', error);
            renderSavedTruthTables([]);
        }
    }

    function renderSavedTruthTables(tables) {
        if (!savedTruthTablesDiv) return;
        
        if (tables.length === 0) {
            savedTruthTablesDiv.innerHTML = '';
            return;
        }

        savedTruthTablesDiv.innerHTML = '<h3 style="margin-top: 2rem;">Saved Truth Tables</h3>' + tables.map(table => `
            <div class="address-card">
                <h4>Reflection - ${table.date}</h4>
                <p style="margin-bottom: 0.5rem;"><strong>Your Perspective:</strong></p>
                <p style="margin-bottom: 1rem;">${table.yourPerspective}</p>
                <p style="margin-bottom: 0.5rem;"><strong>Common Ground:</strong></p>
                <p>${table.commonGround}</p>
            </div>
        `).join('');
    }
});
