// 🔹 Firebase Configuration - Replace with your config from console
const firebaseConfig = {
    apiKey: "AIzaSyAEI4xOMg-d4iMpw5AAQBDcwp7w1GaxaoU",
    authDomain: "campusride-a9c2f.firebaseapp.com",
    projectId: "campusride-a9c2f",
    storageBucket: "campusride-a9c2f.firebasestorage.app",
    messagingSenderId: "223831183073",
    appId: "1:223831183073:web:e3564c98b53495f1a9f1a0",
    measurementId: "G-GMQNWRKZ1N"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();


let currentUser = null;

// ================== AUTHENTICATION ================== //

function showLogin() {
    document.getElementById('login-form').style.display = 'block';
    document.getElementById('signup-form').style.display = 'none';
    clearErrors();
}

function showSignup() {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('signup-form').style.display = 'block';
    clearErrors();
}

function clearErrors() {
    const errorElements = ['auth-error', 'signup-error', 'post-error'];
    const successElements = ['signup-success', 'post-success'];
    
    errorElements.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.style.display = 'none';
    });
    
    successElements.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.style.display = 'none';
    });
}

function showError(elementId, message) {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            errorEl.style.display = 'none';
        }, 5000);
    }
}

function showSuccess(elementId, message) {
    const successEl = document.getElementById(elementId);
    if (successEl) {
        successEl.textContent = message;
        successEl.style.display = 'block';
        
        // Auto hide after 3 seconds
        setTimeout(() => {
            successEl.style.display = 'none';
        }, 3000);
    }
}

// 🔹 Enhanced Signup with better validation and error handling
function signupUser() {
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const studentId = document.getElementById('signup-student-id').value.trim();
    const department = document.getElementById('signup-department').value;
    const year = document.getElementById('signup-year').value;
    const phone = document.getElementById('signup-phone').value.trim();
    const password = document.getElementById('signup-password').value;

    clearErrors();

    // Enhanced validation
    if (!name || !email || !studentId || !department || !year || !phone || !password) {
        showError('signup-error', 'Please fill in all fields');
        return;
    }
    
    if (password.length < 6) {
        showError('signup-error', 'Password must be at least 6 characters long');
        return;
    }
    
    if (!email.includes('@')) {
        showError('signup-error', 'Please enter a valid email address');
        return;
    }

    // Show loading state
    const signupBtn = document.querySelector('#signup-form .btn');
    const originalText = signupBtn.innerHTML;
    signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
    signupBtn.disabled = true;

    auth.createUserWithEmailAndPassword(email, password)
        .then(userCredential => {
            // Save additional user data to Firestore
            return db.collection("users").doc(userCredential.user.uid).set({
                name,
                email,
                studentId,
                department,
                year,
                phone,
                totalRides: 0,
                rating: 5.0,
                points: 0,
                isVerified: false,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        })
        .then(() => {
            showSuccess('signup-success', 'Account created successfully! Please sign in.');
            
            // Clear form fields
            document.getElementById('signup-name').value = '';
            document.getElementById('signup-email').value = '';
            document.getElementById('signup-student-id').value = '';
            document.getElementById('signup-department').value = '';
            document.getElementById('signup-year').value = '';
            document.getElementById('signup-phone').value = '';
            document.getElementById('signup-password').value = '';
            
            setTimeout(showLogin, 2000);
        })
        .catch(error => {
            console.error('Signup error:', error);
            let errorMessage = error.message;
            
            // Provide user-friendly error messages
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'An account already exists with this email address';
            } else if (error.code === 'auth/weak-password') {
                errorMessage = 'Password should be at least 6 characters';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'Please enter a valid email address';
            }
            
            showError('signup-error', errorMessage);
        })
        .finally(() => {
            // Reset button state
            signupBtn.innerHTML = originalText;
            signupBtn.disabled = false;
        });
}

// 🔹 Enhanced Login with better error handling
function loginUser() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    clearErrors();

    if (!email || !password) {
        showError('auth-error', 'Please enter email and password');
        return;
    }

    // Show loading state
    const loginBtn = document.querySelector('#login-form .btn');
    const originalText = loginBtn.innerHTML;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';
    loginBtn.disabled = true;

    auth.signInWithEmailAndPassword(email, password)
        .then(userCredential => {
            currentUser = userCredential.user;
            console.log('User logged in successfully:', currentUser.email);
            showDashboard();
            loadProfile();
        })
        .catch(error => {
            console.error('Login error:', error);
            let errorMessage = error.message;
            
            // Provide user-friendly error messages
            if (error.code === 'auth/user-not-found') {
                errorMessage = 'No account found with this email address';
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = 'Incorrect password';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'Please enter a valid email address';
            }
            
            showError('auth-error', errorMessage);
        })
        .finally(() => {
            // Reset button state
            loginBtn.innerHTML = originalText;
            loginBtn.disabled = false;
        });
}

function logoutUser() {
    if (confirm('Are you sure you want to logout?')) {
        auth.signOut().then(() => {
            currentUser = null;
            console.log('User logged out successfully');
            document.getElementById('auth-section').style.display = 'block';
            document.getElementById('dashboard-section').style.display = 'none';
            showLogin();
        }).catch(error => {
            console.error('Logout error:', error);
            alert('Error logging out. Please try again.');
        });
    }
}

// ================== PROFILE MANAGEMENT ================== //

function loadProfile() {
    const user = auth.currentUser;
    if (!user) {
        console.log('No user logged in');
        return;
    }

    console.log('Loading profile for user:', user.uid);
    
    db.collection("users").doc(user.uid).get()
        .then(doc => {
            if (doc.exists) {
                const data = doc.data();
                console.log('Profile data loaded:', data);
                
                // Update profile display elements
                const profileNameElements = document.querySelectorAll('.profile-name, #profile-display-name');
                profileNameElements.forEach(el => {
                    if (el) el.textContent = data.name || user.email;
                });
                
                // Update greeting with user name
                const greetingEl = document.getElementById('greeting-text');
                if (greetingEl && data.name) {
                    const hour = new Date().getHours();
                    let greeting = 'Good morning';
                    if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
                    else if (hour >= 17) greeting = 'Good evening';
                    
                    greetingEl.textContent = `${greeting}, ${data.name.split(' ')[0]}!`;
                }
                
            } else {
                console.log('No profile document found, creating default profile');
                // Create default profile if doesn't exist
                createDefaultProfile(user);
                
                const profileNameElements = document.querySelectorAll('.profile-name, #profile-display-name');
                profileNameElements.forEach(el => {
                    if (el) el.textContent = user.email;
                });
            }
        })
        .catch(err => {
            console.error("Error loading profile:", err);
            
            // Fallback to email display
            const profileNameElements = document.querySelectorAll('.profile-name, #profile-display-name');
            profileNameElements.forEach(el => {
                if (el) el.textContent = user.email;
            });
        });
}

