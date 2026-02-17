export function scrollToSectionById(
  id: string,
  options?: {
    behavior?: ScrollBehavior;
    extraOffset?: number;
  },
) {
  if (typeof window === "undefined") return false;

  const target = document.getElementById(id);
  if (!target) return false;

  const behavior = options?.behavior ?? "smooth";
  const extraOffset = options?.extraOffset ?? 8;
  const header = document.querySelector("header");
  const headerHeight = header
    ? Math.ceil(header.getBoundingClientRect().height)
    : 0;

  const targetTop =
    target.getBoundingClientRect().top +
    window.scrollY -
    headerHeight -
    extraOffset;
  const maxScroll = Math.max(
    document.documentElement.scrollHeight - window.innerHeight,
    0,
  );
  const top = Math.min(Math.max(Math.round(targetTop), 0), maxScroll);

  window.scrollTo({ top, behavior });
  return true;
}
