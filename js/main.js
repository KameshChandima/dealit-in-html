(function () {
  const END_AT_MAP_KEY = "dealit.endAtById";
  const END_AT_BASE_KEY = "dealit.endAtBase";
  const AUTH_USER_KEY = "dealit.currentUser";
  const MAX_DURATION_MS = 3 * 24 * 60 * 60 * 1000;
  const DUMMY_ACCOUNTS = [
    {
      role: "buyer",
      firstName: "Kamesh",
      lastName: "Chandima",
      email: "buyer@dealit.test",
      mobile: "+94 77 123 4567",
      password: "Dealit123!",
    },
    {
      role: "admin",
      firstName: "Admin",
      lastName: "User",
      email: "admin@dealit.test",
      mobile: "+94 70 999 8888",
      password: "Dealit123!",
    },
  ];
  const NAVBAR_NOTIFICATIONS = {
    guest: [
      {
        id: "guest-1",
        tone: "cyan",
        title: "Welcome to Deal It",
        message: "Explore live auctions and learn how bidding works.",
        time: "Just now",
        read: false,
      },
      {
        id: "guest-2",
        tone: "emerald",
        title: "Live auctions are open",
        message: "Join the action and place your first bid today.",
        time: "10 min ago",
        read: false,
      },
      {
        id: "guest-3",
        tone: "amber",
        title: "Premium lots ending soon",
        message: "Several featured auctions are closing today.",
        time: "18 min ago",
        read: false,
      },
    ],
    buyer: [
      {
        id: "buyer-1",
        tone: "rose",
        title: "You've been outbid!",
        message: "Someone placed a higher bid on Rolex Submariner.",
        time: "2 min ago",
        read: false,
      },
      {
        id: "buyer-2",
        tone: "emerald",
        title: "Congratulations!",
        message: "You won the auction for Omega Speedmaster.",
        time: "1 hour ago",
        read: false,
      },
      {
        id: "buyer-3",
        tone: "amber",
        title: "Auction ending soon",
        message: "Patek Philippe closes in 30 minutes.",
        time: "30 min ago",
        read: false,
      },
    ],
    admin: [
      {
        id: "admin-1",
        tone: "violet",
        title: "Admin digest ready",
        message: "Daily moderation and transaction summary is available.",
        time: "4 min ago",
        read: false,
      },
      {
        id: "admin-2",
        tone: "amber",
        title: "Support queue updated",
        message: "Three tickets need review.",
        time: "48 min ago",
        read: false,
      },
      {
        id: "admin-3",
        tone: "cyan",
        title: "Payment confirmed",
        message: "Settlement batch completed successfully.",
        time: "2 hours ago",
        read: false,
      },
    ],
  };

  function hoistIncludedStyles(root, baseUrl = window.location.href) {
    root.querySelectorAll('link[rel="stylesheet"][href]').forEach((link) => {
      const href = link.getAttribute("href");
      if (!href) return;
      const absoluteHref = new URL(href, baseUrl).href;
      const alreadyLoaded = Array.from(document.head.querySelectorAll('link[rel="stylesheet"][href]')).some(
        (existing) => existing.href === absoluteHref,
      );
      if (!alreadyLoaded) {
        const headLink = document.createElement("link");
        headLink.rel = "stylesheet";
        headLink.href = absoluteHref;
        document.head.appendChild(headLink);
      }
      link.remove();
    });
  }

  async function injectIncludes(root = document) {
    const includeTargets = Array.from(root.querySelectorAll("[data-include]"));
    if (!includeTargets.length) return;

    await Promise.all(
      includeTargets.map(async (node) => {
        const path = node.getAttribute("data-include");
        if (!path) return;
        try {
          const response = await fetch(path);
          if (!response.ok) throw new Error(path);
          node.innerHTML = await response.text();
          node.removeAttribute("data-include");
          hoistIncludedStyles(node, response.url);
          await injectIncludes(node);
        } catch (error) {
          node.innerHTML = "";
          console.error("Failed to include partial:", path, error);
        }
      }),
    );
  }

  function hydrateBidControls(root = document) {
    const template = document.getElementById("bidControlTemplate");
    if (!template) return;

    root.querySelectorAll("[data-bid-control]:not([data-bid-control-ready])").forEach((control) => {
      const fragment = template.content.cloneNode(true);
      const input = fragment.querySelector(".bid-control__input");
      const button = fragment.querySelector(".bid-control__button");
      const label = fragment.querySelector("[data-bid-control-label]");

      const addClasses = (element, classNames) => {
        if (!element || !classNames) return;
        classNames.split(/\s+/).filter(Boolean).forEach((className) => element.classList.add(className));
      };

      const setBooleanAttr = (element, attrName) => {
        if (!element || !attrName) return;
        element.setAttribute(attrName, "");
      };

      addClasses(input, control.getAttribute("data-bid-input-class"));
      addClasses(button, control.getAttribute("data-bid-button-class"));

      const inputId = control.getAttribute("data-bid-input-id");
      const placeholder = control.getAttribute("data-bid-placeholder");
      const authOpen = control.getAttribute("data-bid-auth-open");
      const isEnded = control.getAttribute("data-bid-ended") === "true";
      if (inputId && input) input.id = inputId;
      if (placeholder && input) input.placeholder = placeholder;
      if (authOpen && button) button.setAttribute("data-auth-open", authOpen);

      if (isEnded) {
        control.classList.add("is-ended");
        if (input) {
          input.type = "text";
          input.disabled = true;
          input.readOnly = true;
          input.value = placeholder || "Auction ended";
        }
        if (button) {
          button.disabled = true;
          const buttonLabel = label || button;
          buttonLabel.textContent = "Ended";
        }
      }

      setBooleanAttr(input, control.getAttribute("data-bid-input-attr"));
      setBooleanAttr(button, control.getAttribute("data-bid-button-attr"));
      setBooleanAttr(label, control.getAttribute("data-bid-label-attr"));

      control.appendChild(fragment);
      control.setAttribute("data-bid-control-ready", "true");
    });
  }

  function ensureThemeOverrideStyles() {
    const href = "/css/components/theme-overrides.css?v=20260430a";
    const absoluteHref = new URL(href, window.location.href).href;
    let link = Array.from(document.head.querySelectorAll('link[rel="stylesheet"][href]')).find(
      (candidate) => candidate.href === absoluteHref,
    );

    if (!link) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
    }

    document.head.appendChild(link);
  }

  function getStableBaseNow() {
    const raw = window.localStorage.getItem(END_AT_BASE_KEY);
    const parsed = raw ? Number(raw) : Number.NaN;
    if (Number.isFinite(parsed) && parsed > 0 && parsed + MAX_DURATION_MS > Date.now()) {
      return parsed;
    }
    const now = Date.now();
    window.localStorage.setItem(END_AT_BASE_KEY, String(now));
    return now;
  }

  function loadEndAtMap() {
    try {
      const raw = window.localStorage.getItem(END_AT_MAP_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveEndAtMap(map) {
    window.localStorage.setItem(END_AT_MAP_KEY, JSON.stringify(map));
  }

  function getStoredUser() {
    try {
      const raw = window.localStorage.getItem(AUTH_USER_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
      return null;
    }
  }

  function setStoredUser(user) {
    if (!user) {
      window.localStorage.removeItem(AUTH_USER_KEY);
      return;
    }
    window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  }

  function getDisplayName(user) {
    if (!user) return "";
    return [user.firstName, user.lastName].filter(Boolean).join(" ").trim() || user.email;
  }

  function getUserInitials(user) {
    const label = getDisplayName(user);
    if (!label) return "DU";
    return label
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  }

  function getUserRoleLabel(user) {
    if (!user || !user.role) return "Guest Account";
    return user.role === "admin" ? "Admin Account" : "Buyer Account";
  }

  function getNotificationState() {
    try {
      const raw = window.localStorage.getItem("dealit.navNotifications");
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === "object") return parsed;
    } catch {}
    return JSON.parse(JSON.stringify(NAVBAR_NOTIFICATIONS));
  }

  function setNotificationState(state) {
    window.localStorage.setItem("dealit.navNotifications", JSON.stringify(state));
  }

  function getActiveNotificationBucket() {
    const user = getStoredUser();
    const state = getNotificationState();
    if (!user) return { state, key: "guest" };
    return { state, key: user.role === "admin" ? "admin" : "buyer" };
  }

  function renderNavbarNotifications() {
    const list = document.querySelector("[data-notification-list]");
    const badge = document.querySelector("[data-notification-badge]");
    const mobileBadge = document.querySelector("[data-notification-mobile-badge]");
    const mobileCount = document.querySelector("[data-notification-mobile-count]");
    const unreadLabel = document.querySelector("[data-notification-unread]");
    if (!list || !badge || !mobileBadge || !mobileCount || !unreadLabel) return;

    const { state, key } = getActiveNotificationBucket();
    const items = Array.isArray(state[key]) ? state[key] : [];
    const unread = items.filter((item) => !item.read).length;

    badge.textContent = String(unread);
    badge.classList.toggle("d-none", unread === 0);
    mobileCount.textContent = String(unread);
    mobileCount.classList.toggle("d-none", unread === 0);
    mobileBadge.textContent = unread === 0 ? "No unread" : `${unread} unread`;
    unreadLabel.textContent = unread === 0 ? "All caught up" : `${unread} unread`;

    list.innerHTML = items.length
      ? items
          .map(
            (item) => `
              <article class="auction-notification-item${item.read ? "" : " is-unread"}" data-notification-id="${item.id}">
                <span class="auction-notification-item__icon is-${item.tone}" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3a5 5 0 0 0-5 5v2.18c0 .53-.21 1.04-.59 1.41L5 13v1h14v-1l-1.41-1.41a2 2 0 0 1-.59-1.41V8a5 5 0 0 0-5-5Z"/>
                    <path d="M9.5 19a2.5 2.5 0 0 0 5 0"/>
                  </svg>
                </span>
                <div class="auction-notification-item__copy">
                  <h4>${item.title}</h4>
                  <p>${item.message}</p>
                  <span>${item.time}</span>
                </div>
                <div class="auction-notification-item__actions">
                  <button type="button" aria-label="Mark read" data-notification-read="${item.id}">
                    <svg viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg>
                  </button>
                  <button type="button" aria-label="Delete notification" data-notification-delete="${item.id}">
                    <svg viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                  </button>
                </div>
              </article>
            `,
          )
          .join("")
      : `
        <div class="auction-notification-empty">
          <svg viewBox="0 0 24 24"><path d="M9.5 19a2.5 2.5 0 0 0 5 0"/><path d="M6.3 6.3 17.7 17.7"/><path d="M10.6 5.1A5 5 0 0 1 17 10v.18c0 .53.21 1.04.59 1.41L19 13v1H8.4"/><path d="M4 4 20 20"/></svg>
          <strong>No notifications</strong>
          <span>You're all caught up!</span>
        </div>
      `;
  }

  function renderAuthState() {
    const user = getStoredUser();
    const guestOnly = document.querySelectorAll("[data-guest-only]");
    const authOnly = document.querySelectorAll("[data-auth-only]");
    const userName = document.querySelectorAll("[data-auth-user-name]");
    const userInitials = document.querySelectorAll("[data-auth-user-initials]");
    const userRole = document.querySelectorAll("[data-auth-user-role]");
    const userContact = document.querySelectorAll("[data-auth-user-contact]");
    const userEmail = document.querySelectorAll("[data-auth-user-email]");

    guestOnly.forEach((node) => {
      node.classList.toggle("d-none", Boolean(user));
    });

    authOnly.forEach((node) => {
      node.classList.toggle("d-none", !user);
    });

    userName.forEach((node) => {
      node.textContent = user ? getDisplayName(user) : "John Doe";
    });

    userInitials.forEach((node) => {
      node.textContent = user ? getUserInitials(user) : "JD";
    });

    userRole.forEach((node) => {
      node.textContent = user ? getUserRoleLabel(user) : "Guest Account";
    });

    userContact.forEach((node) => {
      node.textContent = user?.mobile || "+94 77 123 4567";
    });

    userEmail.forEach((node) => {
      node.textContent = user?.email || "buyer@dealit.test";
    });

    renderNavbarNotifications();
  }

  function isLoggedIn() {
    return Boolean(getStoredUser());
  }

  function bindAuthSession() {
    renderAuthState();
  }

  function applyTheme(theme) {
    const nextTheme = theme === "light" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    document.documentElement.classList.toggle("light", nextTheme === "light");
    document.documentElement.setAttribute("data-bs-theme", nextTheme);
    document.body.classList.toggle("theme-light", nextTheme === "light");
    document.body.classList.toggle("theme-dark", nextTheme !== "light");
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-pressed", String(nextTheme === "light"));
      button.setAttribute("title", `Switch to ${nextTheme === "light" ? "dark" : "light"} theme`);
    });
  }

  function setTheme(theme) {
    window.localStorage.setItem("theme", theme);
    applyTheme(theme);
  }

  function initTheme() {
    const stored = window.localStorage.getItem("theme") || window.localStorage.getItem("dealit.theme");
    applyTheme(stored === "light" ? "light" : "dark");
  }

  function closeNavbarPanels() {
    document.querySelectorAll("[data-nav-panel]").forEach((panel) => {
      panel.hidden = true;
    });
    document.querySelectorAll("[data-nav-trigger]").forEach((button) => {
      button.setAttribute("aria-expanded", "false");
      button.classList.remove("is-active");
    });
    document.querySelector("[data-nav-backdrop]")?.setAttribute("hidden", "");
  }

  function toggleNavbarPanel(button, panelName) {
    const panel = document.querySelector(`[data-nav-panel="${panelName}"]`);
    if (!button || !panel) return;
    const next = panel.hidden;
    closeNavbarPanels();
    panel.hidden = !next;
    button.setAttribute("aria-expanded", next ? "true" : "false");
    button.classList.toggle("is-active", next);
    const isMobile = window.matchMedia("(max-width: 767.98px)").matches;
    if (next && isMobile) document.querySelector("[data-nav-backdrop]")?.removeAttribute("hidden");
  }

  const NAVBAR_SEARCH_ITEMS = [
    {
      title: "TAG Heuer Carrera",
      category: "Watches",
      image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=240&q=80&fm=jpg",
    },
    {
      title: "Panerai Submersible",
      category: "Watches",
      image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=240&q=80&fm=jpg",
    },
    {
      title: "Rolex Submariner",
      category: "Watches",
      image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=240&q=80&fm=jpg",
    },
    {
      title: "Omega Speedmaster",
      category: "Watches",
      image: "https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=240&q=80&fm=jpg",
    },
    {
      title: "Cartier Santos Chronograph",
      category: "Luxury Watches",
      image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=240&q=80&fm=jpg",
    },
  ];

  function renderNavbarSearchResults(items) {
    const results = document.querySelector("[data-navbar-search-results]");
    const empty = document.querySelector("[data-navbar-search-empty]");
    if (!results || !empty) return;

    results.innerHTML = items.map((item) => `
      <button
        class="auction-search-result"
        type="button"
        data-lot-modal-open
        data-lot-title="${item.title}"
        data-lot-subtitle="${item.category}"
        data-lot-price="View details"
        data-lot-description="Premium item in verified condition, available through the Deal It live marketplace."
        data-lot-image="${item.image}"
        data-lot-specs='["Category: ${item.category}","Status: Live","Search: Trending"]'
      >
        <span>
          <img src="${item.image}" alt="${item.title}" loading="lazy" decoding="async">
        </span>
        <span>
          <strong>${item.title}</strong>
          <span>${item.category}</span>
        </span>
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
        </span>
      </button>
    `).join("");

    empty.hidden = items.length > 0;
    results.hidden = items.length === 0;
  }

  function bindNavbarSearch() {
    const overlay = document.querySelector("[data-navbar-search-overlay]");
    const dialogInput = document.querySelector("[data-navbar-search-input]");
    if (!overlay || !dialogInput) return;
    overlay.querySelector(".auction-search-modal__form")?.addEventListener("submit", (event) => {
      event.preventDefault();
    });

    const openSearch = (value = "") => {
      closeNavbarPanels();
      overlay.hidden = false;
      document.body.style.overflow = "hidden";
      dialogInput.value = value;
      renderNavbarSearchResults(
        NAVBAR_SEARCH_ITEMS.filter((item) =>
          `${item.title} ${item.category}`.toLowerCase().includes(value.trim().toLowerCase()),
        ),
      );
      document.querySelector("[data-mobile-drawer-backdrop]")?.setAttribute("hidden", "");
      document.querySelector("[data-mobile-drawer]")?.setAttribute("hidden", "");
      window.requestAnimationFrame(() => dialogInput.focus());
    };

    const closeSearch = () => {
      overlay.hidden = true;
      dialogInput.value = "";
      document.body.style.overflow = "";
    };

    document.querySelectorAll("[data-navbar-search-open]").forEach((input) => {
      input.addEventListener("click", () => openSearch(input.value || ""));
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          openSearch(input.value || "");
        }
      });
    });

    dialogInput.addEventListener("input", () => {
      const query = dialogInput.value.trim().toLowerCase();
      const filtered = NAVBAR_SEARCH_ITEMS.filter((item) =>
        `${item.title} ${item.category}`.toLowerCase().includes(query),
      );
      renderNavbarSearchResults(filtered);
    });

    overlay.querySelectorAll("[data-navbar-search-close]").forEach((button) => {
      button.addEventListener("click", closeSearch);
    });

    overlay.addEventListener("click", (event) => {
      const card = event.target.closest(".auction-search-result");
      if (!card) return;
      closeSearch();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !overlay.hidden) closeSearch();
    });

    renderNavbarSearchResults(NAVBAR_SEARCH_ITEMS);
  }

  function bindNavbar() {
    initTheme();
    renderNavbarNotifications();
    bindNavbarSearch();
    const header = document.querySelector("[data-site-header]");
    const mobileDrawerBackdrop = document.querySelector("[data-mobile-drawer-backdrop]");
    const mobileDrawer = document.querySelector("[data-mobile-drawer]");
    const navBackdrop = document.querySelector("[data-nav-backdrop]");
    const contactModal = document.querySelector("[data-contact-modal]");
    const logoutModal = document.querySelector("[data-logout-modal]");
    let lastFocusedBeforeDrawer = null;

    const syncScrolled = () => {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 20);
    };

    const closeMobileDrawer = () => {
      if (mobileDrawerBackdrop) mobileDrawerBackdrop.hidden = true;
      if (mobileDrawer) mobileDrawer.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedBeforeDrawer instanceof HTMLElement) lastFocusedBeforeDrawer.focus();
    };

    const trapDrawerFocus = (event) => {
      if (event.key !== "Tab" || !mobileDrawerBackdrop || mobileDrawerBackdrop.hidden || !mobileDrawer) return;
      const focusables = Array.from(mobileDrawer.querySelectorAll("button, [href], input, [tabindex]:not([tabindex='-1'])"))
        .filter((node) => !node.hasAttribute("disabled"));
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const openContactModal = () => {
      if (!contactModal) return;
      contactModal.hidden = false;
      document.body.style.overflow = "hidden";
    };

    const closeContactModal = () => {
      if (!contactModal) return;
      contactModal.hidden = true;
      document.body.style.overflow = "";
    };

    const openLogoutModal = () => {
      if (!logoutModal) return;
      logoutModal.hidden = false;
      document.body.style.overflow = "hidden";
    };

    const closeLogoutModal = () => {
      if (!logoutModal) return;
      logoutModal.hidden = true;
      document.body.style.overflow = "";
    };

    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        const next = document.documentElement.classList.contains("light") ? "dark" : "light";
        setTheme(next);
      });
    });

    document.querySelectorAll("[data-nav-trigger]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        toggleNavbarPanel(button, button.getAttribute("data-nav-trigger"));
      });
    });

    document.querySelectorAll("[data-nav-link]").forEach((button) => {
      button.addEventListener("click", () => {
        document.querySelectorAll("[data-nav-link]").forEach((link) => link.classList.remove("is-active"));
        button.classList.add("is-active");
      });
    });

    document.querySelectorAll("[data-nav-trigger-mobile]").forEach((button) => {
      button.addEventListener("click", () => {
        const target = button.getAttribute("data-nav-trigger-mobile");
        if (target === "wallet" && !isLoggedIn()) return;
        toggleNavbarPanel(document.querySelector(`[data-nav-trigger="${target}"]`), target);
      });
    });

    document.querySelectorAll("[data-panel-close]").forEach((button) => {
      button.addEventListener("click", closeNavbarPanels);
    });

    document.querySelector("[data-mark-all-read]")?.addEventListener("click", () => {
      const { state, key } = getActiveNotificationBucket();
      state[key] = (state[key] || []).map((item) => ({ ...item, read: true }));
      setNotificationState(state);
      renderNavbarNotifications();
    });

    document.querySelector("[data-notification-list]")?.addEventListener("click", (event) => {
      const readButton = event.target.closest("[data-notification-read]");
      const deleteButton = event.target.closest("[data-notification-delete]");
      const item = event.target.closest("[data-notification-id]");
      if (!item && !readButton && !deleteButton) return;
      const { state, key } = getActiveNotificationBucket();
      const id = readButton?.getAttribute("data-notification-read")
        || deleteButton?.getAttribute("data-notification-delete")
        || item?.getAttribute("data-notification-id");
      if (!id) return;
      if (deleteButton) {
        state[key] = (state[key] || []).filter((entry) => entry.id !== id);
      } else {
        state[key] = (state[key] || []).map((entry) => (entry.id === id ? { ...entry, read: true } : entry));
      }
      setNotificationState(state);
      renderNavbarNotifications();
    });

    document.querySelector("[data-mobile-drawer-toggle]")?.addEventListener("click", (event) => {
      lastFocusedBeforeDrawer = event.currentTarget;
      if (mobileDrawerBackdrop) mobileDrawerBackdrop.hidden = false;
      if (mobileDrawer) {
        mobileDrawer.hidden = false;
        document.body.style.overflow = "hidden";
        window.requestAnimationFrame(() => {
          mobileDrawer.querySelector("button")?.focus();
        });
      }
    });

    document.querySelectorAll("[data-mobile-drawer-close]").forEach((button) => {
      button.addEventListener("click", closeMobileDrawer);
    });

    mobileDrawerBackdrop?.addEventListener("click", (event) => {
      if (event.target === mobileDrawerBackdrop) closeMobileDrawer();
    });

    navBackdrop?.addEventListener("click", closeNavbarPanels);

    document.querySelectorAll("[data-contact-open]").forEach((button) => {
      button.addEventListener("click", () => {
        closeNavbarPanels();
        closeMobileDrawer();
        openContactModal();
      });
    });

    document.querySelectorAll("[data-contact-close]").forEach((button) => {
      button.addEventListener("click", closeContactModal);
    });

    contactModal?.addEventListener("click", (event) => {
      if (event.target === contactModal) closeContactModal();
    });

    document.querySelectorAll("[data-logout-open]").forEach((button) => {
      button.addEventListener("click", () => {
        closeNavbarPanels();
        closeMobileDrawer();
        openLogoutModal();
      });
    });

    document.querySelector("[data-logout-cancel]")?.addEventListener("click", closeLogoutModal);
    document.querySelector("[data-logout-confirm]")?.addEventListener("click", () => {
      setStoredUser(null);
      renderAuthState();
      closeLogoutModal();
      closeNavbarPanels();
    });

    logoutModal?.addEventListener("click", (event) => {
      if (event.target === logoutModal) closeLogoutModal();
    });

    document.addEventListener("click", (event) => {
      const insidePanel = event.target.closest("[data-nav-panel], [data-nav-trigger]");
      if (!insidePanel) closeNavbarPanels();
    });

    window.addEventListener("scroll", syncScrolled, { passive: true });
    syncScrolled();

    document.addEventListener("keydown", (event) => {
      trapDrawerFocus(event);
      if (event.key === "Escape") {
        closeNavbarPanels();
        closeMobileDrawer();
        closeContactModal();
        closeLogoutModal();
      }
    });
  }

  function seededDurationMs(id) {
    const options = [
      15 * 60 * 1000,
      20 * 60 * 1000,
      60 * 60 * 1000,
      5 * 60 * 60 * 1000,
      12 * 60 * 60 * 1000,
      24 * 60 * 60 * 1000,
      3 * 24 * 60 * 60 * 1000,
    ];
    const seed = Array.from(id).reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return options[seed % options.length];
  }

  function getOrCreateEndAt(id) {
    const baseNow = getStableBaseNow();
    const endAtMap = loadEndAtMap();
    const existing = endAtMap[id];
    if (Number.isFinite(existing) && existing > Date.now()) {
      return existing;
    }
    const next = baseNow + seededDurationMs(id);
    endAtMap[id] = next;
    saveEndAtMap(endAtMap);
    return next;
  }

  function formatCountdown(msLeft) {
    const totalSeconds = Math.max(0, Math.floor(msLeft / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (value) => String(value).padStart(2, "0");
    return `${days}D ${pad(hours)}H ${pad(minutes)}M ${pad(seconds)}S`;
  }

  function bindCountdowns() {
    const pills = Array.from(document.querySelectorAll("[data-countdown-id]"));
    if (!pills.length) return;

    const render = () => {
      pills.forEach((pill) => {
        const id = pill.getAttribute("data-countdown-id");
        if (!id) return;
        const endAt = getOrCreateEndAt(id);
        const left = Math.max(0, endAt - Date.now());
        const progressEl = document.querySelector(`[data-countdown-progress="${id}"]`);

        pill.classList.remove("is-warning", "is-danger");
        if (left <= 30 * 60 * 1000) {
          pill.classList.add("is-danger");
        } else if (left <= 60 * 60 * 1000) {
          pill.classList.add("is-warning");
        }

        pill.textContent = left <= 0 ? "Ended" : formatCountdown(left);

        if (progressEl) {
          const total = seededDurationMs(id);
          const progress = total > 0 ? Math.min(100, Math.max(0, (1 - left / total) * 100)) : 100;
          progressEl.style.width = `${progress}%`;
        }
      });
    };

    render();
    window.setInterval(render, 1000);
  }

  function bindHeroSection() {
    const hero = document.querySelector("[data-hero]");
    if (!hero) return;

    const HERO_PREMIUM_END_KEY = "dealit.heroPremiumEndAt";
    const HERO_PREMIUM_WINDOW_MS = (19 * 60 * 60 + 43) * 1000;
    const tokenCostPerBid = 5;
    const heroImages = [
      "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
      "https://cdn.shopify.com/s/files/1/0125/7792/files/3144.1HV-Microshot_large.png?v=1695303221",
      "https://www.jurawatches.co.uk/cdn/shop/products/IWCWatchAquatimerEditionExpeditionCharlesDarwinIW3795031.png?height=900&v=1606747527",
    ];

    const imageEl = hero.querySelector("[data-hero-image]");
    const dotsWrap = hero.querySelector("[data-hero-dots]");
    const prevBtn = hero.querySelector("[data-hero-prev]");
    const nextBtn = hero.querySelector("[data-hero-next]");
    const bidInput = hero.querySelector("[data-hero-bid-input]");
    const bidSubmit = hero.querySelector("[data-hero-bid-submit]");
    const infoToggle = hero.querySelector("[data-hero-info-toggle]");
    const infoPopover = hero.querySelector("[data-hero-info-popover]");
    const tokensLeftEl = hero.querySelector("[data-hero-tokens-left]");
    const warningEl = hero.querySelector("[data-hero-warning]");
    const errorEl = hero.querySelector("[data-hero-error]");
    const resultBackdrop = hero.querySelector("[data-hero-result-backdrop]");
    const resultTitle = hero.querySelector("[data-hero-result-title]");
    const resultMessage = hero.querySelector("[data-hero-result-message]");
    const resultSpent = hero.querySelector("[data-hero-result-spent]");
    const resultLeft = hero.querySelector("[data-hero-result-left]");
    const resultClose = hero.querySelector("[data-hero-result-close]");
    const endLabel = hero.querySelector("[data-hero-end-label]");
    const endPrefix = hero.querySelector("[data-hero-end-prefix]");
    const hoursEl = hero.querySelector("[data-hero-hours]");
    const secondsEl = hero.querySelector("[data-hero-seconds]");
    const seekbar = hero.querySelector("[data-hero-seekbar]");
    const countdown = hero.querySelector("[data-hero-countdown]");
    const detailButton = hero.querySelector("[data-hero-open-detail]");
    const badge = hero.querySelector("[data-hero-badge]");
    const timeLabel = hero.querySelector("[data-hero-time-label]");
    const bidLabel = hero.querySelector("[data-hero-bid-label]");

    let imageIndex = 0;
    let tokensLeft = 0;
    let existingBids = [100, 150, 200];
    let autoplayId = 0;

    function pad(value) {
      return String(value).padStart(2, "0");
    }

    function getHeroPremiumEndAt() {
      const stored = Number(window.localStorage.getItem(HERO_PREMIUM_END_KEY) || "0");
      if (Number.isFinite(stored) && stored > Date.now()) return stored;
      const next = Date.now() + HERO_PREMIUM_WINDOW_MS;
      window.localStorage.setItem(HERO_PREMIUM_END_KEY, String(next));
      return next;
    }

    function renderImage() {
      if (!imageEl || !detailButton) return;
      const src = heroImages[imageIndex];
      imageEl.src = src;
      detailButton.dataset.lotImage = src;
      const dots = dotsWrap.querySelectorAll("button");
      dots.forEach((dot, index) => {
        dot.classList.toggle("is-active", index === imageIndex);
      });
    }

    function showResult(type, title, message, spent) {
      if (!resultBackdrop || !resultTitle || !resultMessage || !resultSpent || !resultLeft) return;
      resultBackdrop.hidden = false;
      resultTitle.textContent = title;
      resultTitle.classList.toggle("is-error", type === "error");
      resultMessage.textContent = message;
      resultSpent.textContent = String(spent);
      resultLeft.textContent = String(tokensLeft);
    }

    function hideResult() {
      if (resultBackdrop) resultBackdrop.hidden = true;
    }

    function updateTokens() {
      if (tokensLeftEl) tokensLeftEl.textContent = String(tokensLeft);
    }

    function validateDuplicateWarning() {
      if (!bidInput || !warningEl) return;
      const amount = Number(bidInput.value || "0");
      if (Number.isFinite(amount) && amount > 0 && existingBids.includes(amount)) {
        warningEl.textContent = "This amount already exists - tokens will still be charged.";
      } else {
        warningEl.textContent = "";
      }
    }

    function renderCountdown() {
      const endAt = getHeroPremiumEndAt();
      const now = Date.now();
      const left = Math.max(0, endAt - now);
      const totalSeconds = Math.floor(left / 1000);
      const hh = Math.floor(totalSeconds / 3600);
      const ss = totalSeconds % 60;

      if (hoursEl) hoursEl.textContent = pad(hh);
      if (secondsEl) secondsEl.textContent = pad(ss);
      if (endPrefix) endPrefix.textContent = "Ends";
      if (timeLabel) timeLabel.textContent = "Limited Time Left";
      if (badge) badge.textContent = "✦ Premium Hot Deal";
      if (endLabel) endLabel.textContent = "Apr 30, 2026, 12:04 PM";

      hero.classList.remove("is-ended");
      if (bidInput) {
        bidInput.disabled = false;
        bidInput.placeholder = "Enter amount";
      }
      if (bidSubmit) bidSubmit.disabled = false;
      if (bidLabel) bidLabel.textContent = "Bid";
      if (infoToggle) infoToggle.disabled = false;

      if (countdown) {
        countdown.classList.remove("is-warning", "is-danger", "is-ended");
      }

      if (seekbar) {
        seekbar.style.width = "8%";
        seekbar.classList.remove("is-warning", "is-danger", "is-ended");
      }
    }

    function startAutoplay() {
      window.clearInterval(autoplayId);
      autoplayId = window.setInterval(() => {
        imageIndex = (imageIndex + 1) % heroImages.length;
        renderImage();
      }, 6000);
    }

    if (dotsWrap) {
      dotsWrap.innerHTML = heroImages
        .map((_, index) => `<button class="hero-v2-dot${index === 0 ? " is-active" : ""}" type="button" aria-label="Hero image ${index + 1}" data-hero-dot="${index}"></button>`)
        .join("");
      dotsWrap.querySelectorAll("[data-hero-dot]").forEach((dot) => {
        dot.addEventListener("click", () => {
          imageIndex = Number(dot.getAttribute("data-hero-dot") || "0");
          renderImage();
          startAutoplay();
        });
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        imageIndex = (imageIndex - 1 + heroImages.length) % heroImages.length;
        renderImage();
        startAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        imageIndex = (imageIndex + 1) % heroImages.length;
        renderImage();
        startAutoplay();
      });
    }

    if (infoToggle && infoPopover) {
      infoToggle.addEventListener("click", () => {
        const next = infoPopover.hidden;
        infoPopover.hidden = !next;
        infoToggle.setAttribute("aria-expanded", String(next));
      });
      document.addEventListener("mousedown", (event) => {
        if (!hero.contains(event.target)) {
          infoPopover.hidden = true;
          infoToggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    if (bidInput) {
      bidInput.addEventListener("input", () => {
        if (errorEl) errorEl.textContent = "";
        validateDuplicateWarning();
      });
      bidInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          bidSubmit?.click();
        }
      });
    }

    if (bidSubmit) {
      bidSubmit.addEventListener("click", () => {
        if (hero.classList.contains("is-ended")) return;
        if (!isLoggedIn()) {
          const loginTrigger = document.querySelector('[data-auth-open="login"]');
          loginTrigger?.click();
          return;
        }
        if (!bidInput || !errorEl) return;
        const amount = Number(bidInput.value || "0");
        errorEl.textContent = "";
        if (!Number.isFinite(amount) || amount <= 0) {
          errorEl.textContent = "Please enter a valid positive bid amount.";
          return;
        }
        if (tokensLeft < tokenCostPerBid) {
          showResult("error", "Bid failed", "Not enough tokens to place a bid.", 0);
          return;
        }
        tokensLeft -= tokenCostPerBid;
        updateTokens();
        if (existingBids.includes(amount)) {
          showResult("error", "Duplicate bid", "This bid amount already exists. Please enter a unique bid.", tokenCostPerBid);
          return;
        }
        existingBids.push(amount);
        bidInput.value = "";
        validateDuplicateWarning();
        showResult("success", "Bid placed successfully!", "Your bid has been recorded.", tokenCostPerBid);
      });
    }

    if (resultClose) resultClose.addEventListener("click", hideResult);
    if (resultBackdrop) {
      resultBackdrop.addEventListener("click", (event) => {
        if (event.target === resultBackdrop) hideResult();
      });
    }

    renderImage();
    renderCountdown();
    updateTokens();
    startAutoplay();
    window.setInterval(renderCountdown, 1000);
  }

  function bindAuthModal() {
    if (typeof bootstrap === "undefined") return;

    const modalIds = {
      login: "loginModal",
      signup: "signupModal",
      quick: "quickRegisterModal",
      forgot: "forgotPasswordModal",
    };

    const modalInstances = Object.entries(modalIds).reduce((acc, [key, id]) => {
      const element = document.getElementById(id);
      if (element) acc[key] = new bootstrap.Modal(element);
      return acc;
    }, {});

    document.querySelectorAll("[data-auth-open]").forEach((button) => {
      button.addEventListener("click", () => {
        const mode = button.getAttribute("data-auth-open") || "login";
        Object.values(modalInstances).forEach((instance) => instance.hide());
        if (modalInstances[mode]) {
          modalInstances[mode].show();
        }
      });
    });

    const loginButton = document.querySelector("[data-login-submit]");
    const loginEmail = document.getElementById("login-email");
    const loginPassword = document.getElementById("login-password");
    const loginFeedback = document.querySelector("[data-login-feedback]");

    if (loginButton && loginEmail && loginPassword && loginFeedback) {
      loginButton.addEventListener("click", () => {
        const email = String(loginEmail.value || "").trim().toLowerCase();
        const password = String(loginPassword.value || "");
        const match = DUMMY_ACCOUNTS.find(
          (account) => account.email.toLowerCase() === email && account.password === password,
        );

        loginFeedback.classList.remove("is-success");

        if (!match) {
          loginFeedback.textContent = "Invalid login. Use one of the dummy accounts shown above.";
          return;
        }

        setStoredUser({
          role: match.role,
          firstName: match.firstName,
          lastName: match.lastName,
          email: match.email,
          mobile: match.mobile,
        });

        loginFeedback.textContent = `Logged in as ${getDisplayName(match)}.`;
        loginFeedback.classList.add("is-success");
        renderAuthState();

        window.setTimeout(() => {
          loginEmail.value = "";
          loginPassword.value = "";
          loginFeedback.textContent = "";
          loginFeedback.classList.remove("is-success");
          modalInstances.login.hide();
        }, 700);
      });
    }
  }

  function bindLotModal() {
    const modalElement = document.getElementById("lotDetailModal");
    if (!modalElement || typeof bootstrap === "undefined") return;
    const modal = new bootstrap.Modal(modalElement);

    const titleEl = document.getElementById("lotDetailModalLabel");
    const codeEl = document.getElementById("lot-modal-code");
    const subtitleEl = document.getElementById("lot-modal-subtitle");
    const priceEl = document.getElementById("lot-modal-price");
    const descriptionEl = document.getElementById("lot-modal-description");
    const imageEl = document.getElementById("lot-modal-image");
    const specsEl = document.getElementById("lot-modal-specs");
    const watchersEl = document.getElementById("lot-modal-watchers");
    const bidsEl = document.getElementById("lot-modal-bids");
    const thumbsEl = document.getElementById("lot-modal-thumbs");
    const fallbackImages = [
      "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
      "https://cdn.shopify.com/s/files/1/0125/7792/files/3144.1HV-Microshot_large.png?v=1695303221",
      "https://www.jurawatches.co.uk/cdn/shop/products/IWCWatchAquatimerEditionExpeditionCharlesDarwinIW3795031.png?height=900&v=1606747527",
    ];

    function renderSpec(spec) {
      const li = document.createElement("li");
      const [label, ...valueParts] = String(spec).split(":");
      const value = valueParts.join(":").trim();
      if (!value) {
        li.textContent = spec;
        return li;
      }
      li.append(`${label.trim()}: `);
      const strong = document.createElement("strong");
      strong.textContent = value;
      li.appendChild(strong);
      return li;
    }

    function setModalImage(src, title) {
      if (!imageEl) return;
      imageEl.src = src;
      imageEl.alt = title;
      if (!thumbsEl) return;
      thumbsEl.querySelectorAll(".lot-detail-thumb").forEach((thumb) => {
        thumb.classList.toggle("is-active", thumb.dataset.image === src);
      });
    }

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-lot-modal-open]");
      if (!button) return;

      const title = button.getAttribute("data-lot-title") || "Live Lot";
      const subtitle = button.getAttribute("data-lot-subtitle") || "";
      const price = button.getAttribute("data-lot-price") || "";
      const description = button.getAttribute("data-lot-description") || "";
      const image = button.getAttribute("data-lot-image") || fallbackImages[0];
      const countdownId = button.getAttribute("data-countdown-id") || "HERO-CARTIER-76";
      const watchers = button.getAttribute("data-lot-watchers") || "67";
      const bids = button.getAttribute("data-lot-bids") || "31";
      const rawSpecs = JSON.parse(button.getAttribute("data-lot-specs") || "[]");
      const specs = [
        ...rawSpecs,
        "Brand: Cartier",
        "Warranty Status: 12 months coverage",
        "Case Material: Stainless Steel",
        "Movement: Automatic",
        "Origin: Swiss Made",
      ];
      const images = Array.from(new Set([image, ...fallbackImages]));

      if (codeEl) codeEl.textContent = countdownId;
      if (titleEl) titleEl.textContent = title;
      if (subtitleEl) subtitleEl.textContent = subtitle;
      if (priceEl) priceEl.textContent = price;
      if (descriptionEl) descriptionEl.textContent = description;
      if (watchersEl) watchersEl.textContent = watchers;
      if (bidsEl) bidsEl.textContent = bids;

      if (specsEl) {
        specsEl.innerHTML = "";
        specs.forEach((spec) => specsEl.appendChild(renderSpec(spec)));
      }

      if (thumbsEl) {
        thumbsEl.innerHTML = "";
        images.slice(0, 3).forEach((src, index) => {
          const thumb = document.createElement("button");
          thumb.className = `lot-detail-thumb${index === 0 ? " is-active" : ""}`;
          thumb.type = "button";
          thumb.dataset.image = src;
          thumb.setAttribute("aria-label", `View image ${index + 1}`);
          const img = document.createElement("img");
          img.src = src;
          img.alt = "";
          thumb.appendChild(img);
          thumb.addEventListener("click", () => setModalImage(src, title));
          thumbsEl.appendChild(thumb);
        });
      }

      setModalImage(image, title);
      modal.show();
    });
  }

  function bindScrollTop() {
    const button = document.querySelector("[data-scroll-top]");
    if (!button) return;

    const update = () => {
      button.classList.toggle("is-visible", window.scrollY > 400);
    };

    button.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  function bindStats() {
    const counters = Array.from(document.querySelectorAll("[data-countup]"));
    if (!counters.length) return;

    const formatValue = (value) => {
      if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
      return value.toLocaleString("en-US");
    };

    const renderCounter = (el, value) => {
      const prefix = el.getAttribute("data-prefix") || "";
      const suffix = el.getAttribute("data-suffix") || "";
      el.textContent = `${prefix}${formatValue(value)}${suffix}`;
    };

    const animateCounter = (el) => {
      if (el.dataset.animated === "true") return;
      el.dataset.animated = "true";

      const target = Number(el.getAttribute("data-countup") || "0");
      const duration = target > 1000000 ? 2000 : 1400;
      const start = performance.now();
      const card = el.closest(".stat-card");
      if (card) card.classList.add("is-visible");

      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const next = Math.round(target * eased);
        renderCounter(el, progress === 1 ? target : next);
        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      };

      requestAnimationFrame(tick);
    };

    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        animateCounter(el);
        observer.unobserve(el);
      });
    }, { threshold: 0.35 });

    counters.forEach((counter) => observer.observe(counter));
  }

  function bindCarousel() {
    const carousel = document.querySelector("[data-carousel]");
    if (!carousel) return;
    const slides = Array.from(carousel.querySelectorAll("[data-slide]"));
    const prevButton = carousel.querySelector("[data-carousel-prev]");
    const nextButton = carousel.querySelector("[data-carousel-next]");
    if (!slides.length || !prevButton || !nextButton) return;

    let index = 0;
    let intervalId = 0;

    const render = () => {
      slides.forEach((slide, slideIndex) => {
        slide.classList.toggle("is-active", slideIndex === index);
      });
    };

    const goTo = (nextIndex) => {
      index = (nextIndex + slides.length) % slides.length;
      render();
    };

    const startAutoplay = () => {
      window.clearInterval(intervalId);
      intervalId = window.setInterval(() => goTo(index + 1), 6000);
    };

    prevButton.addEventListener("click", () => {
      goTo(index - 1);
      startAutoplay();
    });

    nextButton.addEventListener("click", () => {
      goTo(index + 1);
      startAutoplay();
    });

    render();
    startAutoplay();
  }

  function bindLiveLots() {
    const grid = document.querySelector("[data-live-lots-grid]");
    const template = document.getElementById("liveLotCardTemplate");
    if (!grid || !template) return;

    const fallbackLotImage = "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126";
    const liveLots = [
      {
        title: "Samsung Galaxy S24 Ultra 80",
        subtitle: "Ultra High • Refurbished",
        price: "LKR 821,500",
        image: "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
        tags: ["Apple", "Watches", "Hot", "+1"],
        time: "2D 23H 58M 09S",
        bidders: "47",
        watchers: "29",
        bids: "14",
        countdownId: "ITM-3000",
      },
      {
        title: "Leica M6 Classic Camera 79",
        subtitle: "Series 9 • Used",
        price: "LKR 813,000",
        image: "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
        tags: ["Trending", "Rolex", "Watches", "+1"],
        time: "0D 23H 58M 09S",
        bidders: "46",
        watchers: "28",
        bids: "13",
        countdownId: "ITM-3001",
      },
      {
        title: "Air Jordan 1 Retro High 77",
        subtitle: "2024 Edition • New",
        price: "LKR 796,000",
        image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=900&q=80&fm=png",
        tags: ["Cartier", "Watches", "Hot", "+1"],
        time: "0D 04H 58M 09S",
        bidders: "44",
        watchers: "26",
        bids: "11",
        countdownId: "ITM-3002",
      },
      {
        title: "Cartier Love Bracelet 76",
        subtitle: "Ultra High • Refurbished",
        price: "LKR 804,500",
        image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=900&q=80&fm=png",
        tags: ["Nike", "Watches", "Hot"],
        time: "0D 00H 58M 09S",
        bidders: "45",
        watchers: "30",
        bids: "15",
        countdownId: "ITM-3003",
        ended: true,
      },
      {
        title: "Sony Alpha a7 IV Camera 74",
        subtitle: "Latest Model • Like New",
        price: "LKR 798,500",
        image: "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
        tags: ["Apple", "Watches", "Hot", "+1"],
        time: "0D 00H 13M 09S",
        bidders: "41",
        watchers: "24",
        bids: "12",
        countdownId: "ITM-3004",
        ended: true,
      },
      {
        title: "MacBook Pro M3 Max 16-inch 73",
        subtitle: "2024 Edition • New",
        price: "LKR 801,500",
        image: "https://cdn.shopify.com/s/files/1/0125/7792/files/PaneraiWatchSubmersibleSBrabusLimitedEditionPAM014032_large.png?v=1730894126",
        tags: ["Rolex", "Watches", "Rare"],
        time: "2D 23H 58M 09S",
        bidders: "43",
        watchers: "27",
        bids: "16",
        countdownId: "ITM-3005",
      },
    ];

    const fragment = document.createDocumentFragment();

    liveLots.forEach((lot) => {
      const card = template.content.firstElementChild.cloneNode(true);
      hydrateBidControls(card);
      card.querySelector("[data-lot-title]").textContent = lot.title;
      card.querySelector("[data-lot-subtitle]").textContent = lot.subtitle;
      card.querySelector("[data-lot-price]").textContent = lot.price;
      card.querySelector("[data-lot-time]").textContent = lot.ended ? "Ended" : lot.time;
      card.querySelector("[data-lot-bidders]").textContent = `B ${lot.bidders}`;
      card.querySelector("[data-lot-watchers]").textContent = `W ${lot.watchers}`;
      card.querySelector("[data-lot-bids]").textContent = `Bid ${lot.bids}`;

      const image = card.querySelector("[data-lot-image]");
      image.src = lot.image;
      image.alt = lot.title;
      image.loading = "lazy";
      image.decoding = "async";
      image.addEventListener("error", () => {
        if (image.src !== fallbackLotImage) image.src = fallbackLotImage;
      }, { once: true });

      if (lot.ended) {
        card.classList.add("is-ended");
        const bidControl = card.querySelector("[data-bid-control]");
        const input = card.querySelector(".live-lot-card__input");
        const bidButton = card.querySelector(".live-lot-card__bid-button");
        if (bidControl) bidControl.classList.add("is-ended");
        if (input) {
          input.type = "text";
          input.disabled = true;
          input.readOnly = true;
          input.placeholder = "Auction ended";
          input.value = "Auction ended";
        }
        if (bidButton) {
          bidButton.disabled = true;
          const bidButtonLabel = bidButton.querySelector("[data-bid-control-label]");
          if (bidButtonLabel) {
            bidButtonLabel.textContent = "Ended";
          } else {
            bidButton.textContent = "Ended";
          }
        }
      }

      const modalButton = card.querySelector("[data-lot-modal-open]");
      modalButton.dataset.lotTitle = lot.title;
      modalButton.dataset.lotSubtitle = lot.subtitle;
      modalButton.dataset.lotPrice = lot.price;
      modalButton.dataset.lotDescription = "Premium item in verified condition, listed by trusted seller with full inspection records.";
      modalButton.dataset.lotImage = lot.image;
      modalButton.dataset.lotWatchers = lot.watchers;
      modalButton.dataset.lotBids = lot.bids;
      modalButton.dataset.lotSpecs = JSON.stringify([
        `Condition: ${lot.subtitle.split("•")[1]?.trim() || "Verified"}`,
        "Authenticity: Verified",
        "Category: Watches",
      ]);
      modalButton.dataset.countdownId = lot.countdownId;

      const tagsWrap = card.querySelector("[data-lot-tags]");
      lot.tags.forEach((tag) => {
        const span = document.createElement("span");
        span.className = "live-lot-card__tag";
        if (tag === "Hot") span.classList.add("is-hot");
        if (tag === "Trending") span.classList.add("is-trending");
        if (tag === "Rare") span.classList.add("is-rare");
        span.textContent = tag;
        tagsWrap.appendChild(span);
      });

      fragment.appendChild(card);
    });

    grid.innerHTML = "";
    grid.appendChild(fragment);
  }

  function bindHeroThumbnails() {
    const thumbs = Array.from(document.querySelectorAll(".hero-thumb"));
    const heroImage = document.querySelector(".hero-media-wrap img");
    if (!thumbs.length || !heroImage) return;

    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const image = thumb.querySelector("img");
        if (!image) return;
        heroImage.src = image.src;
        heroImage.alt = image.alt;
        thumbs.forEach((current) => current.classList.remove("is-active"));
        thumb.classList.add("is-active");
      });
    });
  }

  function bindFooterYear() {
    const year = document.getElementById("footer-year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  async function init() {
    await injectIncludes();
    ensureThemeOverrideStyles();
    hydrateBidControls();
    bindNavbar();
    bindAuthSession();
    bindHeroSection();
    bindLiveLots();
    bindAuthModal();
    bindLotModal();
    bindScrollTop();
    bindStats();
    bindCarousel();
    bindHeroThumbnails();
    bindCountdowns();
    bindFooterYear();
  }

  document.addEventListener("DOMContentLoaded", init);
}());