function createDefaultProfile(user) {
    db.collection("users").doc(user.uid).set({
        email: user.email,
        name: user.displayName || user.email,
        totalRides: 0,
        rating: 5.0,
        points: 0,
        isVerified: false,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        console.log('Default profile created');
    }).catch(error => {
        console.error('Error creating default profile:', error);
    });
}

// ================== DASHBOARD & UI MANAGEMENT ================== //

function showDashboard() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('dashboard-section').style.display = 'block';
    
    showHome();
    updateGreeting();
    loadRides(); // Load rides on dashboard show
}

function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = 'Good morning!';
    if (hour >= 12 && hour < 17) greeting = 'Good afternoon!';
    else if (hour >= 17) greeting = 'Good evening!';
    
    const greetingEl = document.getElementById('greeting-text');
    if (greetingEl) {
        greetingEl.textContent = greeting;
    }
}

function showHome() {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
        tab.style.display = 'none';
    });
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    document.querySelector('.nav-item').classList.add('active');
    
    // Show home sections
    const sectionsToShow = ['.search-section', '.recent-rides', '.suggestions-section', '.promo-banner'];
    sectionsToShow.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) element.style.display = 'block';
    });
}

function showTab(tabName) {
    console.log('Showing tab:', tabName);
    
    // Hide home sections
    const sectionsToHide = ['.search-section', '.recent-rides', '.suggestions-section', '.promo-banner'];
    sectionsToHide.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) element.style.display = 'none';
    });
    
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
        tab.style.display = 'none';
    });
    
    // Show selected tab
    const targetTab = document.getElementById(tabName + '-tab');
    if (targetTab) {
        targetTab.classList.add('active');
        targetTab.style.display = 'block';
    }
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    
    // Map tab names to nav indices
    const navMapping = {
        'rides': 1,
        'post': 2, 
        'profile': 3
    };
    
    const navIndex = navMapping[tabName];
    if (navIndex !== undefined) {
        const navItems = document.querySelectorAll('.nav-item');
        if (navItems[navIndex]) {
            navItems[navIndex].classList.add('active');
        }
    }
    
    // Load tab-specific content
    if (tabName === 'rides') {
        loadRides();
    } else if (tabName === 'profile') {
        loadProfile();
    }
}

// ================== RIDE MANAGEMENT ================== //

function postRide() {
    if (!currentUser) {
        showError('post-error', 'Please login to post a ride');
        return;
    }

    const from = document.getElementById('post-from').value.trim();
    const to = document.getElementById('post-to').value.trim();
    const datetime = document.getElementById('post-datetime').value;
    const type = document.getElementById('post-type').value;
    const seats = document.getElementById('post-seats').value;
    const cost = document.getElementById('post-cost').value;
    const notes = document.getElementById('post-notes').value.trim();

    clearErrors();

    // Validation
    if (!from || !to || !datetime || !type || !seats || !cost) {
        showError('post-error', 'Please fill in all required fields');
        return;
    }
    
    if (parseInt(seats) < 1 || parseInt(seats) > 8) {
        showError('post-error', 'Number of seats must be between 1 and 8');
        return;
    }
    
    if (parseInt(cost) < 0) {
        showError('post-error', 'Cost cannot be negative');
        return;
    }
    
    // Check if datetime is in the future
    const selectedDate = new Date(datetime);
    const now = new Date();
    if (selectedDate <= now) {
        showError('post-error', 'Please select a future date and time');
        return;
    }

    // Show loading state
    const postBtn = document.querySelector('#post-tab .btn');
    const originalText = postBtn.innerHTML;
    postBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Posting Ride...';
    postBtn.disabled = true;

    // Add ride to Firestore
    db.collection("rides").add({
        userId: currentUser.uid,
        userEmail: currentUser.email,
        from: from,
        to: to,
        datetime: datetime,
        type: type,
        seats: parseInt(seats),
        cost: parseInt(cost),
        notes: notes,
        status: 'active',
        participants: [],
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    })
    .then((docRef) => {
        console.log("Ride posted successfully with ID: ", docRef.id);
        showSuccess('post-success', 'Ride posted successfully!');
        
        // Clear form
        document.getElementById('post-from').value = '';
        document.getElementById('post-to').value = '';
        document.getElementById('post-datetime').value = '';
        document.getElementById('post-type').value = '';
        document.getElementById('post-seats').value = '';
        document.getElementById('post-cost').value = '';
        document.getElementById('post-notes').value = '';
        
        // Switch to rides tab to see the posted ride
        setTimeout(() => {
            showTab('rides');
        }, 2000);
    })
    .catch(err => {
        console.error("Error posting ride:", err);
        showError('post-error', 'Error posting ride. Please try again.');
    })
    .finally(() => {
        // Reset button state
        postBtn.innerHTML = originalText;
        postBtn.disabled = false;
    });
}

