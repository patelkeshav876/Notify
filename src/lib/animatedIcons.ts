export type AnimatedIconKey =
  | "waterDrops"
  | "waterLevel"
  | "propertyBuilding"
  | "noticeBroadcast"
  | "megaphone"
  | "messMenu"
  | "messPlate"
  | "rentPayment"
  | "rentWallet"
  | "userProfile"
  | "loading";

export interface AnimatedIconAsset {
  id: AnimatedIconKey;
  label: string;
  description: string;
  format: "gif" | "png";
  /** Primary animated source (or PNG source for static icons) */
  animatedSrc: string;
  /** Lightweight paused / idle poster (Frame 0 or compact PNG) */
  stillSrc: string;
  /** Guaranteed static fallback if the animated asset fails to load */
  fallbackSrc: string;
  /** True for raster GIFs exported on solid white canvas so Dark Mode renders a crisp surface tile */
  hasOpaqueBg: boolean;
}

/**
 * Central icon asset registry for JalGriha.
 * Keeps all 11 icons in /public/icons mapped consistently and allows easy
 * dynamic override in Developer Mode in future updates.
 */
export const ANIMATED_ICONS: Record<AnimatedIconKey, AnimatedIconAsset> = {
  waterDrops: {
    id: "waterDrops",
    label: "Water Tank & Motor",
    description: "Water drops & splash ripple for water tank and motor controls",
    format: "gif",
    animatedSrc: "/icons/water-drops_19035200.gif",
    stillSrc: "/icons/stills/water-drops_19035200.png",
    fallbackSrc: "/icons/water_440029.png",
    hasOpaqueBg: true,
  },
  waterLevel: {
    id: "waterLevel",
    label: "Water Level",
    description: "Droplet with wave water level indicator",
    format: "png",
    animatedSrc: "/icons/water_440029.png",
    stillSrc: "/icons/water_440029.png",
    fallbackSrc: "/icons/water_440029.png",
    hasOpaqueBg: false,
  },
  propertyBuilding: {
    id: "propertyBuilding",
    label: "Hostel & Property",
    description: "Hand holding hostel/apartment building for property management",
    format: "gif",
    animatedSrc: "/icons/enterprise-architecture_15713185.gif",
    stillSrc: "/icons/stills/enterprise-architecture_15713185.png",
    fallbackSrc: "/icons/stills/enterprise-architecture_15713185.png",
    hasOpaqueBg: true,
  },
  noticeBroadcast: {
    id: "noticeBroadcast",
    label: "Announcements & Notices",
    description: "Megaphone broadcast alert for important notices",
    format: "gif",
    animatedSrc: "/icons/notice_19016333.gif",
    stillSrc: "/icons/stills/notice_19016333.png",
    fallbackSrc: "/icons/megaphone_630757.png",
    hasOpaqueBg: true,
  },
  megaphone: {
    id: "megaphone",
    label: "Notice Megaphone",
    description: "Lightweight static megaphone emblem for notices and toasts",
    format: "png",
    animatedSrc: "/icons/megaphone_630757.png",
    stillSrc: "/icons/megaphone_630757.png",
    fallbackSrc: "/icons/megaphone_630757.png",
    hasOpaqueBg: false,
  },
  messMenu: {
    id: "messMenu",
    label: "Hostel Mess Menu",
    description: "Animated menu booklet for hostel mess & dining schedule",
    format: "gif",
    animatedSrc: "/icons/menu_14385032.gif",
    stillSrc: "/icons/stills/menu_14385032.png",
    fallbackSrc: "/icons/menu_1046747.png",
    hasOpaqueBg: true,
  },
  messPlate: {
    id: "messPlate",
    label: "Mess Charges & Food",
    description: "Menu cover icon for mess charges and meal availability",
    format: "png",
    animatedSrc: "/icons/menu_1046747.png",
    stillSrc: "/icons/menu_1046747.png",
    fallbackSrc: "/icons/menu_1046747.png",
    hasOpaqueBg: false,
  },
  rentPayment: {
    id: "rentPayment",
    label: "Rent Payment",
    description: "Coin deposit animation for rent dues and mark-paid actions",
    format: "gif",
    animatedSrc: "/icons/donation_19016390.gif",
    stillSrc: "/icons/stills/donation_19016390.png",
    fallbackSrc: "/icons/wallet_11185153.png",
    hasOpaqueBg: true,
  },
  rentWallet: {
    id: "rentWallet",
    label: "Monthly Rent & Wallet",
    description: "Wallet & coin icon for monthly rent and electricity summary",
    format: "png",
    animatedSrc: "/icons/wallet_11185153.png",
    stillSrc: "/icons/wallet_11185153.png",
    fallbackSrc: "/icons/wallet_11185153.png",
    hasOpaqueBg: false,
  },
  userProfile: {
    id: "userProfile",
    label: "Account & Guest Profile",
    description: "User avatar icon for login, account menu, and guest directory",
    format: "png",
    animatedSrc: "/icons/user_3871011.png",
    stillSrc: "/icons/user_3871011.png",
    fallbackSrc: "/icons/user_3871011.png",
    hasOpaqueBg: false,
  },
  loading: {
    id: "loading",
    label: "Loading Indicator",
    description: "Progress bar animation for loading and cloud sync states",
    format: "gif",
    animatedSrc: "/icons/loading_17905753.gif",
    stillSrc: "/icons/stills/loading_17905753.png",
    fallbackSrc: "/icons/stills/loading_17905753.png",
    hasOpaqueBg: true,
  },
};
