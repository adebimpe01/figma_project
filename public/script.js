document.addEventListener("DOMContentLoaded", () => {
const menuBtn = document.getElementById("menu-btn");
const addressMenu = document.getElementById("addressMenu");
const closeNav = document.getElementById("closeNav");
const navOverlay = document.getElementById("navOverlay");
const filtersButton = document.getElementById("filtersButton");
const panelFooter = document.getElementById("panelFooter");
const totalRow = document.getElementById("totalRow");
const checkoutBtn = document.getElementById("checkoutBtn");



if (menuBtn && addressMenu && navOverlay) {

  menuBtn.addEventListener("click", () => {
    menuBtn.classList.toggle("open");
    addressMenu.classList.toggle("-translate-x-full");
    navOverlay.classList.toggle("hidden");
  });

  if (filtersButton) {
    filtersButton.addEventListener("click", () => {
      menuBtn.classList.add("open");
      addressMenu.classList.remove("-translate-x-full");
      navOverlay.classList.remove("hidden");
    });
  }

  if (closeNav) {
    closeNav.addEventListener("click", () => {
      menuBtn.classList.remove("open");
      addressMenu.classList.add("-translate-x-full");
      navOverlay.classList.add("hidden");
    });
  }

  navOverlay.addEventListener("click", () => {
    menuBtn.classList.remove("open");
    addressMenu.classList.add("-translate-x-full");
    navOverlay.classList.add("hidden");
  });
}



 // Address dropdown
  const addressBtn = document.getElementById("addressBtn")
  const addressDropdown = document.getElementById("addressDropdown");
  const addressChevron = document.getElementById("addressChevron");

  if (addressBtn && addressDropdown) {
    addressBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      addressDropdown.classList.toggle("hidden");
    });
  }

(function () {
  const dropdownButton = document.getElementById("dropdownButton");
  const dropdownMenu = document.getElementById("dropdownMenu");
  const selectedOptionSpan = document.getElementById("selectedOption");
  const options = Array.from(document.querySelectorAll(".dropdown-option"));

  function setSelectedByValue(value) {
    options.forEach(opt => {
      const icon = opt.querySelector("i");
      if (opt.dataset.value === value) {
        if (icon) icon.classList.remove("hidden");
        opt.classList.add("bg-green-500", "text-white");
      } else {
        if (icon) icon.classList.add("hidden");
        opt.classList.remove("bg-green-500", "text-white");
      }
    });
  }

  if (selectedOptionSpan) {
    setSelectedByValue(selectedOptionSpan.textContent.trim());
  }

  if (dropdownButton && dropdownMenu) {
    dropdownButton.addEventListener("click", (e) => {
      e.stopPropagation();
      dropdownMenu.classList.toggle("hidden");
    });
  }

  if (options.length) {
    options.forEach(opt => {
      opt.addEventListener("click", () => {
        const value = opt.dataset.value;
        if (selectedOptionSpan) selectedOptionSpan.textContent = value;
        setSelectedByValue(value);
        dropdownMenu.classList.add("hidden");
      });
    });
  }
  
  const slider = document.getElementById("slider");
  const slides = slider.children;
  const totalSlides = slides.length;

  let index = 0;

  // --- CREATE DOTS ---
  const dotsContainer = document.getElementById("dots");

  for (let i = 0; i < totalSlides; i++) {
    const dot = document.createElement("div");
    dot.classList = "w-2 h-2 rounded-full bg-gray-300 cursor-pointer transition";
    dot.dataset.slide = i;
    dotsContainer.appendChild(dot);
  }

  const dots = dotsContainer.children;

  // --- UPDATE SLIDER + DOTS ---
  function updateSlider() {
    slider.style.transform = `translateX(-${index * 100}%)`;
    updateDots();
  }

  function updateDots() {
    for (let i = 0; i < dots.length; i++) {
      dots[i].classList.remove("bg-green-500");
      dots[i].classList.add("bg-gray-300");
    }
    dots[index].classList.remove("bg-gray-300");
    dots[index].classList.add("bg-green-500");
  }

  updateDots(); // Set initial active dot

  // --- NEXT BUTTON ---
  document.getElementById("next").addEventListener("click", () => {
    index = (index + 1) % totalSlides;
    updateSlider();
  });

  // --- PREV BUTTON ---
  document.getElementById("prev").addEventListener("click", () => {
    index = (index - 1 + totalSlides) % totalSlides;
    updateSlider();
  });

  // --- DOT CLICK EVENT ---
  Array.from(dots).forEach(dot => {
    dot.addEventListener("click", () => {
      index = parseInt(dot.dataset.slide);
      updateSlider();
    });
  });

  // --- OPTIONAL AUTO-SLIDE ---
  setInterval(() => {
    index = (index + 1) % totalSlides;
    updateSlider();
  }, 4000);
// (Removed premature updatePriceFilter call — initialization happens after price variables are declared)





  // Close when clicking outside
  document.addEventListener("click", (e) => {
    if (dropdownMenu && dropdownButton && !dropdownMenu.contains(e.target) && !dropdownButton.contains(e.target)) {
      dropdownMenu.classList.add("hidden");
    }
    if (addressDropdown && addressBtn && !addressDropdown.contains(e.target) && !addressBtn.contains(e.target)) {
      addressDropdown.classList.add("hidden");
      if (addressChevron) addressChevron.classList.remove("rotate-180");
    }
  });

  // Escape key closes both
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (dropdownMenu) dropdownMenu.classList.add("hidden");
      if (addressDropdown) {
        addressDropdown.classList.add("hidden");
      }
    }
  });
})();