function loadRides() {
    const ridesList = document.getElementById('rides-list');
    if (!ridesList) {
        console.log('Rides list element not found');
        return;
    }

    console.log('Loading rides...');
    
    // Show loading state
    ridesList.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon"><i class="fas fa-spinner fa-spin"></i></div>
            <h3>Loading rides...</h3>
            <p>Please wait while we fetch available rides</p>
        </div>
    `;

    // Get current time for filtering future rides
    const now = new Date().toISOString();
    
    db.collection("rides")
        .where("status", "==", "active")
        .where("datetime", ">", now)
        .orderBy("datetime")
        .limit(20)
        .get()
        .then(snapshot => {
            console.log('Rides query completed, found:', snapshot.size, 'rides');
            
            if (snapshot.empty) {
                ridesList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">🚗</div>
                        <h3>No rides available</h3>
                        <p>Be the first to post a ride!</p>
                        <button class="btn" onclick="showTab('post')" style="margin-top: 15px; max-width: 200px;">
                            <i class="fas fa-plus"></i> Post a Ride
                        </button>
                    </div>
                `;
                return;
            }

            // Generate rides HTML
            const ridesHTML = snapshot.docs.map(doc => {
                const ride = doc.data();
                const rideDate = new Date(ride.datetime);
                const isMyRide = currentUser && ride.userId === currentUser.uid;
                
                return `
                    <div class="ride-card" data-ride-id="${doc.id}">
                        <div class="ride-header">
                            <span class="ride-type">${ride.type}</span>
                            <span class="ride-time">${formatDateTime(rideDate)}</span>
                        </div>
                        <div class="route">
                            <div class="route-point">
                                <div class="route-dot from-dot"></div>
                                <strong>${ride.from}</strong>
                            </div>
                            <div class="route-point">
                                <div class="route-dot to-dot"></div>
                                <strong>${ride.to}</strong>
                            </div>
                        </div>
                        <div class="ride-details">
                            <span><i class="fas fa-users"></i> ${ride.seats} seats</span>
                            <span><i class="fas fa-rupee-sign"></i> ₹${ride.cost}/person</span>
                            ${isMyRide ? '<span style="color: #22c55e;"><i class="fas fa-check-circle"></i> Your Ride</span>' : ''}
                        </div>
                        ${ride.notes ? `<p style="font-size: 14px; color: #888; margin: 10px 0; padding: 10px; background: rgba(255,255,255,0.05); border-radius: 8px;"><i class="fas fa-info-circle"></i> ${ride.notes}</p>` : ''}
                        <div class="ride-actions" style="margin-top: 15px;">
                            ${!isMyRide ? `
                                <button class="contact-btn" onclick="contactDriver('${doc.id}', '${ride.userEmail}')">
                                    <i class="fas fa-phone"></i> Contact Driver
                                </button>
                            ` : `
                                <button class="btn" onclick="cancelRide('${doc.id}')" style="background: #ef4444; max-width: 150px; margin: 0;">
                                    <i class="fas fa-times"></i> Cancel Ride
                                </button>
                            `}
                        </div>
                    </div>
                `;
            }).join('');

            ridesList.innerHTML = ridesHTML;
        })
        .catch(error => {
            console.error('Error loading rides:', error);
            ridesList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon" style="color: #ef4444;">⚠️</div>
                    <h3>Error loading rides</h3>
                    <p>Unable to fetch rides. Please check your connection and try again.</p>
                    <button class="btn" onclick="loadRides()" style="margin-top: 15px; max-width: 200px;">
                        <i class="fas fa-redo"></i> Try Again
                    </button>
                </div>
            `;
        });
}

function cancelRide(rideId) {
    if (!currentUser) {
        alert('Please login to cancel rides');
        return;
    }
    
    if (confirm('Are you sure you want to cancel this ride? This action cannot be undone.')) {
        db.collection("rides").doc(rideId).update({
            status: 'cancelled',
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        })
        .then(() => {
            console.log('Ride cancelled successfully');
            alert('Ride cancelled successfully');
            loadRides(); // Refresh the rides list
        })
        .catch(error => {
            console.error('Error cancelling ride:', error);
            alert('Error cancelling ride. Please try again.');
        });
    }
}

function contactDriver(rideId, driverEmail) {
    console.log('Contacting driver for ride:', rideId);
    
    // Get driver details
    db.collection("rides").doc(rideId).get()
        .then(doc => {
            if (doc.exists) {
                const ride = doc.data();
                
                // Get driver user details
                db.collection("users").doc(ride.userId).get()
                    .then(userDoc => {
                        if (userDoc.exists) {
                            const driver = userDoc.data();
                            
                            // Populate modal with driver details
                            document.getElementById('driver-name').textContent = driver.name || driver.email;
                            document.getElementById('driver-phone').textContent = driver.phone || 'Not provided';
                            document.getElementById('driver-email').textContent = driver.email;
                            
                            // Show modal
                            document.getElementById('contact-modal').style.display = 'block';
                        } else {
                            alert('Driver details not found');
                        }
                    });
            }
        })
        .catch(error => {
            console.error('Error getting driver details:', error);
            alert('Error getting driver details');
        });
}

function callDriver() {
    const phone = document.getElementById('driver-phone').textContent;
    if (phone && phone !== 'Not provided') {
        window.open(`tel:${phone}`);
    } else {
        alert('Phone number not available');
    }
    closeModal('contact-modal');
}

// ================== SEARCH FUNCTIONALITY ================== //

// Enhanced search with debouncing
let searchTimeout;
function handleSearch() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        const query = document.getElementById('destination-search').value.toLowerCase().trim();
        if (query.length > 2) {
            searchRides(query);
        }
    }, 300); // 300ms debounce
}

function searchRides(query) {
    console.log('Searching rides for:', query);
    showTab('rides');
    
    const ridesList = document.getElementById('rides-list');
    if (!ridesList) return;
    
    ridesList.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon"><i class="fas fa-spinner fa-spin"></i></div>
            <h3>Searching rides...</h3>
            <p>Finding rides matching "${query}"</p>
        </div>
    `;
    
    const now = new Date().toISOString();
    
    db.collection("rides")
        .where("status", "==", "active")
        .where("datetime", ">", now)
        .get()
        .then(snapshot => {
            // Filter results by search query (client-side filtering since Firestore has limitations)
            const matchingRides = snapshot.docs.filter(doc => {
                const ride = doc.data();
                return ride.from.toLowerCase().includes(query) ||
                       ride.to.toLowerCase().includes(query);
            });
            
            if (matchingRides.length === 0) {
                ridesList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">🔍</div>
                        <h3>No rides found</h3>
                        <p>No rides found for "${query}". Try a different search term.</p>
                        <button class="btn" onclick="loadRides()" style="margin-top: 15px; max-width: 200px;">
                            <i class="fas fa-list"></i> Show All Rides
                        </button>
                    </div>
                `;
                return;
            }
            
            const ridesHTML = matchingRides.map(doc => {
                const ride = doc.data();
                const rideDate = new Date(ride.datetime);
                const isMyRide = currentUser && ride.userId === currentUser.uid;
                
                return `
                    <div class="ride-card" data-ride-id="${doc.id}">
                        <div class="ride-header">
                            <span class="ride-type">${ride.type}</span>
                            <span class="ride-time">${formatDateTime(rideDate)}</span>
                        </div>
                        <div class="route">
                            <div class="route-point">
                                <div class="route-dot from-dot"></div>
                                <strong>${highlightSearchTerm(ride.from, query)}</strong>
                            </div>
                            <div class="route-point">
                                <div class="route-dot to-dot"></div>
                                <strong>${highlightSearchTerm(ride.to, query)}</strong>
                            </div>
                        </div>
                        <div class="ride-details">
                            <span><i class="fas fa-users"></i> ${ride.seats} seats</span>
                            <span><i class="fas fa-rupee-sign"></i> ₹${ride.cost}/person</span>
                            ${isMyRide ? '<span style="color: #22c55e;"><i class="fas fa-check-circle"></i> Your Ride</span>' : ''}
                        </div>
                        ${ride.notes ? `<p style="font-size: 14px; color: #888; margin: 10px 0; padding: 10px; background: rgba(255,255,255,0.05); border-radius: 8px;"><i class="fas fa-info-circle"></i> ${ride.notes}</p>` : ''}
                        <div class="ride-actions" style="margin-top: 15px;">
                            ${!isMyRide ? `
                                <button class="contact-btn" onclick="contactDriver('${doc.id}', '${ride.userEmail}')">
                                    <i class="fas fa-phone"></i> Contact Driver
                                </button>
                            ` : `
                                <button class="btn" onclick="cancelRide('${doc.id}')" style="background: #ef4444; max-width: 150px; margin: 0;">
                                    <i class="fas fa-times"></i> Cancel Ride
                                </button>
                            `}
                        </div>
                    </div>
                `;
            }).join('');
            
            ridesList.innerHTML = `
                <div style="margin-bottom: 20px; padding: 15px; background: rgba(34, 197, 94, 0.1); border-radius: 12px; border: 1px solid rgba(34, 197, 94, 0.2);">
                    <h3 style="color: #22c55e; margin-bottom: 5px;"><i class="fas fa-search"></i> Search Results</h3>
                    <p style="color: #888; font-size: 14px;">Found ${matchingRides.length} ride(s) matching "${query}"</p>
                </div>
                ${ridesHTML}
            `;
        })
        .catch(error => {
            console.error('Error searching rides:', error);
            ridesList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon" style="color: #ef4444;">⚠️</div>
                    <h3>Search Error</h3>
                    <p>Unable to search rides. Please try again.</p>
                    <button class="btn" onclick="loadRides()" style="margin-top: 15px; max-width: 200px;">
                        <i class="fas fa-redo"></i> Show All Rides
                    </button>
                </div>
            `;
        });
}

function highlightSearchTerm(text, searchTerm) {
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<span style="background-color: rgba(34, 197, 94, 0.3); padding: 2px 4px; border-radius: 4px;">$1</span>');
}

// ================== UTILITY FUNCTIONS ================== //

function formatDateTime(date) {
    const now = new Date();
    const diffTime = Math.abs(date - now);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const timeString = date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
    
    if (diffDays === 0) {
        return `Today, ${timeString}`;
    } else if (diffDays === 1) {
        return `Tomorrow, ${timeString}`;
    } else if (diffDays < 7) {
        return date.toLocaleDateString('en-IN', { weekday: 'short' }) + `, ${timeString}`;
    } else {
        return date.toLocaleDateString('en-IN') + ', ' + timeString;
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// ================== EVENT LISTENERS ================== //

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, setting up app...');
    
    // Set minimum datetime for ride posting
    const now = new Date();
    const isoString = now.toISOString().slice(0, 16);
    const datetimeInput = document.getElementById('post-datetime');
    if (datetimeInput) {
        datetimeInput.min = isoString;
    }
    
    // Setup search input with proper event listener
    const searchInput = document.getElementById('destination-search');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
        
        // Clear search on focus
        searchInput.addEventListener('focus', function() {
            if (this.value.length > 2) {
                // Show all rides when clearing search
                this.value = '';
                setTimeout(() => {
                    if (document.getElementById('rides-tab').classList.contains('active')) {
                        loadRides();
                    }
                }, 100);
            }
        });
    }
    
    // Firebase Auth State Observer
    auth.onAuthStateChanged(user => {
        if (user) {
            console.log('User is signed in:', user.email);
            currentUser = user;
            showDashboard();
        } else {
            console.log('No user signed in');
            currentUser = null;
            document.getElementById('auth-section').style.display = 'block';
            document.getElementById('dashboard-section').style.display = 'none';
            showLogin();
        }
    });
    
    // Close modals when clicking outside
    window.onclick = function(event) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    };
});



