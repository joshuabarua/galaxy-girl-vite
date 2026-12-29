import { useEffect } from "react";

/**
 * Locks page scroll while `locked` is true, and puts the page back exactly
 * where it was on release (or if the component unmounts while locked).
 */
export const useScrollLock = (locked) => {
	useEffect(() => {
		if (!locked) return undefined;

		const { documentElement: html, body } = document;
		const savedY = window.scrollY;

		html.classList.add("oh");
		// `gallery-open` opts out of the home page's !important overflow rules.
		body.classList.add("oh", "gallery-open");
		[html, body].forEach(({ style }) => {
			style.overflow = "hidden";
			style.height = "100vh";
			style.overscrollBehavior = "none";
		});

		return () => {
			html.classList.remove("oh");
			body.classList.remove("oh", "gallery-open");
			[html, body].forEach(({ style }) => {
				style.overflow = "";
				style.height = "";
				style.overscrollBehavior = "";
			});
			// "instant" overrides the global `scroll-behavior: smooth`.
			requestAnimationFrame(() =>
				window.scrollTo({ top: savedY, behavior: "instant" }),
			);
		};
	}, [locked]);
};
