export type BannerPosition = "HOME_TOP" | "HOME_MIDDLE" | "SIDEBAR" | "FOOTER";

export interface Banner {
  _id: string;
  title: string;
  imageUrl?: string;
  linkUrl?: string;
  position: BannerPosition;
  startDate?: string; // ISO date string
  endDate?: string; // ISO date string
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