let allProducts = [];
let selectedCategory = "all";
let minPrice = 0;
let maxPrice = 10000;
let sortBy = "default"; // default, asc, desc

/* FETCH PRODUCTS */
async function fetchProducts() {
  const res = await fetch("https://fakestoreapi.com/products");
  const data = await res.json();

  allProducts = data.map(p => ({
    id: p.id,
    title: p.title,
    price: Math.round(p.price * 1600), // USD → ₦
    image: p.image,
    category: normalizeCategory(p.category),
  }));

  // Update slider maximums to match fetched product prices (in ₦)
  const maxProductPrice = Math.max(...allProducts.map(p => p.price), 10000);

  const rangeIds = ['minRange','maxRange','minRangeDesktop','maxRangeDesktop'];
  rangeIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.max = String(maxProductPrice);
      if (id.toLowerCase().includes('maxrange')) el.value = String(maxProductPrice);
    }
  });

  const inputIds = ['minInput','maxInput','minInputDesktop','maxInputDesktop'];
  inputIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.max = String(maxProductPrice);
      if (id.toLowerCase().includes('maxinput')) el.value = String(maxProductPrice);
    }
  });

  // Initialize price filter to full range based on fetched products
  updatePriceFilter(0, maxProductPrice);

  applyFilters();

  // Now initialize sliders AFTER products are fetched and max values are set
  initAllRanges();
}

/* CATEGORY MAP */
function normalizeCategory(cat) {
  if (cat.includes("electronics")) return "electronics";
  if (cat.includes("jewelery")) return "jewelery";
  if (cat.includes("men")) return "men";
  if (cat.includes("women")) return "women";
  return "all";
}

