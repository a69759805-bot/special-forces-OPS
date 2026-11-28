// ELEMENTLAR
const track = document.getElementById("sliderTrack");
const slides = document.querySelectorAll(".banner");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const dotsContainer = document.getElementById("sliderDots");

let currentIndex = 1;
let autoPlay;


// DOTLARNI YARATISH
slides.forEach((slide, index) => {
    const dot = document.createElement("button");

    dot.className = "dot";
    dot.setAttribute("aria-label", `Banner ${index + 1}`);

    dot.addEventListener("click", () => {
        currentIndex = index;
        updateSlider();
        restartAutoPlay();
    });

    dotsContainer.appendChild(dot);
});


// SLAYDERNI YANGILASH
function updateSlider() {

    const slideWidth = slides[0].getBoundingClientRect().width;
    const gap = 25;

    const centerPosition = window.innerWidth / 2;

    const slidePosition =
        currentIndex * (slideWidth + gap);

    const offset =
        centerPosition - slidePosition - slideWidth / 2;

    track.style.transform = `translateX(${offset}px)`;

    // DOTLARNI YANGILASH
    document.querySelectorAll(".dot").forEach((dot, index) => {
        dot.classList.toggle(
            "active",
            index === currentIndex
        );
    });
}


// KEYINGI BANNER
function nextSlide() {

    currentIndex++;

    if (currentIndex >= slides.length) {
        currentIndex = 0;
    }

    updateSlider();
}


// OLDINGI BANNER
function previousSlide() {

    currentIndex--;

    if (currentIndex < 0) {
        currentIndex = slides.length - 1;
    }

    updateSlider();
}


// TUGMALAR
nextBtn.addEventListener("click", () => {
    nextSlide();
    restartAutoPlay();
});

prevBtn.addEventListener("click", () => {
    previousSlide();
    restartAutoPlay();
});


// AVTOMATIK ALMASHTIRISH
function startAutoPlay() {

    autoPlay = setInterval(() => {
        nextSlide();
    }, 4500);

}

function stopAutoPlay() {
    clearInterval(autoPlay);
}

function restartAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
}


// MOUSE BANNER USTIDA BO'LSA
const bannerSection = document.querySelector(".banner-section");

bannerSection.addEventListener("mouseenter", stopAutoPlay);

bannerSection.addEventListener("mouseleave", startAutoPlay);


// TELEFONDA SURISH
let touchStartX = 0;

bannerSection.addEventListener("touchstart", (event) => {
    touchStartX = event.touches[0].clientX;
});

bannerSection.addEventListener("touchend", (event) => {

    const touchEndX = event.changedTouches[0].clientX;

    if (touchStartX - touchEndX > 50) {
        nextSlide();
        restartAutoPlay();
    }

    if (touchEndX - touchStartX > 50) {
        previousSlide();
        restartAutoPlay();
    }
});


// EKRAN O'LCHAMI O'ZGARGANDA
window.addEventListener("resize", updateSlider);


// SAYT ISHGA TUSHISHI
window.addEventListener("load", () => {

    updateSlider();

    startAutoPlay();

    console.log("Oqtepa Lavash website loaded!");

});
// ===== SIDEBAR =====

const sidebar = document.getElementById("sidebar");

const openSidebar = document.getElementById("openSidebar");

const closeSidebar = document.getElementById("closeSidebar");

const categoryItems = document.querySelectorAll(".category-item");

const productSections = document.querySelectorAll(".product-section");


// SIDEBARNI OCHISH
openSidebar.addEventListener("click", () => {
    sidebar.classList.add("open");
    document.body.style.overflow = "hidden";
});


// SIDEBARNI YOPISH
function hideSidebar() {
    sidebar.classList.remove("open");
    document.body.style.overflow = "";
}

closeSidebar.addEventListener("click", hideSidebar);


// KATEGORIYANI BOSISH
categoryItems.forEach(item => {

    item.addEventListener("click", function(event) {

        event.preventDefault();

        const targetId = this.getAttribute("href");

        const targetSection = document.querySelector(targetId);

        // ACTIVE CLASS
        categoryItems.forEach(category => {
            category.classList.remove("active");
        });

        this.classList.add("active");

        // ANIMATSIYA BILAN O'TISH
        if (targetSection) {

            targetSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }

        // MOBILDA SIDEBARNI YOPISH
        if (window.innerWidth <= 850) {
            hideSidebar();
        }

    });

});


