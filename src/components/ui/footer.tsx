"use client";

import React, { type FC, type ReactNode } from "react";
import Link from "next/link";
import { Library, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { WHATSAPP_URL } from "@/lib/constants";
import {
  FacebookIcon,
  InstagramIcon,
  TwitterIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from "@/components/ui/social-buttons";

/**
 * Props for the Footer component.
 */
export interface FooterStrings {
  linksTitle?: string;
  socialTitle?: string;
  emailPlaceholder?: string;
  subscribeCta?: string;
  submittingCta?: string;
  /** Text before the privacy-policy link inside the consent checkbox. */
  consentPrefix?: string;
  privacyLink?: string;
  successMsg?: string;
  errorMsg?: string;
  copyright: string;
  termsLink?: string;
  grievanceLink?: string;
  memberCta?: string;
  catalogueCta?: string;
}

export interface FooterProps extends React.HTMLAttributes<HTMLElement> {
  /** The source URL for the company logo. */
  logoSrc: string;
  /** The name of the company, displayed next to the logo. */
  companyName?: string;
  /** A short description / mission statement for the library. */
  description?: string;
  /** An array of objects for generating useful links. */
  usefulLinks?: { label: string; href: string }[];
  /** Kept for backwards compatibility with the old newsletter form API. */
  newsletterTitle?: string;
  /** Kept for backwards compatibility with the old newsletter form API. */
  onSubscribe?: (email: string, consent: boolean) => Promise<boolean>;
  /** Localized strings for every fixed label in the footer. */
  strings?: FooterStrings;
  children?: ReactNode;
}

/** Marathi defaults (the library's primary language). */
const DEFAULT_STRINGS: Required<FooterStrings> = {
  linksTitle: "उपयुक्त दुवे",
  socialTitle: "सोशल माध्यमे",
  emailPlaceholder: "ईमेल पत्ता प्रविष्ट करा...",
  subscribeCta: "सदस्य व्हा",
  submittingCta: "नोंदणी...",
  consentPrefix:
    "मला ग्रंथालयाची वार्तापत्रे व कार्यक्रमांची माहिती ईमेलवर मिळण्यास संमती आहे.",
  privacyLink: "गोपनीयता धोरण",
  successMsg: "सदस्यता यशस्वी झाली!",
  errorMsg: "कृपया पुन्हा प्रयत्न करा.",
  copyright: "साहित्य निकेतन सार्वजनिक ग्रंथालय, अंबाजोगाई. सर्व हक्क राखीव.",
  termsLink: "वापरण्याच्या अटी",
  grievanceLink: "तक्रार संपर्क",
  memberCta: "सभासद व्हा",
  catalogueCta: "ग्रंथसूची पहा",
};

const SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/p/%E0%A4%B8%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%A4%E0%A5%8D%E0%A4%AF-%E0%A4%A8%E0%A4%BF%E0%A4%95%E0%A5%87%E0%A4%A4%E0%A4%A8-%E0%A4%97%E0%A5%8D%E0%A4%B0%E0%A4%82%E0%A4%A5%E0%A4%BE%E0%A4%B2%E0%A4%AF-%E0%A4%85%E0%A4%82%E0%A4%AC%E0%A4%BE%E0%A4%9C%E0%A5%8B%E0%A4%97%E0%A4%BE%E0%A4%88-100083041525325/",
    Icon: FacebookIcon,
  },
  {
    label: "WhatsApp",
    href: WHATSAPP_URL,
    Icon: WhatsAppIcon,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@sahityaniketan",
    Icon: YouTubeIcon,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/sahityaniketan",
    Icon: InstagramIcon,
  },
  {
    label: "Twitter / X",
    href: "https://twitter.com/sahityaniketan",
    Icon: TwitterIcon,
  },
];

/**
 * Editorial floating footer card.
 *
 * Layout follows the reference composition: brand mark + action badges on the
 * top row, a concise mission line, a single row of site links, then a hairline
 * divider with copyright and social icons. Colours are pulled from the site's
 * maroon / gold heritage palette so it belongs to the same design system.
 */