// Add this to your existing app.js file

// ================== STUDENT ID VERIFICATION ================== //

let cameraStream = null;
let capturedImage = null;

// Add this function to show verification modal
function showVerification() {
    const modal = document.getElementById('verification-modal');
    if (modal) {
        modal.style.display = 'block';
        initializeCamera();
    }
}

// Initialize camera for ID scanning
function initializeCamera() {
    const video = document.getElementById('camera-preview');
    
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'environment', // Use back camera if available
                width: { ideal: 1280 },
                height: { ideal: 720 }
            } 
        })
        .then(stream => {
            cameraStream = stream;
            video.srcObject = stream;
            video.style.display = 'block';
            document.getElementById('camera-placeholder').style.display = 'none';
        })
        .catch(error => {
            console.error('Error accessing camera:', error);
            showError('verification-error', 'Unable to access camera. Please check permissions.');
            document.getElementById('camera-placeholder').innerHTML = `
                <i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ef4444; margin-bottom: 16px;"></i>
                <p>Camera access denied or not available</p>
                <p style="font-size: 12px; color: #888;">Please allow camera permissions and try again</p>
            `;
        });
    } else {
        showError('verification-error', 'Camera not supported on this device.');
    }
}

// Capture student ID image
function captureStudentId() {
    const video = document.getElementById('camera-preview');
    const canvas = document.getElementById('capture-canvas');
    const context = canvas.getContext('2d');
    
    if (video.videoWidth === 0 || video.videoHeight === 0) {
        showError('verification-error', 'Camera not ready. Please wait a moment and try again.');
        return;
    }
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw current video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convert to blob
    canvas.toBlob(blob => {
        if (blob) {
            capturedImage = blob;
            showCapturePreview(canvas.toDataURL());
            
            // Show capture success
            showSuccess('verification-success', 'Student ID captured successfully!');
            
            // Enable upload button
            document.getElementById('upload-id-btn').disabled = false;
            document.getElementById('upload-id-btn').style.opacity = '1';
        }
    }, 'image/jpeg', 0.8);
}

