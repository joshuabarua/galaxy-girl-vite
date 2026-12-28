import React, { useCallback, useMemo, useRef, useState } from "react";
import { useScrollLock } from "../../hooks/useScrollLock";
import { slugify } from "../../utils/slugify";
import Preview from "./Preview";
import {
	ROW_PREVIEW_COUNT,
	buildImagesForCount,
	resolvePreviewUrl,
} from "./menuToGrid.utils";
import { useLivePhotoCounts } from "./useLivePhotoCounts";
import { useCenteredRowIndex } from "./useCenteredRowIndex";
import "./MenuToGrid.css";

const combineClasses = (...classes) => classes.filter(Boolean).join(" ");

const MenuToGrid = ({
	galleries = [],
	className = "",
	contentClassName = "",
}) => {
	const items = useMemo(
		() =>
			(Array.isArray(galleries) ? galleries : []).map((gallery, index) => ({
				...gallery,
				slug: gallery?.slug || slugify(gallery?.name || `gallery-${index}`),
			})),
		[galleries],
	);

	// The only animation state: which gallery is open (-1 = none). Every
	// transition is driven by the classes derived from it, in MenuToGrid.css.
	const [activeIndex, setActiveIndex] = useState(-1);
	const isOpen = activeIndex !== -1;

	const rowRefs = useRef([]);
	const centeredRowIndex = useCenteredRowIndex(items, rowRefs);
	const { livePhotoCounts, countLoading } = useLivePhotoCounts(items);
	useScrollLock(isOpen);

	const handleOpen = (e, index) => {
		e.preventDefault();
		if (!isOpen) setActiveIndex(index);
	};

	const handleClose = useCallback(() => setActiveIndex(-1), []);

	if (!items.length) return null;

	return (
		<div className={combineClasses("menu-to-grid", className)}>
			<div className={combineClasses("rows", contentClassName)}>
				{items.map((gallery, index) => {
					const images = Array.isArray(gallery.images) ? gallery.images : [];
					const hasResolvedCount = Object.prototype.hasOwnProperty.call(
						livePhotoCounts,
						gallery.slug,
					);
					const imageCount = hasResolvedCount ? livePhotoCounts[gallery.slug] : null;
					const isCountLoading = Boolean(countLoading[gallery.slug]);
					const imagesForRow = buildImagesForCount(
						images,
						imageCount ?? images.length,
					);
					const imageCountLabel =
						imageCount === null
							? ""
							: `${imageCount} ${imageCount === 1 ? "photo" : "photos"}`;
					return (
						<div
							key={gallery.slug}
							className={combineClasses(
								"row",
								centeredRowIndex === index && "row--centered",
								activeIndex === index && "row--active",
							)}
							data-row-index={index}
							ref={(el) => (rowRefs.current[index] = el)}
							role="button"
							tabIndex={0}
							aria-label={`Open ${gallery?.name ?? "portfolio"} album, ${imageCountLabel}`}
							onClick={(e) => handleOpen(e, index)}
							onKeyDown={(e) => {
								if (e.key === "Enter" || e.key === " ") handleOpen(e, index);
							}}>
							<div className="cell cell--title">
								<div className="cell__title-wrap">
									<h3 className="cell__title">
										<span className="cell__title-inner">
											{gallery?.name}
										</span>
									</h3>
								</div>
							</div>
							<div className="cell cell--image">
								<div className="cell__img-wrap">
									{imagesForRow.slice(0, ROW_PREVIEW_COUNT).map((image, idx) => {
										const previewUrl = resolvePreviewUrl(image);
										return (
											<div
												key={idx}
												className="cell__img"
												style={{
													backgroundImage: previewUrl
														? `url(${previewUrl})`
														: undefined,
												}}>
												<div
													className="cell__img-inner"
													style={{
														backgroundImage: previewUrl
															? `url(${previewUrl})`
															: undefined,
													}}
													role="presentation"
												/>
											</div>
										);
									})}
								</div>
								<span className="cell__meta-count" aria-hidden="true">
									{isCountLoading || imageCount === null ? (
										<span className="cell__meta-loading" aria-label="Loading photo count">
											<span className="cell__meta-spinner" />
											<span className="cell__meta-loading-text">Loading</span>
										</span>
									) : (
										imageCountLabel
									)}
								</span>
							</div>
							<div className="cell cell--action" aria-hidden="true">
								<svg
									className="cell__action-arrow"
									width="24"
									height="24"
									viewBox="0 0 24 24"
									fill="none"
									xmlns="http://www.w3.org/2000/svg">
									<path
										d="M5 12H19M19 12L12 5M19 12L12 19"
										stroke="currentColor"
										strokeWidth="1.5"
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
							</div>
						</div>
					);
				})}
			</div>

			<div className={combineClasses("preview", isOpen && "preview--active")}>
				<button
					className="preview__close"
					aria-label="Close preview"
					onClick={handleClose}>
					<svg className="preview__close-x" width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
						<path d="M10.75 4.5L5.25 9L10.75 13.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
						<path d="M6 9H13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
					</svg>
				</button>
				<div className="preview__inner">
					{items.map((gallery, index) => (
						<Preview
							key={`preview-${gallery.slug}`}
							data={{
								...gallery,
								images: buildImagesForCount(
									Array.isArray(gallery.images) ? gallery.images : [],
									livePhotoCounts[gallery.slug],
								),
							}}
							index={index}
							isActive={activeIndex === index}
							onClose={handleClose}
						/>
					))}
				</div>
			</div>
		</div>
	);
};

export default MenuToGrid;