/* APPLY FILTERS */
function applyFilters() {
  let filtered = allProducts.filter(p => {
    return (
      (selectedCategory === "all" || p.category === selectedCategory) &&
      p.price >= minPrice &&
      p.price <= maxPrice
    );
  });

  // Apply sorting
  if (sortBy === "asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === "desc") {
    filtered.sort((a, b) => b.price - a.price);
  }

  
  // Update product count
  const countEl = document.getElementById("productCount");
  if (countEl) countEl.textContent = filtered.length;
  
  // Update active filter text
  const activeFilterEl = document.getElementById("activeFilter");
  if (activeFilterEl) {
    let filterText = "Active Filter: ";
    const filters = [];
    
    if (selectedCategory !== "all") {
      filters.push(selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1));
    }
    
    if (minPrice > 0 || maxPrice < 999999999) {
      filters.push(`₦${minPrice.toLocaleString()} - ₦${maxPrice.toLocaleString()}`);
    }
    
    filterText += filters.length > 0 ? filters.join(", ") : "None";
    activeFilterEl.textContent = filterText;
  }
  renderProducts(filtered);
}
// -------------------- INITIAL SETUP --------------------

const productGrid = document.getElementById("productGrid");
const sidePanel = document.getElementById("sidePanel");
const cartOverlay = document.getElementById("cartOverlay");
const panelContent = document.getElementById("panelContent");
const panelTotal = document.getElementById("panelTotal");
const panelTitle = document.getElementById("panelTitle");
const openCartBtnn = document.getElementById("openCart");
const openWishlistBtn = document.getElementById("openWishlist");
const closePanelBtn = document.getElementById("closePanel");

function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  document.getElementById("cartCount").textContent = totalItems;
}

let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Initialize count on page load
updateCartCount();

let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

updateCartCount();
const wishlistCountEl = document.getElementById("wishlistCount");
if (wishlistCountEl) wishlistCountEl.textContent = wishlist.length;