// Show preview of captured image
function showCapturePreview(dataUrl) {
    const previewContainer = document.getElementById('capture-preview');
    previewContainer.innerHTML = `
        <div style="text-align: center; margin: 16px 0;">
            <img src="${dataUrl}" alt="Captured ID" style="max-width: 100%; border-radius: 8px; border: 2px solid var(--color-success);">
            <p style="color: var(--color-success); margin-top: 8px; font-size: 14px;">
                <i class="fas fa-check-circle"></i> Student ID captured successfully
            </p>
            <button class="btn" onclick="recaptureId()" style="background: var(--color-secondary); color: var(--color-text); margin-top: 8px;">
                <i class="fas fa-redo"></i> Retake Photo
            </button>
        </div>
    `;
}

// Recapture ID
function recaptureId() {
    capturedImage = null;
    document.getElementById('capture-preview').innerHTML = '';
    document.getElementById('upload-id-btn').disabled = true;
    document.getElementById('upload-id-btn').style.opacity = '0.5';
    clearErrors();
    
    // Show camera again
    const video = document.getElementById('camera-preview');
    video.style.display = 'block';
}

// Upload student ID to Firebase Storage
function uploadStudentId() {
    if (!capturedImage) {
        showError('verification-error', 'Please capture your student ID first.');
        return;
    }
    
    if (!currentUser) {
        showError('verification-error', 'Please login to upload verification.');
        return;
    }
    
    // Show loading state
    const uploadBtn = document.getElementById('upload-id-btn');
    const originalText = uploadBtn.innerHTML;
    uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
    uploadBtn.disabled = true;
    
    clearErrors();
    
    // Create a reference to Firebase Storage
    // Note: You'll need to add Firebase Storage to your project
    const storageRef = firebase.storage().ref();
    const idImageRef = storageRef.child(`student-ids/${currentUser.uid}/${Date.now()}_student_id.jpg`);
    
    // Upload the image
    idImageRef.put(capturedImage)
        .then(snapshot => {
            console.log('Student ID uploaded successfully');
            return snapshot.ref.getDownloadURL();
        })
        .then(downloadURL => {
            // Save verification data to Firestore
            return db.collection("users").doc(currentUser.uid).update({
                studentIdImageUrl: downloadURL,
                verificationStatus: 'pending',
                verificationSubmittedAt: firebase.firestore.FieldValue.serverTimestamp(),
                lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
            });
        })
        .then(() => {
            showSuccess('verification-success', 'Student ID uploaded successfully! Verification pending.');
            
            // Update UI to show verification status
            updateVerificationStatus('pending');
            
            // Close camera and modal after success
            setTimeout(() => {
                closeVerificationModal();
            }, 2000);
            
            // Refresh profile to show updated status
            loadProfile();
        })
        .catch(error => {
            console.error('Error uploading student ID:', error);
            let errorMessage = 'Failed to upload student ID. Please try again.';
            
            if (error.code === 'storage/unauthorized') {
                errorMessage = 'Upload permission denied. Please check your account.';
            } else if (error.code === 'storage/quota-exceeded') {
                errorMessage = 'Storage quota exceeded. Please contact support.';
            }
            
            showError('verification-error', errorMessage);
        })
        .finally(() => {
            // Reset button state
            uploadBtn.innerHTML = originalText;
            uploadBtn.disabled = false;
        });
}

// Update verification status in UI
function updateVerificationStatus(status) {
    const statusElement = document.getElementById('verification-status');
    if (statusElement) {
        let statusHTML = '';
        let statusClass = '';
        
        switch(status) {
            case 'verified':
                statusHTML = '<i class="fas fa-check-circle"></i> Verified';
                statusClass = 'status--success';
                break;
            case 'pending':
                statusHTML = '<i class="fas fa-clock"></i> Verification Pending';
                statusClass = 'status--warning';
                break;
            case 'rejected':
                statusHTML = '<i class="fas fa-times-circle"></i> Verification Failed';
                statusClass = 'status--error';
                break;
            default:
                statusHTML = '<i class="fas fa-exclamation-circle"></i> Not Verified';
                statusClass = 'status--info';
        }
        
        statusElement.innerHTML = statusHTML;
        statusElement.className = `status ${statusClass}`;
    }
}

// Close verification modal and cleanup
function closeVerificationModal() {
    const modal = document.getElementById('verification-modal');
    if (modal) {
        modal.style.display = 'none';
    }
    
    // Stop camera stream
    if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
    }
    
    // Reset states
    capturedImage = null;
    document.getElementById('capture-preview').innerHTML = '';
    document.getElementById('camera-preview').style.display = 'none';
    document.getElementById('camera-placeholder').style.display = 'block';
    document.getElementById('upload-id-btn').disabled = true;
    document.getElementById('upload-id-btn').style.opacity = '0.5';
    
    clearErrors();
}

// Load and display verification status
function loadVerificationStatus() {
    if (!currentUser) return;
    
    db.collection("users").doc(currentUser.uid).get()
        .then(doc => {
            if (doc.exists) {
                const data = doc.data();
                const status = data.verificationStatus || 'unverified';
                updateVerificationStatus(status);
                
                // Show/hide verification button based on status
                const verifyBtn = document.getElementById('verify-student-btn');
                if (verifyBtn) {
                    if (status === 'verified') {
                        verifyBtn.style.display = 'none';
                    } else {
                        verifyBtn.style.display = 'block';
                        if (status === 'pending') {
                            verifyBtn.innerHTML = '<i class="fas fa-clock"></i> Verification Pending';
                            verifyBtn.disabled = true;
                            verifyBtn.style.opacity = '0.6';
                        }
                    }
                }
            }
        })
        .catch(error => {
            console.error('Error loading verification status:', error);
        });
}

// Add event listeners for modal close
document.addEventListener('DOMContentLoaded', function() {
    // Close modal when clicking outside
    window.onclick = function(event) {
        const modal = document.getElementById('verification-modal');
        if (event.target === modal) {
            closeVerificationModal();
        }
    };
    
    // Load verification status when profile is loaded
    const originalLoadProfile = loadProfile;
    loadProfile = function() {
        originalLoadProfile();
        loadVerificationStatus();
    };
});

// Helper function for showing verification-specific errors
function showVerificationError(message) {
    showError('verification-error', message);
}

