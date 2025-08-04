// Service Worker for GAG Recipe PWA
const CACHE_NAME = 'gag-recipe-v1.0.0';
const STATIC_CACHE = 'gag-recipe-static-v1';
const DYNAMIC_CACHE = 'gag-recipe-dynamic-v1';

// Files to cache immediately
const STATIC_FILES = [
    '/',
    '/index.html',
    '/manifest.json',
    '/assets/js/main.js',
    '/favicon.ico'
];

// API endpoints to cache
const API_CACHE_PATTERNS = [
    /\/api\/recipes/,
    /\/api\/ingredients/,
    /\/api\/chrisp/
];

// Install event - cache static files
self.addEventListener('install', event => {
    console.log('Service Worker: Installing...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('Service Worker: Caching static files');
                return cache.addAll(STATIC_FILES);
            })
            .then(() => {
                console.log('Service Worker: Static files cached');
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('Service Worker: Failed to cache static files', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('Service Worker: Activating...');
    
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                            console.log('Service Worker: Deleting old cache', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker: Activated');
                return self.clients.claim();
            })
    );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip external requests
    if (url.origin !== location.origin) {
        return;
    }
    
    // Handle different types of requests
    if (isStaticFile(request.url)) {
        event.respondWith(cacheFirstStrategy(request, STATIC_CACHE));
    } else if (isAPIRequest(request.url)) {
        event.respondWith(networkFirstStrategy(request, DYNAMIC_CACHE));
    } else {
        event.respondWith(staleWhileRevalidateStrategy(request, DYNAMIC_CACHE));
    }
});

// Cache strategies
async function cacheFirstStrategy(request, cacheName) {
    try {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        const networkResponse = await fetch(request);
        const cache = await caches.open(cacheName);
        cache.put(request, networkResponse.clone());
        return networkResponse;
    } catch (error) {
        console.error('Cache first strategy failed:', error);
        return new Response('Offline content not available', { status: 503 });
    }
}