// -------------------- PANEL FUNCTIONS --------------------
function openPanel(displayTitle, items, type) {
  if (!sidePanel || !cartOverlay) return;

  panelTitle.textContent = displayTitle;
  renderPanel(items, type);
  sidePanel.classList.remove("translate-x-full");
  cartOverlay.classList.remove("hidden");

  if (type === "Shopping Cart") {
    panelFooter.classList.remove("hidden");
    totalRow.classList.remove("hidden");
    checkoutBtn.classList.remove("hidden");
  }

  if (type === "Wishlist") {
    panelFooter.classList.add("hidden");
  }
}


 function formatSavedDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
}
function renderPanel(items, type) {
  panelContent.innerHTML = "";

  // Always hide footer first
 if (panelFooter) panelFooter.classList.add("hidden");


  if (!items.length) {
    panelContent.innerHTML = `<p class="text-gray-500 text-center">No items</p>`;
    return;
  }

  let total = 0;


  items.forEach(item => {
    total += item.price * (item.quantity || 1);

    const div = document.createElement("div");
    div.className = " mb-4 border p-3 rounded-md";

    // ❤️ WISHLIST
    if (type === "Wishlist") {
div.innerHTML = `
  <div class="flex items-center justify-between gap-">
    
    <img src="${item.image}" class="w-16 h-16 object-cover rounded">

    <div class="flex flex-col flex-1 mx-4">
      <p class="text-sm font-bold">${item.title}</p>
      <p class="text-green-600 font-bold">₦${item.price.toLocaleString()}</p>
      <p class="text-xs text-gray-500 mt-1">
        Saved on ${item.savedAt ? formatSavedDate(item.savedAt) : "—"}
      </p>
    </div>

    <div class="flex flex-col gap-2">
      <button class="add-to-cart h-10 bg-red-500 text-white px-3 rounded text-sm">
        Add to Cart
      </button>
      <button class="remove h-10 w-24 text-white bg-red-500 rounded">
        <i class="fas fa-trash"></i>
      </button>
    </div>

  </div>
`;


      // ➕ ADD TO CART
      div.querySelector(".add-to-cart").onclick = () => {
        const exists = cart.find(p => p.id === item.id);
        exists ? exists.quantity++ : cart.push({ ...item, quantity: 1 });

        wishlist = wishlist.filter(p => p.id !== item.id);

        localStorage.setItem("cart", JSON.stringify(cart));
        localStorage.setItem("wishlist", JSON.stringify(wishlist));

        updateCartCount();
        document.getElementById("wishlistCount").textContent = wishlist.length;

        renderPanel(wishlist, "Wishlist");
        applyFilters();
      };

      // ❌ REMOVE FROM WISHLIST
      div.querySelector(".remove").onclick = () => {
        wishlist = wishlist.filter(p => p.id !== item.id);
        localStorage.setItem("wishlist", JSON.stringify(wishlist));
        document.getElementById("wishlistCount").textContent = wishlist.length;
        renderPanel(wishlist, "Wishlist");
        applyFilters();
      };
    }

    // 🛒 SHOPPING CART
    else {
     div.innerHTML = `
  <div class="flex items-center justify-between gap-6">

    <!-- LEFT: Image + Info -->
    <div class="flex items-center gap-6">
      <img src="${item.image}" class="w-16 h-16 object-cover rounded">

      <div class="flex flex-col">
        <p class="text-sm font-semibold max-w-[160px] min-w-0">${item.title}</p>
        <p class="text-green-600 font-bold">₦${item.price.toLocaleString()}</p>
      </div>
    </div>

    <!-- CENTER: Quantity controls -->
    <div class="flex items-center gap-2">
      <button class="decrease px-3 border h-8 border-green-500 rounded">−</button>
      <span>${item.quantity}</span>
      <button class="increase px-3 border h-8 border-green-500 rounded">+</button>
    </div>

    <!-- RIGHT: Bin icon -->
    <button class="remove px-3 h-9 bg-red-500 text-white text-lg rounded">
      <i class="fas fa-trash"></i>
    </button>

  </div>
`;


      div.querySelector(".increase").onclick = () => {
        item.quantity++;
        localStorage.setItem("cart", JSON.stringify(cart));
        renderPanel(cart, "Shopping Cart");
        updateCartCount();
      };

      div.querySelector(".decrease").onclick = () => {
        if (item.quantity > 1) item.quantity--;
        else cart = cart.filter(p => p.id !== item.id);

        localStorage.setItem("cart", JSON.stringify(cart));
        renderPanel(cart, "Shopping Cart");
        updateCartCount();
      };

      div.querySelector(".remove").onclick = () => {
        cart = cart.filter(p => p.id !== item.id);
        localStorage.setItem("cart", JSON.stringify(cart));
        renderPanel(cart, "Shopping Cart");
        updateCartCount();
      };
    }

    panelContent.appendChild(div);
  });

  // ✅ SHOW FOOTER ONLY FOR CART
 if (type === "Shopping Cart") {
  if (panelFooter) panelFooter.classList.remove("hidden");
  if (totalRow) totalRow.classList.remove("hidden");
  checkoutBtn.classList.remove("hidden");

  // Update total immediately
  const total = cart.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
  panelTotal.textContent = `₦${total.toLocaleString()}`;
}

if (type === "Wishlist" && items.length) {
  const clearBtn = document.createElement("button");

  clearBtn.textContent = "Clear All Saved Items";
  clearBtn.className =
    "mt-6 w-full border border-red-600 text-red-600 py-2 rounded hover:bg-red-600 hover:text-white text-sm";

  clearBtn.onclick = () => {
    wishlist = [];
    localStorage.setItem("wishlist", JSON.stringify([]));

    const wc = document.getElementById("wishlistCount");
    if (wc) wc.textContent = 0;

    renderPanel([], "Wishlist");
  };

  panelContent.appendChild(clearBtn);
}


}

// -------------------- OPEN / CLOSE PANEL EVENTS --------------------
if (openCartBtnn) {
  openCartBtnn.addEventListener("click", () => {
    openPanel("Shopping Cart", cart, "Shopping Cart"); // ← pass type explicitly
  });
}

if (openWishlistBtn) {
  openWishlistBtn.addEventListener("click", () => {
    const count = wishlist.length;
    const displayTitle = count > 0 ? `Saved Items (${count})` : "Saved Items";
    openPanel(displayTitle, wishlist, "Wishlist"); // type explicitly passed
  });
}



