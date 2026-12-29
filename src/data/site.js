/**
 * Live menu, banners, and SEO come from /montaro-config.json (editable in /admin).
 */
import { siteConfig, loadSiteConfig, saveAdminConfig, verifyAdminPassword, allItems, configSnapshot } from '@/store/siteConfig'

export { loadSiteConfig, saveAdminConfig, verifyAdminPassword, allItems, configSnapshot, siteConfig }

export const site = siteConfig.site
export const branches = siteConfig.branches
export const banners = siteConfig.banners
export const ingredientIcons = siteConfig.ingredientIcons
export const popularItems = siteConfig.popularItems
export const categories = siteConfig.categories
export const faqs = siteConfig.faqs
export const footerLinks = siteConfig.footerLinks