// Helper function for showing verification-specific success messages
function showVerificationSuccess(message) {
    showSuccess('verification-success', message);
}

// ================== OCR AND STUDENT ID PROCESSING ================== //

// OCR Configuration - Using Tesseract.js for client-side OCR
// Add this script tag to your HTML head: <script src="https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/4.1.1/tesseract.min.js"></script>

let ocrWorker = null;

// Initialize OCR Worker
async function initializeOCR() {
    try {
        if (!ocrWorker) {
            ocrWorker = await Tesseract.createWorker();
            await ocrWorker.loadLanguage('eng');
            await ocrWorker.initialize('eng');
            await ocrWorker.setParameters({
                tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 -/:.',
            });
            console.log('OCR Worker initialized successfully');
        }
        return ocrWorker;
    } catch (error) {
        console.error('Error initializing OCR:', error);
        throw error;
    }
}

// Extract text from image using OCR
async function extractTextFromImage(imageBlob) {
    try {
        showVerificationProgress('Processing image...', 30);
        
        const worker = await initializeOCR();
        const { data: { text } } = await worker.recognize(imageBlob);
        
        console.log('Raw OCR text:', text);
        return text;
    } catch (error) {
        console.error('Error extracting text from image:', error);
        throw new Error('Failed to process image. Please ensure the ID is clear and well-lit.');
    }
}