function closePanel() {
  if (sidePanel) sidePanel.classList.add("translate-x-full");
  if (cartOverlay) cartOverlay.classList.add("hidden");
}


if (closePanelBtn) closePanelBtn.addEventListener("click", closePanel);
if (cartOverlay) cartOverlay.addEventListener("click", closePanel);

if (closePanelBtn) {
  closePanelBtn.addEventListener("click", closePanel);
}

if (cartOverlay) {
  cartOverlay.addEventListener("click", closePanel);
}


// -------------------- INITIALIZE --------------------


/* RENDER */
function renderProducts(products) {
  productGrid.innerHTML = "";

  if (!products.length) {
    productGrid.innerHTML = `
      <p class="col-span-full text-center text-gray-500">
        No products found
      </p>`;
    return;
  }
products.forEach(p => {
    const savedItem = wishlist.find(w => w.id === p.id);
  productGrid.innerHTML += `
  <div class="group rounded-md p-2 flex flex-col border-2 border-transparent hover:border-red-500 transition-all duration-300">
    <div class="relative flex-1 mb-3 overflow-hidden rounded bg-gray-100 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/40 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
        <button class="heart-btn bg-white text-red-500 border-2 h-12 w-12 p-3 rounded-full hover:text-white hover:bg-green-500" data-id="${p.id}">
          <i class="fa-solid fa-heart ${savedItem ? '' : ''}"></i>
        </button>

        <button class="cart-btn bg-white border-2 h-12 w-12 p-3 rounded-full hover:text-white hover:bg-green-500" data-id="${p.id}">
          <i class="fa-solid fa-cart-shopping"></i>
        </button>

        <button class="view-btn bg-white border-2 h-12 w-12 p-3 rounded-full hover:text-white hover:bg-green-500">
          <i class="fa-solid fa-eye"></i>
        </button>
      </div>

      <img src="${p.image}" class="w-full object-cover p-2 relative z-0">
    </div>

    <h3 class="text-sm mt-1 line-clamp-2">${p.title}</h3>
    <p class="text-green-600 font-semibold mt-1">₦${p.price.toLocaleString()}</p>

    <button 
      class="add-to-cart-btn mt-2 w-full bg-green-600 text-white py-1 rounded-md text-sm"
      data-id="${p.id}">
      Add to Cart
    </button>

  </div>
  `;
});
attachProductEvents(products);
}
function attachProductEvents(products) {

  // ❤️ HEART (WISHLIST TOGGLE)
  document.querySelectorAll(".heart-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const product = products.find(p => p.id === id);
      const index = wishlist.findIndex(w => w.id === id);

      if (index > -1) {
        // REMOVE from wishlist
        wishlist.splice(index, 1);
        showNotification("Removed from Wishlist", product.title, "has been removed from your wishlist");
      } else {
        // ADD to wishlist
       wishlist.push({
        ...product,
        savedAt: new Date().toISOString()
      });
      showNotification("Added to Wishlist", product.title, "has been added to your wishlist")
      }

      localStorage.setItem("wishlist", JSON.stringify(wishlist));
      document.getElementById("wishlistCount").textContent = wishlist.length;

      applyFilters(); // re-render hearts
      
    });
  });

  // 🛒 ADD TO CART
  document.querySelectorAll(".cart-btn, .add-to-cart-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.closest("[data-id]")?.dataset.id || btn.dataset.id);
      const product = products.find(p => p.id === id);

      const exists = cart.find(p => p.id === product.id);
      if (exists) {
        exists.quantity++;
      } else {
        cart.push({ ...product, quantity: 1 });
      }

      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartCount();
        showNotification();

    });
  });
}




/* CATEGORY LISTENERS */
document.querySelectorAll('input[name="category"]').forEach(radio => {
  radio.addEventListener("change", () => {
    selectedCategory = radio.dataset.category;
    applyFilters();
  });
});