export const Footer: FC<FooterProps> = ({
  logoSrc,
  companyName = "Sahitya Niketan Library",
  description = "Preserving knowledge across generations.",
  usefulLinks = [
    { label: "Home", href: "/" },
    { label: "Catalogue", href: "/catalogue" },
    { label: "Contact Us", href: "/contact" },
    { label: "Membership", href: "/membership" },
  ],
  strings,
  className,
  ...props
}) => {
  const t = { ...DEFAULT_STRINGS, ...strings };

  return (
    <footer
      className={cn(
        "relative bg-[#FAF8F5] px-4 pb-28 pt-6 font-marathi-body transition-colors select-none dark:bg-[#120B0D] sm:px-6 lg:px-8 lg:pb-12",
        className
      )}
      {...props}
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="relative overflow-hidden rounded-[28px] border border-[#E5B869]/25 bg-gradient-to-br from-[#5A0A1A] via-[#450710] to-[#2B040A] px-6 py-9 text-[#FAF2E8] shadow-[0_28px_70px_-28px_rgba(70,10,20,0.65)] sm:rounded-[36px] sm:px-10 sm:py-11 lg:px-14 lg:py-12 dark:border-[#E5B869]/20 dark:from-[#2A0A10] dark:via-[#1B0609] dark:to-[#120406]">
          {/* Warm gold ambient glow */}
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-32 h-72 w-72 rounded-full bg-[#E5B869]/10 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-[#800020]/40 blur-3xl"
          />

          <div className="relative z-10">
            {/* ── Top row: brand + action badges ── */}
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[#E5B869]/40 bg-[#FAF2E8] shadow-sm">
                  <img
                    src={logoSrc}
                    alt={`${companyName} Logo`}
                    className="h-10 w-10 object-contain"
                  />
                </span>
                <span className="font-marathi-heading text-lg font-bold tracking-tight text-[#FFF9F0] sm:text-xl">
                  {companyName}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/membership"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E5B869]/30 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-[#F5EBDD] transition-colors hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#3A040B]"
                >
                  <UserPlus className="h-4 w-4 text-[#E5B869] transition-colors group-hover:text-inherit" />
                  {t.memberCta}
                </Link>
                <Link
                  href="/catalogue"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E5B869]/30 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-[#F5EBDD] transition-colors hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#3A040B]"
                >
                  <Library className="h-4 w-4 text-[#E5B869]" />
                  {t.catalogueCta}
                </Link>
              </div>
            </div>

            {/* ── Mission line ── */}
            <p className="mt-7 max-w-2xl text-sm leading-relaxed text-[#EADFD5]/85 sm:text-[15px]">
              {description}
            </p>

            {/* ── Site links row ── */}
            <nav aria-label={t.linksTitle} className="mt-8">
              <ul className="flex flex-wrap items-center gap-x-7 gap-y-3">
                {usefulLinks.map((link) => (
                  <li key={`${link.href}-${link.label}`}>
                    <Link
                      href={link.href}
                      className="text-sm font-semibold text-[#F5EBDD]/90 transition-colors hover:text-[#E5B869]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* ── Divider + bottom row ── */}
            <div className="mt-9 border-t border-[#FAF2E8]/10 pt-6">
              <div className="flex flex-col-reverse items-start justify-between gap-5 sm:flex-row sm:items-center">
                <p className="text-xs leading-relaxed text-[#D9C9BD]/70">
                  © {new Date().getFullYear()} {t.copyright}
                </p>

                <nav aria-label={t.socialTitle} className="flex items-center gap-2.5">
                  {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FAF2E8]/15 text-[#EADFD5]/80 transition-all hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#3A040B]"
                    >
                      <Icon size={16} color="currentColor" />
                    </a>
                  ))}
                </nav>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[#D9C9BD]/55">
                <Link href="/privacy" className="transition-colors hover:text-[#E5B869]">
                  {t.privacyLink}
                </Link>
                <Link href="/terms" className="transition-colors hover:text-[#E5B869]">
                  {t.termsLink}
                </Link>
                <Link href="/contact" className="transition-colors hover:text-[#E5B869]">
                  {t.grievanceLink}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
