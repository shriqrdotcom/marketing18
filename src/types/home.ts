import type React from "react";

export type HomeSectionTarget = "top" | "showreel" | "projects" | "about";

export type MenuNavAction = "top" | "about" | "projects" | "contact";

export interface FeaturedProject {
  id: string;
  title: string;
  categories: string;
  tags: ReadonlyArray<string>;
  imageSrc: string;
  href: string;
  bgColor: string;
  textColor: string;
  summary: string;
}

export interface MenuNavItem {
  label: string;
  action: MenuNavAction;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface FooterInfo {
  addressLines: ReadonlyArray<string>;
  addressHref: string;
  generalEnquiriesLabel: string;
  generalEnquiriesEmail: string;
  newBusinessLabel: string;
  newBusinessEmail: string;
  copyright: string;
  rndLabel: string;
  rndHref: string;
  builtBy: string;
}

// Shared M1 Molecule
export interface NewsletterFormProps {
  idPrefix: string; // e.g. "menu" | "footer" (prevents duplicate DOM ids)
  className?: string;
}

// M2 Atoms / Organisms
export interface BrandWordmarkProps {
  label?: string;
  href?: string;
  exclusion?: boolean; // when true, renders #FFFFFF with mix-blend-mode: exclusion
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

export interface ScrollProgressRailProps {
  progress: number; // 0..1 normalized scroll progress
  darkZone?: boolean; // shifts track/thumb contrast over dark sections
  className?: string;
}

export interface MenuOverlayProps {
  open: boolean;
  activeTarget?: MenuNavAction;
  onClose: () => void;
  onNavigate: (target: HomeSectionTarget) => void;
  onOpenContactModal: () => void;
}

export interface ShowreelSectionProps {
  onOpenModal: () => void;
  onApproachClick: () => void; // smooth-scrolls to #home-goal
  ribbonPathRef: React.RefObject<SVGPathElement | null>;
}

export interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

// M3 Molecules / Organisms
export interface ProjectCardProps {
  project: FeaturedProject;
  onSelect: (project: FeaturedProject) => void;
}

export interface FeaturedWorkSectionProps {
  onProjectSelect?: (project: FeaturedProject) => void;
}

export interface GoalTunnelCanvasProps {
  progressRef: React.RefObject<number>; // 0..1 scroll progress inside #home-goal tunnel
  className?: string;
}

export interface GoalTunnelSectionProps {
  onScrollComplete?: () => void;
}

export interface EndCtaSectionProps {
  onOpenContactModal: () => void;
  onContinueScroll: () => void; // smooth-scrolls to #footer-section
}

export interface SiteFooterProps {
  onScrollToTop: () => void;
}

export interface ScrollNavFooterProps {
  progress?: number; // 0..1 bottom progress bar fill (#C1FF00)
  onNavigateAbout: () => void; // smooth-scrolls to #home-goal
}