/* PRICE RANGE LISTENERS */
const priceFilters = {
  "All Price": { min: 0, max: 999999 },
  "Under $20": { min: 0, max: 32000 },
  "$25 to $100": { min: 40000, max: 160000 },
  "$100 to $300": { min: 160000, max: 480000 },
  "$300 to $500": { min: 480000, max: 800000 },
  "$500 to $1000": { min: 800000, max: 1600000 },
  "$1000 to $10000": { min: 1600000, max: 999999999 }
};

document.querySelectorAll('input[name="price"]').forEach(radio => {
  radio.addEventListener("change", (e) => {
    const label = e.target.parentElement.querySelector("span").textContent.trim();
    const filter = priceFilters[label];
    if (filter) {
      updatePriceFilter(filter.min, filter.max);
    }
  });
});

fetchProducts();


const activePriceTag = document.getElementById("activePriceTag");
const priceTagText = document.getElementById("priceTagText");
const clearPriceTag = document.getElementById("clearPriceTag");

function updatePriceFilter(min, max) {
  minPrice = min;
  maxPrice = max;

  priceTagText.textContent = `₦${min.toLocaleString()} – ₦${max.toLocaleString()}`;
  activePriceTag.classList.remove("hidden");
  activePriceTag.classList.add("flex");

  applyFilters();
}