// Parse student information from OCR text
function parseStudentInfo(ocrText) {
    const studentInfo = {
        name: '',
        studentId: '',
        rollNumber: '',
        year: '',
        department: '',
        college: '',
        extractedText: ocrText
    };

    // Common patterns for different student ID formats
    const patterns = {
        // Name patterns - usually after "Name:" or similar
        name: [
            /(?:Name|Student Name|Full Name)\s*:?\s*([A-Za-z\s]+)/i,
            /^([A-Z][a-z]+ [A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/m,
            /Name\s*([A-Z][a-z\s]+)/i
        ],
        
        // Student ID patterns
        studentId: [
            /(?:Student ID|ID No|Registration No|Reg No)\s*:?\s*([A-Z0-9\-]+)/i,
            /ID\s*:?\s*([A-Z0-9\-]{6,15})/i,
            /(?:Roll|ID)\s*(?:No|Number)?\s*:?\s*([A-Z0-9\-]{6,15})/i
        ],
        
        // Roll number patterns
        rollNumber: [
            /(?:Roll No|Roll Number|Roll)\s*:?\s*([A-Z0-9\-]+)/i,
            /Roll\s*([A-Z0-9\-]{6,15})/i,
            /(?:Enroll|Enrollment)\s*(?:No|Number)?\s*:?\s*([A-Z0-9\-]+)/i
        ],
        
        // Year patterns
        year: [
            /(?:Year|Class|Semester)\s*:?\s*([1-4]|First|Second|Third|Fourth|I|II|III|IV)/i,
            /([1-4])(?:st|nd|rd|th)?\s*Year/i,
            /Class\s*([1-4IVX]+)/i
        ],
        
        // Department patterns
        department: [
            /(?:Department|Dept|Branch)\s*:?\s*([A-Z]{2,4}|Computer Science|Electronics|Mechanical|Civil|Information Technology)/i,
            /(CSE|ECE|ME|CE|IT|CS|EEE|ETC|EXTC)/,
            /(?:Computer Science|Electronics|Mechanical|Civil|Information Technology)/i
        ],
        
        // College patterns
        college: [
            /(?:College|Institute|University)\s*:?\s*([A-Za-z\s]+(?:College|Institute|University))/i,
            /(IIT|NIT|BITS|VIT|SRM|Amity|Manipal)[A-Za-z\s]*/i,
            /([A-Z][a-z]+\s*(?:College|Institute|University))/i
        ]
    };

    // Extract information using patterns
    for (const [field, fieldPatterns] of Object.entries(patterns)) {
        for (const pattern of fieldPatterns) {
            const match = ocrText.match(pattern);
            if (match && match[1]) {
                let value = match[1].trim();
                
                // Clean up the extracted value
                if (field === 'name') {
                    value = value.replace(/[^A-Za-z\s]/g, '').trim();
                    // Ensure it's a proper name (at least 2 words, reasonable length)
                    if (value.split(' ').length >= 2 && value.length > 3 && value.length < 50) {
                        studentInfo[field] = value;
                    }
                } else if (field === 'year') {
                    // Convert year to number format
                    if (value.match(/1|First|I/i)) value = '1';
                    else if (value.match(/2|Second|II/i)) value = '2';
                    else if (value.match(/3|Third|III/i)) value = '3';
                    else if (value.match(/4|Fourth|IV/i)) value = '4';
                    
                    if (['1', '2', '3', '4'].includes(value)) {
                        studentInfo[field] = value;
                    }
                } else if (field === 'department') {
                    // Standardize department names
                    const deptMap = {
                        'computer science': 'CSE',
                        'electronics': 'ECE',
                        'mechanical': 'ME',
                        'civil': 'CE',
                        'information technology': 'IT'
                    };
                    
                    const normalized = value.toLowerCase();
                    studentInfo[field] = deptMap[normalized] || value.toUpperCase();
                } else {
                    studentInfo[field] = value;
                }
                
                break; // Use first successful match
            }
        }
    }

    // Validate extracted information
    const confidence = calculateExtractionConfidence(studentInfo);
    studentInfo.extractionConfidence = confidence;
    
    console.log('Parsed student info:', studentInfo);
    return studentInfo;
}

// Calculate confidence score for extraction
function calculateExtractionConfidence(studentInfo) {
    let score = 0;
    let maxScore = 6;
    
    if (studentInfo.name && studentInfo.name.length > 3) score += 2;
    if (studentInfo.studentId && studentInfo.studentId.length >= 6) score += 2;
    if (studentInfo.rollNumber && studentInfo.rollNumber.length >= 6) score += 1;
    if (studentInfo.year && ['1', '2', '3', '4'].includes(studentInfo.year)) score += 0.5;
    if (studentInfo.department && studentInfo.department.length >= 2) score += 0.5;
    if (studentInfo.college && studentInfo.college.length > 5) score += 1;
    
    return Math.round((score / maxScore) * 100);
}

// Show verification progress
function showVerificationProgress(message, percentage) {
    const progressContainer = document.getElementById('verification-progress');
    if (progressContainer) {
        progressContainer.style.display = 'block';
        progressContainer.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <div style="width: 100%; background: rgba(255,255,255,0.1); border-radius: 10px; margin: 10px 0;">
                    <div style="width: ${percentage}%; background: var(--color-primary); height: 8px; border-radius: 10px; transition: width 0.3s;"></div>
                </div>
                <p style="color: var(--color-primary); margin: 10px 0; font-size: 14px;">
                    <i class="fas fa-spinner fa-spin"></i> ${message}
                </p>
            </div>
        `;
    }
}

// Hide verification progress
function hideVerificationProgress() {
    const progressContainer = document.getElementById('verification-progress');
    if (progressContainer) {
        progressContainer.style.display = 'none';
    }
}

// Enhanced upload function with OCR processing
async function uploadStudentId() {
    if (!capturedImage) {
        showError('verification-error', 'Please capture your student ID first.');
        return;
    }
    
    if (!currentUser) {
        showError('verification-error', 'Please login to upload verification.');
        return;
    }
    
    try {
        // Show loading state
        const uploadBtn = document.getElementById('upload-id-btn');
        const originalText = uploadBtn.innerHTML;
        uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        uploadBtn.disabled = true;
        
        clearErrors();
        showVerificationProgress('Starting verification...', 10);
        
        // Step 1: Process image with OCR
        showVerificationProgress('Extracting information from ID...', 20);
        const extractedText = await extractTextFromImage(capturedImage);
        
        // Step 2: Parse student information
        showVerificationProgress('Analyzing student information...', 40);
        const studentInfo = parseStudentInfo(extractedText);
        
        // Step 3: Upload image to Firebase Storage
        showVerificationProgress('Uploading image...', 60);
        const storageRef = firebase.storage().ref();
        const timestamp = Date.now();
        const idImageRef = storageRef.child(`student-ids/${currentUser.uid}/${timestamp}_student_id.jpg`);
        
        const snapshot = await idImageRef.put(capturedImage);
        const downloadURL = await snapshot.ref.getDownloadURL();
        
        // Step 4: Save all data to Firestore
        showVerificationProgress('Saving verification data...', 80);
        
        const verificationData = {
            // Image data
            studentIdImageUrl: downloadURL,
            imageStoragePath: `student-ids/${currentUser.uid}/${timestamp}_student_id.jpg`,
            
            // Extracted information
            extractedInfo: {
                name: studentInfo.name,
                studentId: studentInfo.studentId,
                rollNumber: studentInfo.rollNumber,
                year: studentInfo.year,
                department: studentInfo.department,
                college: studentInfo.college,
                extractionConfidence: studentInfo.extractionConfidence
            },
            
            // Raw OCR data for manual review if needed
            rawOCRText: studentInfo.extractedText,
            
            // Verification metadata
            verificationStatus: studentInfo.extractionConfidence > 60 ? 'auto-approved' : 'pending',
            verificationSubmittedAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastUpdated: firebase.firestore.FieldValue.serverTimestamp(),
            
            // Processing metadata
            ocrProcessedAt: firebase.firestore.FieldValue.serverTimestamp(),
            processingMethod: 'tesseract-ocr'
        };
        
        // Update user document
        await db.collection("users").doc(currentUser.uid).update(verificationData);
        
        // Also create a separate verification record for admin review
        await db.collection("verifications").add({
            userId: currentUser.uid,
            userEmail: currentUser.email,
            ...verificationData,
            needsReview: studentInfo.extractionConfidence < 60
        });
        
        showVerificationProgress('Verification complete!', 100);
        
        // Show results
        displayVerificationResults(studentInfo, verificationData.verificationStatus);
        
        // Update UI
        setTimeout(() => {
            hideVerificationProgress();
            updateVerificationStatus(verificationData.verificationStatus);
            loadProfile();
        }, 2000);
        
    } catch (error) {
        console.error('Error in uploadStudentId:', error);
        hideVerificationProgress();
        
        let errorMessage = error.message || 'Failed to process student ID. Please try again.';
        
        if (error.code === 'storage/unauthorized') {
            errorMessage = 'Upload permission denied. Please check your account.';
        } else if (error.code === 'storage/quota-exceeded') {
            errorMessage = 'Storage quota exceeded. Please contact support.';
        }
        
        showError('verification-error', errorMessage);
        
        // Reset button
        const uploadBtn = document.getElementById('upload-id-btn');
        uploadBtn.innerHTML = '<i class="fas fa-upload"></i> Upload & Verify';
        uploadBtn.disabled = false;
    }
}

// Display verification results to user
function displayVerificationResults(studentInfo, status) {
    const resultsContainer = document.getElementById('verification-results');
    if (!resultsContainer) {
        // Create results container if it doesn't exist
        const container = document.createElement('div');
        container.id = 'verification-results';
        document.getElementById('verification-modal').querySelector('.modal-content').appendChild(container);
    }
    
    const confidenceColor = studentInfo.extractionConfidence > 80 ? 'var(--color-success)' : 
                          studentInfo.extractionConfidence > 60 ? 'var(--color-warning)' : 'var(--color-error)';
    
    document.getElementById('verification-results').innerHTML = `
        <div style="background: rgba(255,255,255,0.05); border-radius: 12px; padding: 20px; margin: 20px 0; border: 1px solid rgba(255,255,255,0.1);">
            <h4 style="color: var(--color-primary); margin-bottom: 15px; display: flex; align-items: center;">
                <i class="fas fa-search"></i>
                <span style="margin-left: 8px;">Extracted Information</span>
                <span style="margin-left: auto; font-size: 12px; color: ${confidenceColor};">
                    ${studentInfo.extractionConfidence}% confidence
                </span>
            </h4>
            
            <div style="display: grid; gap: 12px;">
                ${studentInfo.name ? `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">
                        <span style="color: var(--color-text-secondary); font-size: 14px;">Name:</span>
                        <span style="color: var(--color-text); font-weight: 500;">${studentInfo.name}</span>
                    </div>
                ` : ''}
                
                ${studentInfo.studentId ? `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">
                        <span style="color: var(--color-text-secondary); font-size: 14px;">Student ID:</span>
                        <span style="color: var(--color-text); font-weight: 500; font-family: monospace;">${studentInfo.studentId}</span>
                    </div>
                ` : ''}
                
                ${studentInfo.rollNumber ? `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">
                        <span style="color: var(--color-text-secondary); font-size: 14px;">Roll Number:</span>
                        <span style="color: var(--color-text); font-weight: 500; font-family: monospace;">${studentInfo.rollNumber}</span>
                    </div>
                ` : ''}
                
                ${studentInfo.year ? `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">
                        <span style="color: var(--color-text-secondary); font-size: 14px;">Year:</span>
                        <span style="color: var(--color-text); font-weight: 500;">${studentInfo.year}</span>
                    </div>
                ` : ''}
                
                ${studentInfo.department ? `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.1);">
                        <span style="color: var(--color-text-secondary); font-size: 14px;">Department:</span>
                        <span style="color: var(--color-text); font-weight: 500;">${studentInfo.department}</span>
                    </div>
                ` : ''}
                
                ${studentInfo.college ? `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0;">
                        <span style="color: var(--color-text-secondary); font-size: 14px;">College:</span>
                        <span style="color: var(--color-text); font-weight: 500;">${studentInfo.college}</span>
                    </div>
                ` : ''}
            </div>
            
            <div style="margin-top: 15px; padding: 12px; background: rgba(${status === 'auto-approved' ? '34, 197, 94' : '251, 191, 36'}, 0.1); border-radius: 8px; text-align: center;">
                <p style="color: ${status === 'auto-approved' ? 'var(--color-success)' : 'var(--color-warning)'}; margin: 0; font-size: 14px; font-weight: 500;">
                    <i class="fas fa-${status === 'auto-approved' ? 'check-circle' : 'clock'}"></i>
                    ${status === 'auto-approved' ? 'Automatically verified!' : 'Verification pending manual review'}
                </p>
                ${status !== 'auto-approved' ? `
                    <p style="color: var(--color-text-secondary); margin: 8px 0 0 0; font-size: 12px;">
                        Your information will be reviewed within 24-48 hours.
                    </p>
                ` : ''}
            </div>
        </div>
    `;
    
    // Auto-close modal after showing results for auto-approved cases
    if (status === 'auto-approved') {
        setTimeout(() => {
            closeVerificationModal();
            showSuccess('verification-success', 'Student ID verified successfully!');
        }, 3000);
    }
}

// Enhanced verification status loading
function loadVerificationStatus() {
    if (!currentUser) return;
    
    db.collection("users").doc(currentUser.uid).get()
        .then(doc => {
            if (doc.exists) {
                const data = doc.data();
                const status = data.verificationStatus || 'unverified';
                updateVerificationStatus(status);
                
                // Show extracted information if available
                if (data.extractedInfo) {
                    displayStoredVerificationInfo(data.extractedInfo, status);
                }
                
                // Update verification button
                const verifyBtn = document.getElementById('verify-student-btn');
                if (verifyBtn) {
                    if (status === 'verified' || status === 'auto-approved') {
                        verifyBtn.style.display = 'none';
                    } else {
                        verifyBtn.style.display = 'block';
                        if (status === 'pending') {
                            verifyBtn.innerHTML = `
                                <div class="feature-text">
                                    <div class="feature-title">Verification Pending</div>
                                    <div class="feature-subtitle">Your student ID is being reviewed</div>
                                </div>
                                <div class="feature-icon">
                                    <i class="fas fa-clock"></i>
                                    <span class="status status--warning">Pending</span>
                                </div>
                            `;
                            verifyBtn.onclick = null;
                            verifyBtn.style.cursor = 'default';
                            verifyBtn.style.opacity = '0.8';
                        }
                    }
                }
            }
        })
        .catch(error => {
            console.error('Error loading verification status:', error);
        });
}

// Display stored verification information in profile
function displayStoredVerificationInfo(extractedInfo, status) {
    const profileTab = document.getElementById('profile-tab');
    if (!profileTab) return;
    
    // Find or create verification info section
    let infoSection = document.getElementById('verification-info');
    if (!infoSection) {
        infoSection = document.createElement('div');
        infoSection.id = 'verification-info';
        
        // Insert after profile header
        const profileHeader = profileTab.querySelector('.profile-header');
        if (profileHeader && profileHeader.nextSibling) {
            profileHeader.parentNode.insertBefore(infoSection, profileHeader.nextSibling);
        }
    }
    
    const statusColor = status === 'auto-approved' || status === 'verified' ? 'var(--color-success)' : 'var(--color-warning)';
    const statusIcon = status === 'auto-approved' || status === 'verified' ? 'check-circle' : 'clock';
    
    infoSection.innerHTML = `
        <div class="feature-card" style="margin: 20px 0; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1);">
            <div class="feature-text">
                <div class="feature-title" style="color: ${statusColor};">
                    <i class="fas fa-${statusIcon}"></i> Student Verification
                </div>
                <div class="feature-subtitle" style="margin-top: 8px;">
                    ${extractedInfo.name ? `<strong>Name:</strong> ${extractedInfo.name}<br>` : ''}
                    ${extractedInfo.studentId ? `<strong>ID:</strong> ${extractedInfo.studentId}<br>` : ''}
                    ${extractedInfo.department ? `<strong>Department:</strong> ${extractedInfo.department}<br>` : ''}
                    ${extractedInfo.year ? `<strong>Year:</strong> ${extractedInfo.year}` : ''}
                </div>
            </div>
            <div class="feature-icon">
                <span class="status ${status === 'auto-approved' || status === 'verified' ? 'status--success' : 'status--warning'}">
                    ${status === 'auto-approved' ? 'Verified' : status === 'verified' ? 'Verified' : 'Pending'}
                </span>
            </div>
        </div>
    `;
}

// Cleanup OCR worker on page unload
window.addEventListener('beforeunload', async () => {
    if (ocrWorker) {
        await ocrWorker.terminate();
    }
});

// Enhanced modal HTML - Add this to your HTML after the existing verification modal content
const enhancedModalContent = `
    <!-- Add this div for verification progress -->
    <div id="verification-progress" style="display: none;"></div>
    
    <!-- Add this div for verification results -->
    <div id="verification-results"></div>
`;

// Initialize enhanced verification when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Add the enhanced content to modal
    const modal = document.getElementById('verification-modal');
    if (modal) {
        const modalContent = modal.querySelector('.modal-content');
        if (modalContent) {
            modalContent.insertAdjacentHTML('beforeend', enhancedModalContent);
        }
    }
});



console.log('Enhanced Student ID Verification with OCR loaded successfully');