// SCROLL BO'LGANDA KATEGORIYANI ANIQLASH
const sectionObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            const currentId = entry.target.id;

            categoryItems.forEach(item => {

                item.classList.toggle(
                    "active",
                    item.getAttribute("href") === "#" + currentId
                );

            });

        }

    });

}, {
    threshold: 0.25,
    rootMargin: "-100px 0px -45% 0px"
});


// BO'LIMLARNI KUZATISH
productSections.forEach(section => {
    sectionObserver.observe(section);
});


// ESC BOSILGANDA YOPISH
document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        hideSidebar();
    }

});


// EKRAN KATTALIGI O'ZGARGANDA
window.addEventListener("resize", () => {

    if (window.innerWidth > 850) {
        hideSidebar();
    }

});
// ===== SIDEBAR KATEGORIYA ANIMATSIYASI =====

document.addEventListener("DOMContentLoaded", function () {
  const categoryLinks = document.querySelectorAll(".category-item");
  const productSections = document.querySelectorAll(".product-section");

  // Kategoriya bosilganda kerakli bo'limga o'tish
  categoryLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      const targetId = link.getAttribute("href");
      const targetSection = document.querySelector(targetId);

      if (!targetSection) return;

      event.preventDefault();

      targetSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      categoryLinks.forEach(function (item) {
        item.classList.remove("active");
      });

      link.classList.add("active");
    });
  });

  // Admin paneldan saqlangan menyuni asosiy katalogda ko‘rsatish.
  function renderManagedProducts() {
    const catalog = document.getElementById("catalog");
    if (!catalog || !window.OQTEPA_CATEGORIES) return;

    let products;
    try {
      const saved = localStorage.getItem("oqtepa-products-v1");
      if (saved === null) return;
      products = JSON.parse(saved);
      if (!Array.isArray(products)) throw new Error("Mahsulotlar ro‘yxati noto‘g‘ri formatda.");
    } catch (error) {
      console.error("Admin panel mahsulotlarini yuklab bo‘lmadi:", error);
      return;
    }

    window.OQTEPA_CATEGORIES.forEach(category => {
      const section = catalog.querySelector("#" + category.id);
      if (!section) return;
      let grid = section.querySelector(".product-grid");
      if (!grid) {
        grid = document.createElement("div");
        grid.className = "product-grid";
        section.appendChild(grid);
      }

      grid.replaceChildren();
      const categoryProducts = products.filter(product => product.category === category.id && product.available);
      categoryProducts.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";
        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.loading = "lazy";
        const info = document.createElement("div");
        info.className = "product-info";
        const name = document.createElement("h3");
        name.textContent = product.name;
        const price = document.createElement("p");
        price.textContent = new Intl.NumberFormat("uz-UZ").format(Number(product.price)) + " so‘m";
        const button = document.createElement("button");
        button.className = "add-btn";
        button.type = "button";
        button.textContent = "Tanlash";
        info.append(name, price, button);
        card.append(image, info);
        grid.appendChild(card);
      });

      if (categoryProducts.length === 0) {
        const empty = document.createElement("p");
        empty.className = "catalog-empty";
        empty.textContent = "Bu kategoriyada hozircha mahsulot yo‘q.";
        grid.appendChild(empty);
      }
    });
  }

  renderManagedProducts();
  window.addEventListener("storage", event => {
    if (event.key === "oqtepa-products-v1" && event.newValue !== null) renderManagedProducts();
  });

  // Sahifa aylantirilganda faol kategoriyani aniqlash
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const currentId = entry.target.id;

            categoryLinks.forEach(function (link) {
              link.classList.toggle(
                "active",
                link.getAttribute("href") === "#" + currentId
              );
            });
          }
        });
      },
      {
        rootMargin: "-20% 0px -65% 0px"
      }
    );

    productSections.forEach(function (section) {
      observer.observe(section);
    });
  }

  // Mahsulot tugmalari
  document.querySelectorAll(".add-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      const productCard = button.closest(".product-card");
      const productName = productCard.querySelector("h3").textContent;

      button.textContent = "Tanlandi ✓";

      setTimeout(function () {
        button.textContent = "Tanlash";
      }, 1300);

      console.log(productName + " tanlandi");
    });
  });
});