clearPriceTag.addEventListener("click", () => {
  minPrice = 0;
  maxPrice = 10000;
  activePriceTag.classList.add("hidden");
  applyFilters();
});

  // Initialize both mobile and desktop range sliders using a shared initializer
  function initRange(ids) {
    const slider = document.getElementById(ids.sliderId);
    if (!slider) return;
    const minRange = document.getElementById(ids.minRangeId);
    const maxRange = document.getElementById(ids.maxRangeId);
    const progress = document.getElementById(ids.progressId);
    const minInput = document.getElementById(ids.minInputId);
    const maxInput = document.getElementById(ids.maxInputId);

    // Get maxValue dynamically from maxRange (will be updated by fetchProducts)
    const getMaxValue = () => (maxRange && parseInt(maxRange.max)) || 10000;
    const minGap = 4000;

    function updateProgress() {
      const maxValue = getMaxValue();
      const minV = parseInt(minRange.value);
      const maxV = parseInt(maxRange.value);
      const left = (minV / maxValue) * 100;
      const right = (maxV / maxValue) * 100;
      progress.style.left = left + "%";
      progress.style.width = (right - left) + "%";
    }

    function setMin(v) {
      const maxValue = getMaxValue();
      v = Math.max(0, Math.min(v, maxValue - minGap));
      minRange.value = Math.round(v);
      if (minInput) minInput.value = Math.round(v);
    }

    function setMax(v) {
      const maxValue = getMaxValue();
      v = Math.min(maxValue, Math.max(v, parseInt(minRange.value) + minGap));
      maxRange.value = Math.round(v);
      if (maxInput) maxInput.value = Math.round(v);
    }

    function valueFromClientX(clientX) {
      const maxValue = getMaxValue();
      const rect = slider.getBoundingClientRect();
      const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      return Math.round(pct * maxValue);
    }

    let active = null;

    function onPointerDown(e) {
      e.preventDefault();
      const clientX = e.clientX || (e.touches && e.touches[0] && e.touches[0].clientX);
      const val = valueFromClientX(clientX);
      const dMin = Math.abs(val - parseInt(minRange.value));
      const dMax = Math.abs(val - parseInt(maxRange.value));
      active = dMin < dMax ? 'min' : 'max';
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      onPointerMove(e);
    }

    function onPointerMove(e) {
      const clientX = e.clientX || (e.touches && e.touches[0] && e.touches[0].clientX);
      const val = valueFromClientX(clientX);
      if (active === 'min') {
        const newMin = Math.min(val, parseInt(maxRange.value) - minGap);
        setMin(newMin);
      } else if (active === 'max') {
        const newMax = Math.max(val, parseInt(minRange.value) + minGap);
        setMax(newMax);
      }
      updateProgress();
      updatePriceFilter(parseInt(minRange.value), parseInt(maxRange.value));
    }

    function onPointerUp() {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      active = null;
    }

    slider.addEventListener('pointerdown', onPointerDown);

    if (minInput) {
      minInput.addEventListener('input', () => {
        let v = parseInt(minInput.value) || 0;
        v = Math.max(0, Math.min(v, parseInt(maxRange.value) - minGap));
        setMin(v);
        updateProgress();
        updatePriceFilter(parseInt(minRange.value), parseInt(maxRange.value));
      });
    }

    if (maxInput) {
      maxInput.addEventListener('input', () => {
        let v = parseInt(maxInput.value) || maxValue;
        v = Math.min(maxValue, Math.max(v, parseInt(minRange.value) + minGap));
        setMax(v);
        updateProgress();
        updatePriceFilter(parseInt(minRange.value), parseInt(maxRange.value));
      });
    }

    // initialize
    updateProgress();
  }

  function initAllRanges() {
    initRange({
      sliderId: 'priceSlider',
      minRangeId: 'minRange',
      maxRangeId: 'maxRange',
      progressId: 'progress',
      minInputId: 'minInput',
      maxInputId: 'maxInput'
    });

    initRange({
      sliderId: 'priceSliderDesktop',
      minRangeId: 'minRangeDesktop',
      maxRangeId: 'maxRangeDesktop',
      progressId: 'progressDesktop',
      minInputId: 'minInputDesktop',
      maxInputId: 'maxInputDesktop'
    });
  }

  // Note: initAllRanges() is now called from fetchProducts() after max values are set
  // This ensures sliders use the correct maxValue




   const button = document.getElementById("sortButton");
  const options = document.getElementById("sortOptions");
  const selectedText = document.getElementById("selectedText");
  const items = options.querySelectorAll("div[data-value]");

  button.addEventListener("click", () => {
    options.classList.toggle("hidden");
  });

  items.forEach(item => {
    item.addEventListener("click", () => {
      const value = item.dataset.value;
      sortBy = value;
      selectedText.textContent = item.textContent.trim();
      
      // Move checkmark and background to selected item only
      items.forEach(i => {
        let icon = i.querySelector("i");
        if (!icon) {
          // Create icon if it doesn't exist
          icon = document.createElement("i");
          icon.className = "fa fa-check text-sm text-green-600";
          i.appendChild(icon);
        }
        
        if (i.dataset.value === value) {
          icon.style.display = "block";
          i.classList.add("bg-gray-100");
        } else {
          icon.style.display = "none";
          i.classList.remove("bg-gray-100");
        }
      });
      
      options.classList.add("hidden");
      applyFilters();
    });
  });

  document.addEventListener("click", (e) => {
    if (!button.contains(e.target) && !options.contains(e.target)) {
      options.classList.add("hidden");
    }
  });
function showNotification(action, productName, message) {
  console.log("showNotification called:", action, productName, message);
  if (!action || !productName || !message) return;

  const notification = document.getElementById("notification");
  const messageEl = document.getElementById("notificationMessage");

  if (!notification || !messageEl) return;

  // Set message text
  messageEl.innerHTML = `
    <div class="font-semibold text-sm">${action}</div>
    <div class="text-gray-700 mt-1 text-sm">${productName} ${message}</div>
  `;

  // Show notification
  notification.classList.remove("opacity-0", "pointer-events-none");
  notification.classList.add("opacity-100");

  // Hide after 3 seconds
  setTimeout(() => {
    notification.classList.add("opacity-0", "pointer-events-none");
    notification.classList.remove("opacity-100");
  }, 3000);
}

});