async function networkFirstStrategy(request, cacheName) {
    try {
        const networkResponse = await fetch(request);
        const cache = await caches.open(cacheName);
        cache.put(request, networkResponse.clone());
        return networkResponse;
    } catch (error) {
        console.log('Network failed, trying cache:', error);
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline fallback for API requests
        if (isAPIRequest(request.url)) {
            return new Response(JSON.stringify({
                error: 'Offline',
                message: 'No network connection available',
                cached: false
            }), {
                status: 503,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        return new Response('Network error and no cached content available', { status: 503 });
    }
}

async function staleWhileRevalidateStrategy(request, cacheName) {
    const cache = await caches.open(cacheName);
    const cachedResponse = await caches.match(request);
    
    const fetchPromise = fetch(request).then(networkResponse => {
        cache.put(request, networkResponse.clone());
        return networkResponse;
    }).catch(error => {
        console.log('Network request failed:', error);
        return cachedResponse;
    });
    
    return cachedResponse || fetchPromise;
}

// Helper functions
function isStaticFile(url) {
    const staticExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2'];
    return staticExtensions.some(ext => url.includes(ext)) || 
           url.includes('/assets/') || 
           url.endsWith('/') || 
           url.includes('index.html');
}

function isAPIRequest(url) {
    return API_CACHE_PATTERNS.some(pattern => pattern.test(url)) || url.includes('/api/');
}

// Background sync for recipe submissions
self.addEventListener('sync', event => {
    if (event.tag === 'recipe-submission') {
        event.waitUntil(syncRecipeSubmissions());
    }
});

async function syncRecipeSubmissions() {
    try {
        // Get pending submissions from IndexedDB
        const submissions = await getPendingSubmissions();
        
        for (const submission of submissions) {
            try {
                const response = await fetch('/api/recipes/submit', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(submission.data)
                });
                
                if (response.ok) {
                    await removePendingSubmission(submission.id);
                    console.log('Recipe submission synced:', submission.id);
                }
            } catch (error) {
                console.error('Failed to sync recipe submission:', error);
            }
        }
    } catch (error) {
        console.error('Background sync failed:', error);
    }
}

// Push notifications for Chris P order changes
self.addEventListener('push', event => {
    if (!event.data) return;
    
    try {
        const data = event.data.json();
        const options = {
            body: data.body || 'Chris P\'s order has changed!',
            icon: '/icons/icon-192x192.png',
            badge: '/icons/badge-72x72.png',
            tag: 'chrisp-order',
            requireInteraction: true,
            actions: [
                {
                    action: 'view',
                    title: 'View Recipe',
                    icon: '/icons/view-action.png'
                },
                {
                    action: 'dismiss',
                    title: 'Dismiss',
                    icon: '/icons/dismiss-action.png'
                }
            ],
            data: {
                url: data.url || '/#chrisp-timer',
                order: data.order,
                recipe: data.recipe
            }
        };
        
        event.waitUntil(
            self.registration.showNotification(data.title || 'GAG Recipe Alert', options)
        );
    } catch (error) {
        console.error('Push notification error:', error);
    }
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action === 'view') {
        const url = event.notification.data?.url || '/';
        event.waitUntil(
            clients.matchAll({ type: 'window' }).then(clientList => {
                // Check if the app is already open
                for (const client of clientList) {
                    if (client.url.includes(url) && 'focus' in client) {
                        return client.focus();
                    }
                }
                
                // Open new window if not already open
                if (clients.openWindow) {
                    return clients.openWindow(url);
                }
            })
        );
    }
});

// Periodic background sync for recipe updates
self.addEventListener('periodicsync', event => {
    if (event.tag === 'recipe-update') {
        event.waitUntil(updateRecipeCache());
    }
});

async function updateRecipeCache() {
    try {
        console.log('Updating recipe cache...');
        
        const response = await fetch('/api/recipes/latest');
        if (response.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put('/api/recipes/latest', response.clone());
            
            // Update local recipe data
            const recipes = await response.json();
            await updateLocalRecipeData(recipes);
            
            console.log('Recipe cache updated successfully');
        }
    } catch (error) {
        console.error('Failed to update recipe cache:', error);
    }
}

// IndexedDB helpers for offline data storage
async function getPendingSubmissions() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('GagRecipeDB', 1);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['submissions'], 'readonly');
            const store = transaction.objectStore('submissions');
            const getAllRequest = store.getAll();
            
            getAllRequest.onsuccess = () => resolve(getAllRequest.result);
            getAllRequest.onerror = () => reject(getAllRequest.error);
        };
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('submissions')) {
                db.createObjectStore('submissions', { keyPath: 'id', autoIncrement: true });
            }
        };
    });
}

async function removePendingSubmission(id) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('GagRecipeDB', 1);
        
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['submissions'], 'readwrite');
            const store = transaction.objectStore('submissions');
            const deleteRequest = store.delete(id);
            
            deleteRequest.onsuccess = () => resolve();
            deleteRequest.onerror = () => reject(deleteRequest.error);
        };
    });
}

async function updateLocalRecipeData(recipes) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('GagRecipeDB', 1);
        
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['recipes'], 'readwrite');
            const store = transaction.objectStore('recipes');
            
            // Clear existing data
            store.clear();
            
            // Add new data
            recipes.forEach(recipe => {
                store.add(recipe);
            });
            
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error);
        };
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('recipes')) {
                db.createObjectStore('recipes', { keyPath: 'id' });
            }
        };
    });
}

// Message handling for communication with main thread
self.addEventListener('message', event => {
    if (event.data && event.data.type) {
        switch (event.data.type) {
            case 'SKIP_WAITING':
                self.skipWaiting();
                break;
            case 'GET_VERSION':
                event.ports[0].postMessage({ version: CACHE_NAME });
                break;
            case 'CLEAR_CACHE':
                clearAllCaches().then(() => {
                    event.ports[0].postMessage({ success: true });
                });
                break;
            default:
                console.log('Unknown message type:', event.data.type);
        }
    }
});

async function clearAllCaches() {
    const cacheNames = await caches.keys();
    return Promise.all(
        cacheNames.map(cacheName => caches.delete(cacheName))
    );
}

console.log('Service Worker: Loaded successfully');