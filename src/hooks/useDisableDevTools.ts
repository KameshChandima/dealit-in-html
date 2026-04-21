"use client";

import { useEffect, useRef } from "react";

type BlockReason = "devtools" | "extension";

const DEVTOOLS_THRESHOLD = 160;

const SUSPICIOUS_CLASS_OR_ID = [
    /\bchrome-extension\b/i,
    /\bmoz-extension\b/i,
    /\bsafari-extension\b/i,
    /\breact-devtools\b/i,
    /\bredux-devtools\b/i,
    /\bgrammarly\b/i,
    /\bevernote\b/i,
    /\b1password\b/i,
    /\bdashlane\b/i,
    /\blastpass\b/i,
    /\bmetamask\b/i,
    /\bublock\b/i,
    /\badblock\b/i,
    /\bghostery\b/i,
];

const SUSPICIOUS_ATTRS = [
    "data-grammarly-shadow-root",
    "data-grammarly-part",
    "data-grammarly-id",
    "data-extension",
];

const EXTENSION_PROTOCOLS = ["chrome-extension:", "moz-extension:", "safari-extension:"];

const shouldBlockShortcut = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    const isModifier = event.ctrlKey || event.metaKey;
    const isShift = event.shiftKey;

    if (event.key === "F12") return true;
    if (isModifier && isShift && (key === "i" || key === "j" || key === "c")) return true;
    if (isModifier && key === "u") return true;
    if (isModifier && key === "a") return true;
    if (isModifier && key === "s") return true;

    return false;
};

const hasSuspiciousSignature = (value: string | null | undefined) => {
    if (!value) return false;
    return SUSPICIOUS_CLASS_OR_ID.some((pattern) => pattern.test(value));
};

const nodeLooksInjected = (node: Element) => {
    if (hasSuspiciousSignature(node.id)) return true;
    if (typeof node.className === "string" && hasSuspiciousSignature(node.className)) return true;

    for (const attr of SUSPICIOUS_ATTRS) {
        if (node.hasAttribute(attr)) return true;
    }

    if (node instanceof HTMLScriptElement) {
        const src = node.src || "";
        if (EXTENSION_PROTOCOLS.some((protocol) => src.startsWith(protocol))) return true;
    }

    if (node instanceof HTMLLinkElement) {
        const href = node.href || "";
        if (EXTENSION_PROTOCOLS.some((protocol) => href.startsWith(protocol))) return true;
    }

    return false;
};

export default function useDisableDevTools() {
    const blockedRef = useRef<BlockReason | null>(null);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const showOverlay = (reason: BlockReason) => {
            if (blockedRef.current) return;
            blockedRef.current = reason;

            const overlay = document.createElement("div");
            overlay.id = "__extension_blocker__";
            overlay.setAttribute("role", "alert");
            overlay.style.position = "fixed";
            overlay.style.inset = "0";
            overlay.style.zIndex = "2147483647";
            overlay.style.background = "rgba(7, 10, 9, 0.98)";
            overlay.style.color = "#f3f0ec";
            overlay.style.display = "flex";
            overlay.style.alignItems = "center";
            overlay.style.justifyContent = "center";
            overlay.style.textAlign = "center";
            overlay.style.padding = "24px";
            overlay.style.fontFamily = '"Sora", "Space Grotesk", "Inter", sans-serif';

            const message = document.createElement("div");
            message.style.maxWidth = "520px";
            message.style.lineHeight = "1.6";
            message.innerHTML =
                reason === "devtools"
                    ? "<strong>Developer tools detected.</strong><br/>Please close DevTools to continue."
                    : "<strong>Browser extension detected.</strong><br/>Please disable resource-downloading or scraping extensions to continue.";

            overlay.appendChild(message);
            document.body.appendChild(overlay);
            document.body.style.pointerEvents = "none";
            overlay.style.pointerEvents = "auto";
        };

        const blankPage = () => {
            document.documentElement.innerHTML = "";
        };

        const handleDevToolsCheck = () => {
            const widthDiff = Math.abs(window.outerWidth - window.innerWidth);
            const heightDiff = Math.abs(window.outerHeight - window.innerHeight);

            if (widthDiff > DEVTOOLS_THRESHOLD || heightDiff > DEVTOOLS_THRESHOLD) {
                if (!blockedRef.current) {
                    blockedRef.current = "devtools";
                    blankPage();
                }
            }
        };

        const scanDOMForExtensions = () => {
            const nodes = document.querySelectorAll("*");
            for (const node of Array.from(nodes)) {
                if (!(node instanceof Element)) continue;
                if (nodeLooksInjected(node)) {
                    showOverlay("extension");
                    return true;
                }
            }
            return false;
        };

        const handleKeydown = (event: KeyboardEvent) => {
            if (shouldBlockShortcut(event)) {
                event.preventDefault();
                event.stopPropagation();
            }
        };

        const handleContextMenu = (event: MouseEvent) => {
            event.preventDefault();
        };

        const handleDragStart = (event: DragEvent) => {
            const target = event.target;
            if (target instanceof HTMLImageElement || target instanceof HTMLAnchorElement) {
                event.preventDefault();
            }
        };

        const handleSelectStart = (event: Event) => {
            event.preventDefault();
        };

        const handleCopy = (event: ClipboardEvent) => {
            event.preventDefault();
        };

        document.body.style.userSelect = "none";
        document.body.style.webkitUserSelect = "none";

        window.addEventListener("keydown", handleKeydown, true);
        window.addEventListener("contextmenu", handleContextMenu, true);
        window.addEventListener("dragstart", handleDragStart, true);
        window.addEventListener("selectstart", handleSelectStart, true);
        window.addEventListener("copy", handleCopy, true);
        window.addEventListener("cut", handleCopy, true);

        scanDOMForExtensions();

        const observer = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                for (const added of Array.from(mutation.addedNodes)) {
                    if (added instanceof Element && nodeLooksInjected(added)) {
                        showOverlay("extension");
                        return;
                    }
                }
            }
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
        });

        const devToolsInterval = window.setInterval(handleDevToolsCheck, 1000);
        const visibilityHandler = () => handleDevToolsCheck();
        window.addEventListener("resize", handleDevToolsCheck, true);
        document.addEventListener("visibilitychange", visibilityHandler, true);

        return () => {
            window.removeEventListener("keydown", handleKeydown, true);
            window.removeEventListener("contextmenu", handleContextMenu, true);
            window.removeEventListener("dragstart", handleDragStart, true);
            window.removeEventListener("selectstart", handleSelectStart, true);
            window.removeEventListener("copy", handleCopy, true);
            window.removeEventListener("cut", handleCopy, true);
            window.removeEventListener("resize", handleDevToolsCheck, true);
            document.removeEventListener("visibilitychange", visibilityHandler, true);
            window.clearInterval(devToolsInterval);
            observer.disconnect();
        };
    }, []);
}
