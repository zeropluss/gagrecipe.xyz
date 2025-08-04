// GAG Recipe Main Application
function gagRecipeApp() {
    return {
        // Application State
        mobileMenuOpen: false,
        showRecipeModal: false,
        showNotification: false,
        notificationMessage: '',
        lastUpdated: new Date().toLocaleDateString(),
        
        // Search and Filters
        searchQuery: '',
        ingredientSearch: '',
        filters: {
            rarity: '',
            sortBy: 'profit',
            search: ''
        },
        
        // Recipe Data
        allRecipes: [],
        filteredRecipes: [],
        topRecipes: [],
        possibleRecipes: [],
        selectedRecipe: null,
        hasMoreRecipes: true,
        recipesPerPage: 12,
        currentPage: 1,
        
        // Ingredient Data
        allIngredients: [],
        filteredIngredients: [],
        selectedIngredients: [],
        
        // Chris P Timer
        chrispTimer: {
            timeRemaining: 3600, // 1 hour in seconds
            currentOrder: 'Prismatic Dish',
            optimalRecipe: null,
            interval: null
        },
        
        // Community Data
        newRecipe: {
            name: '',
            rarity: '',
            cookingTime: '',
            ingredients: '',
            notes: '',
            submitter: ''
        },
        topContributors: [],
        communityStats: {
            totalRecipes: 247,
            contributors: 89
        },

        // Initialization
        init() {
            this.initializeData();
            this.startChrispTimer();
            this.setupNotifications();
            this.loadCommunityData();
        },



        // Data Initialization
        initializeData() {
            this.loadRecipes();
            this.loadIngredients();
            this.applyFilters();
        },

        loadRecipes() {
            // Sample recipe data - in production, this would come from an API
            this.allRecipes = [
                {
                    id: 1,
                    name: 'Divine Pizza',
                    rarity: 'Divine',
                    cookingTime: '15 minutes',
                    reward: '850 coins',
                    profitPerMinute: '56.7',
                    totalReward: '850',
                    ingredients: ['Tomato', 'Cheese', 'Divine Wheat', 'Bone Blossom'],
                    notes: 'Highest reward recipe currently available. Requires rare Bone Blossom.',
                    emoji: '🍕',
                    backgroundImage: './image/下载.jpg'
                },
                {
                    id: 2,
                    name: 'Prismatic Salad',
                    rarity: 'Prismatic',
                    cookingTime: '8 minutes',
                    reward: '420 coins',
                    profitPerMinute: '52.5',
                    totalReward: '420',
                    ingredients: ['Lettuce', 'Prismatic Carrot', 'Crystal Salt'],
                    notes: 'Fast cooking with excellent profit ratio.',
                    emoji: '🥗',
                    backgroundImage: './image/下载 (2).jpg'
                },
                {
                    id: 3,
                    name: 'Legendary Burger',
                    rarity: 'Legendary',
                    cookingTime: '12 minutes',
                    reward: '580 coins',
                    profitPerMinute: '48.3',
                    totalReward: '580',
                    ingredients: ['Beef', 'Legendary Bun', 'Cheese', 'Lettuce'],
                    notes: 'Popular choice for consistent profits.',
                    emoji: '🍔',
                    backgroundImage: './image/下载 (1).jpg'
                },
                {
                    id: 4,
                    name: 'Epic Soup',
                    rarity: 'Epic',
                    cookingTime: '10 minutes',
                    reward: '380 coins',
                    profitPerMinute: '38.0',
                    totalReward: '380',
                    ingredients: ['Water', 'Epic Herbs', 'Vegetables'],
                    notes: 'Good mid-tier option with common ingredients.',
                    emoji: '🍲',
                    backgroundImage: './image/下载 (2).jpg'
                },
                {
                    id: 5,
                    name: 'Rare Pasta',
                    rarity: 'Rare',
                    cookingTime: '7 minutes',
                    reward: '220 coins',
                    profitPerMinute: '31.4',
                    totalReward: '220',
                    ingredients: ['Pasta', 'Rare Sauce', 'Herbs'],
                    notes: 'Quick and easy recipe for beginners.',
                    emoji: '🍝',
                    backgroundImage: './image/下载 (1).jpg'
                },
                {
                    id: 6,
                    name: 'Prismatic Cake',
                    rarity: 'Prismatic',
                    cookingTime: '20 minutes',
                    reward: '950 coins',
                    profitPerMinute: '47.5',
                    totalReward: '950',
                    ingredients: ['Flour', 'Sugar', 'Prismatic Berry', 'Milk'],
                    notes: 'High reward but longer cooking time.',
                    emoji: '🎂',
                    backgroundImage: './image/下载.jpg'
                },
                {
                    id: 7,
                    name: 'Divine Steak',
                    rarity: 'Divine',
                    cookingTime: '25 minutes',
                    reward: '1200 coins',
                    profitPerMinute: '48.0',
                    totalReward: '1200',
                    ingredients: ['Divine Beef', 'Salt', 'Pepper', 'Garlic'],
                    notes: 'Highest single reward. Perfect for Chris P feeding.',
                    emoji: '🥩',
                    backgroundImage: './image/下载 (2).jpg'
                },
                {
                    id: 8,
                    name: 'Legendary Fish',
                    rarity: 'Legendary',
                    cookingTime: '14 minutes',
                    reward: '520 coins',
                    profitPerMinute: '37.1',
                    totalReward: '520',
                    ingredients: ['Legendary Fish', 'Lemon', 'Herbs'],
                    notes: 'Great source of protein rewards.',
                    emoji: '🐟',
                    backgroundImage: './image/下载 (1).jpg'
                },
                {
                    id: 9,
                    name: 'Epic Bread',
                    rarity: 'Epic',
                    cookingTime: '5 minutes',
                    reward: '150 coins',
                    profitPerMinute: '30.0',
                    totalReward: '150',
                    ingredients: ['Flour', 'Yeast', 'Water'],
                    notes: 'Fastest cooking option for quick profits.',
                    emoji: '🍞'
                },
                {
                    id: 10,
                    name: 'Prismatic Smoothie',
                    rarity: 'Prismatic',
                    cookingTime: '6 minutes',
                    reward: '280 coins',
                    profitPerMinute: '46.7',
                    totalReward: '280',
                    ingredients: ['Prismatic Berry', 'Milk', 'Honey'],
                    notes: 'Quick prismatic option with good returns.',
                    emoji: '🥤'
                }
            ];

            // Sort by profit per minute for top recipes
            this.topRecipes = [...this.allRecipes]
                .sort((a, b) => parseFloat(b.profitPerMinute) - parseFloat(a.profitPerMinute))
                .slice(0, 10);

            // Set optimal recipe for Chris P
            this.chrispTimer.optimalRecipe = this.topRecipes[0];
        },

        loadIngredients() {
            this.allIngredients = [
                { id: 1, name: 'Tomato', emoji: '🍅', rarity: 'Common' },
                { id: 2, name: 'Cheese', emoji: '🧀', rarity: 'Common' },
                { id: 3, name: 'Divine Wheat', emoji: '🌾', rarity: 'Divine' },
                { id: 4, name: 'Bone Blossom', emoji: '🌸', rarity: 'Legendary' },
                { id: 5, name: 'Lettuce', emoji: '🥬', rarity: 'Common' },
                { id: 6, name: 'Prismatic Carrot', emoji: '🥕', rarity: 'Prismatic' },
                { id: 7, name: 'Crystal Salt', emoji: '🧂', rarity: 'Rare' },
                { id: 8, name: 'Beef', emoji: '🥩', rarity: 'Common' },
                { id: 9, name: 'Legendary Bun', emoji: '🍞', rarity: 'Legendary' },
                { id: 10, name: 'Water', emoji: '💧', rarity: 'Common' },
                { id: 11, name: 'Epic Herbs', emoji: '🌿', rarity: 'Epic' },
                { id: 12, name: 'Vegetables', emoji: '🥕', rarity: 'Common' },
                { id: 13, name: 'Pasta', emoji: '🍝', rarity: 'Common' },
                { id: 14, name: 'Rare Sauce', emoji: '🍅', rarity: 'Rare' },
                { id: 15, name: 'Herbs', emoji: '🌿', rarity: 'Common' },
                { id: 16, name: 'Flour', emoji: '🌾', rarity: 'Common' },
                { id: 17, name: 'Sugar', emoji: '🍯', rarity: 'Common' },
                { id: 18, name: 'Prismatic Berry', emoji: '🫐', rarity: 'Prismatic' },
                { id: 19, name: 'Milk', emoji: '🥛', rarity: 'Common' },
                { id: 20, name: 'Divine Beef', emoji: '🥩', rarity: 'Divine' },
                { id: 21, name: 'Salt', emoji: '🧂', rarity: 'Common' },
                { id: 22, name: 'Pepper', emoji: '🌶️', rarity: 'Common' },
                { id: 23, name: 'Garlic', emoji: '🧄', rarity: 'Common' },
                { id: 24, name: 'Legendary Fish', emoji: '🐟', rarity: 'Legendary' },
                { id: 25, name: 'Lemon', emoji: '🍋', rarity: 'Common' },
                { id: 26, name: 'Yeast', emoji: '🍞', rarity: 'Common' },
                { id: 27, name: 'Honey', emoji: '🍯', rarity: 'Uncommon' }
            ];

            this.filteredIngredients = [...this.allIngredients];
        },

        // Search and Filter Functions
        performSearch() {
            if (this.searchQuery.length < 2) {
                this.filteredRecipes = [...this.allRecipes];
                return;
            }

            const fuse = new Fuse(this.allRecipes, {
                keys: ['name', 'ingredients', 'rarity'],
                threshold: 0.3
            });

            const results = fuse.search(this.searchQuery);
            this.filteredRecipes = results.map(result => result.item);
            
            // Show notification
            this.showNotificationMessage(`Found ${results.length} recipes for "${this.searchQuery}"`);
        },

        quickSearch(term) {
            this.searchQuery = term;
            this.performSearch();
            // Scroll to recipes section
            this.scrollToSection('recipes');
        },

        applyFilters() {
            let filtered = [...this.allRecipes];

            // Apply rarity filter
            if (this.filters.rarity) {
                filtered = filtered.filter(recipe => recipe.rarity === this.filters.rarity);
            }

            // Apply search filter
            if (this.filters.search) {
                const fuse = new Fuse(filtered, {
                    keys: ['name', 'ingredients', 'rarity'],
                    threshold: 0.3
                });
                const results = fuse.search(this.filters.search);
                filtered = results.map(result => result.item);
            }

            // Apply sorting
            switch (this.filters.sortBy) {
                case 'profit':
                    filtered.sort((a, b) => parseFloat(b.profitPerMinute) - parseFloat(a.profitPerMinute));
                    break;
                case 'time':
                    filtered.sort((a, b) => parseInt(a.cookingTime) - parseInt(b.cookingTime));
                    break;
                case 'name':
                    filtered.sort((a, b) => a.name.localeCompare(b.name));
                    break;
                case 'rarity':
                    const rarityOrder = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Prismatic', 'Divine'];
                    filtered.sort((a, b) => rarityOrder.indexOf(b.rarity) - rarityOrder.indexOf(a.rarity));
                    break;
            }

            this.filteredRecipes = filtered.slice(0, this.recipesPerPage * this.currentPage);
            this.hasMoreRecipes = filtered.length > this.filteredRecipes.length;
        },

        loadMoreRecipes() {
            this.currentPage++;
            this.applyFilters();
        },

        // Ingredient Functions
        filterIngredients() {
            if (!this.ingredientSearch) {
                this.filteredIngredients = [...this.allIngredients];
                return;
            }

            this.filteredIngredients = this.allIngredients.filter(ingredient =>
                ingredient.name.toLowerCase().includes(this.ingredientSearch.toLowerCase())
            );
        },

        toggleIngredient(ingredient) {
            const index = this.selectedIngredients.indexOf(ingredient.id);
            if (index > -1) {
                this.selectedIngredients.splice(index, 1);
            } else {
                this.selectedIngredients.push(ingredient.id);
            }
            this.findPossibleRecipes();
        },

        removeIngredient(ingredientId) {
            const index = this.selectedIngredients.indexOf(ingredientId);
            if (index > -1) {
                this.selectedIngredients.splice(index, 1);
            }
            this.findPossibleRecipes();
        },

        getIngredientName(ingredientId) {
            const ingredient = this.allIngredients.find(ing => ing.id === ingredientId);
            return ingredient ? ingredient.name : '';
        },

        findPossibleRecipes() {
            if (this.selectedIngredients.length === 0) {
                this.possibleRecipes = [];
                return;
            }

            const selectedIngredientNames = this.selectedIngredients.map(id => this.getIngredientName(id));
            
            this.possibleRecipes = this.allRecipes.filter(recipe => {
                return recipe.ingredients.some(ingredient => 
                    selectedIngredientNames.includes(ingredient)
                );
            }).sort((a, b) => parseFloat(b.profitPerMinute) - parseFloat(a.profitPerMinute));
        },

        // Chris P Timer Functions
        startChrispTimer() {
            this.chrispTimer.interval = setInterval(() => {
                this.chrispTimer.timeRemaining--;
                
                if (this.chrispTimer.timeRemaining <= 0) {
                    this.chrispTimer.timeRemaining = 3600; // Reset to 1 hour
                    this.updateChrispOrder();
                }
            }, 1000);
        },

        updateChrispOrder() {
            const orders = [
                'Prismatic Dish',
                'Divine Meal',
                'Legendary Feast',
                'Epic Cuisine',
                'Rare Delicacy'
            ];
            
            this.chrispTimer.currentOrder = orders[Math.floor(Math.random() * orders.length)];
            this.chrispTimer.optimalRecipe = this.getOptimalRecipeForOrder(this.chrispTimer.currentOrder);
            
            this.showNotificationMessage(`Chris P now wants: ${this.chrispTimer.currentOrder}`);
        },

        getOptimalRecipeForOrder(order) {
            // Logic to find the best recipe based on Chris P's current order
            const rarityMap = {
                'Prismatic Dish': 'Prismatic',
                'Divine Meal': 'Divine',
                'Legendary Feast': 'Legendary',
                'Epic Cuisine': 'Epic',
                'Rare Delicacy': 'Rare'
            };

            const targetRarity = rarityMap[order];
            const matchingRecipes = this.allRecipes.filter(recipe => recipe.rarity === targetRarity);
            
            return matchingRecipes.length > 0 
                ? matchingRecipes.sort((a, b) => parseFloat(b.profitPerMinute) - parseFloat(a.profitPerMinute))[0]
                : this.topRecipes[0];
        },

        formatTime(seconds) {
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            const secs = seconds % 60;
            
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        },

        // Notification Functions
        setupNotifications() {
            if ('Notification' in window) {
                // Request permission on first interaction
                document.addEventListener('click', () => {
                    if (Notification.permission === 'default') {
                        Notification.requestPermission();
                    }
                }, { once: true });
            }
        },

        enableNotifications() {
            if ('Notification' in window) {
                Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                        this.showNotificationMessage('Notifications enabled! You\'ll be alerted when Chris P\'s order changes.');
                    }
                });
            }
        },

        showNotificationMessage(message) {
            this.notificationMessage = message;
            this.showNotification = true;
            
            // Send browser notification if permission granted
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('GAG Recipe Alert', {
                    body: message,
                    icon: '/favicon.ico'
                });
            }
            
            // Hide notification after 5 seconds
            setTimeout(() => {
                this.showNotification = false;
            }, 5000);
        },

        // Recipe Modal Functions
        openRecipeModal(recipe) {
            this.selectedRecipe = recipe;
            this.showRecipeModal = true;
            document.body.style.overflow = 'hidden';
        },

        closeRecipeModal() {
            this.showRecipeModal = false;
            this.selectedRecipe = null;
            document.body.style.overflow = 'auto';
        },

        selectRecipe(recipe) {
            this.openRecipeModal(recipe);
        },

        // Community Functions
        loadCommunityData() {
            this.topContributors = [
                { id: 1, name: 'ChefMaster2024', contributions: 23, points: 1150 },
                { id: 2, name: 'RecipeHunter', contributions: 18, points: 890 },
                { id: 3, name: 'CookingPro', contributions: 15, points: 750 },
                { id: 4, name: 'FoodieGamer', contributions: 12, points: 600 },
                { id: 5, name: 'KitchenWiz', contributions: 9, points: 450 }
            ];
        },

        submitRecipe() {
            // Validate form
            if (!this.newRecipe.name || !this.newRecipe.rarity || !this.newRecipe.cookingTime || !this.newRecipe.ingredients) {
                this.showNotificationMessage('Please fill in all required fields.');
                return;
            }

            // In a real application, this would send data to a server
            console.log('Submitting recipe:', this.newRecipe);
            
            // Simulate successful submission
            this.showNotificationMessage('Recipe submitted successfully! It will be reviewed by our team.');
            
            // Reset form
            this.newRecipe = {
                name: '',
                rarity: '',
                cookingTime: '',
                ingredients: '',
                notes: '',
                submitter: ''
            };
        },

        // Utility Functions - 更新为新的暗黑霓虹风配色
        getRarityGradient(rarity) {
            const gradients = {
                'Common': 'from-gray-400 to-gray-600',
                'Uncommon': 'from-green-400 to-green-500',
                'Rare': 'from-purple-500 to-purple-600',
                'Epic': 'from-pink-400 to-pink-600',
                'Legendary': 'from-yellow-400 to-orange-500',
                'Prismatic': 'from-pink-400 to-purple-600',
                'Divine': 'from-orange-400 to-red-500'
            };
            return gradients[rarity] || gradients['Common'];
        },

        getRarityBadgeClass(rarity) {
            const classes = {
                'Common': 'bg-gray-600 text-gray-100',
                'Uncommon': 'bg-green-600 text-green-100',
                'Rare': 'bg-purple-600 text-purple-100',
                'Epic': 'bg-pink-600 text-pink-100',
                'Legendary': 'bg-yellow-600 text-yellow-100',
                'Prismatic': 'bg-pink-600 text-pink-100',
                'Divine': 'bg-orange-600 text-orange-100'
            };
            return classes[rarity] || classes['Common'];
        },

        // Navigation Functions
        scrollToSection(sectionId) {
            const element = document.getElementById(sectionId);
            if (element) {
                element.scrollIntoView({ 
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Show notification
                this.showNotificationMessage('Navigating to ' + sectionId.replace('-', ' ') + ' section');
            }
        },

        showNotificationMessage(message) {
            this.notificationMessage = message;
            this.showNotification = true;
            setTimeout(() => {
                this.showNotification = false;
            }, 3000);
        },

        // Filter Functions
        setTopRecipeFilter(filterType) {
            switch(filterType) {
                case 'all':
                    this.topRecipes = [...this.allRecipes].sort((a, b) => 
                        parseFloat(b.profitPerMinute) - parseFloat(a.profitPerMinute)
                    );
                    break;
                case 'prismatic':
                    this.topRecipes = this.allRecipes.filter(recipe => 
                        recipe.rarity === 'Prismatic'
                    ).sort((a, b) => parseFloat(b.profitPerMinute) - parseFloat(a.profitPerMinute));
                    break;
                case 'divine':
                    this.topRecipes = this.allRecipes.filter(recipe => 
                        recipe.rarity === 'Divine'
                    ).sort((a, b) => parseFloat(b.profitPerMinute) - parseFloat(a.profitPerMinute));
                    break;
                case 'fast':
                    this.topRecipes = [...this.allRecipes].sort((a, b) => 
                        parseInt(a.cookingTime) - parseInt(b.cookingTime)
                    );
                    break;
            }
            this.showNotificationMessage(`Showing ${filterType} recipes`);
        },

        // Ingredient and Recipe Visual Functions
        getIngredientEmoji(ingredient) {
            const ingredientMap = {
                // Vegetables
                'Tomato': '🍅',
                'Lettuce': '🥬',
                'Carrot': '🥕',
                'Prismatic Carrot': '🥕',
                'Corn': '🌽',
                'Potato': '🥔',
                'Onion': '🧅',
                'Garlic': '🧄',
                'Mushroom': '🍄',
                'Bell Pepper': '🫑',
                
                // Proteins
                'Beef': '🥩',
                'Chicken': '🍗',
                'Fish': '🐟',
                'Egg': '🥚',
                'Cheese': '🧀',
                
                // Grains & Bread
                'Wheat': '🌾',
                'Divine Wheat': '🌾',
                'Bread': '🍞',
                'Bun': '🍞',
                'Legendary Bun': '🍞',
                'Rice': '🍚',
                
                // Seasonings
                'Salt': '🧂',
                'Crystal Salt': '🧂',
                'Pepper': '🧂',
                'Herbs': '🌿',
                
                // Special Ingredients
                'Bone Blossom': '🌸',
                'Crystal': '💎',
                'Magic Essence': '✨',
                
                // Default fallback
                'default': '🥄'
            };
            
            return ingredientMap[ingredient] || ingredientMap['default'];
        },

        addToFavorites(recipe) {
            this.showNotificationMessage(`${recipe.name} added to favorites!`);
        },

        shareRecipe(recipe) {
            this.showNotificationMessage(`Sharing ${recipe.name}...`);
        },

        // Cleanup
        destroy() {
            if (this.chrispTimer.interval) {
                clearInterval(this.chrispTimer.interval);
            }
        }
    };
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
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

    // Add loading animation
    const loadingOverlay = document.createElement('div');
    loadingOverlay.className = 'fixed inset-0 bg-white dark:bg-gray-900 flex items-center justify-center z-50 transition-opacity duration-500';
    loadingOverlay.innerHTML = `
        <div class="text-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-rarity-prismatic mx-auto mb-4"></div>
            <div class="text-lg font-semibold">Loading GAG Recipes...</div>
        </div>
    `;
    document.body.appendChild(loadingOverlay);

    // Remove loading overlay after short delay
    setTimeout(() => {
        loadingOverlay.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(loadingOverlay);
        }, 500);
    }, 1000);
});

// Service Worker Registration for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}