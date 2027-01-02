"use client";

import React, { type FC, type ReactNode } from "react";
import Link from "next/link";
import { Library, MapPin, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { WHATSAPP_URL } from "@/lib/constants";
import {
  FacebookIcon,
  InstagramIcon,
  TwitterIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from "@/components/ui/social-buttons";

export interface FooterStrings {
  linksTitle?: string;
  socialTitle?: string;
  addressLabel?: string;
  estLabel?: string;
  emailPlaceholder?: string;
  subscribeCta?: string;
  submittingCta?: string;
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
  logoSrc: string;
  companyName?: string;
  description?: string;
  usefulLinks?: { label: string; href: string }[];
  newsletterTitle?: string;
  onSubscribe?: (email: string, consent: boolean) => Promise<boolean>;
  strings?: FooterStrings;
  children?: ReactNode;
}

const DEFAULT_STRINGS: Required<FooterStrings> = {
  linksTitle: "उपयुक्त दुवे",
  socialTitle: "सोशल माध्यमे",
  addressLabel: "मंडई बाजार रोड, अंबाजोगाई, जि. बीड — ४३१५१७",
  estLabel: "स्थापना १ ऑगस्ट १९४५",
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
 * Full-bleed editorial heritage footer matching the Literary Spotlight banner:
 * deep maroon/slate painterly canvas, subtle linen grain, antique-gold top rule,
 * balanced brand/links columns, and clean bottom legal row.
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
  const rawYear = String(new Date().getFullYear());
  const isDeva = /[\u0900-\u097F]/.test(t.copyright);
  const year = isDeva
    ? rawYear.replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)])
    : rawYear;

  return (
    <footer
      className={cn(
        "relative w-full overflow-hidden border-t border-[#E5B869]/35 bg-[#2A1519] text-[#FAF2E8] font-marathi-body select-none",
        className
      )}
      {...props}
    >
      {/* Painterly atmospheric canvas — matches the Literary Spotlight banner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 85% at 82% 20%, rgba(164, 128, 86, 0.2) 0%, rgba(92, 46, 52, 0.36) 45%, rgba(30, 13, 16, 0.96) 100%), radial-gradient(ellipse 55% 70% at 15% 85%, rgba(112, 82, 84, 0.28) 0%, rgba(30, 13, 16, 0) 72%), linear-gradient(125deg, #2B1A1E 0%, #3E272C 45%, #2B161A 78%, #1A0B0E 100%)",
        }}
      />
      {/* Subtle linen/canvas grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.055]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,248,236,0.6) 0px, rgba(255,248,236,0.6) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, rgba(255,248,236,0.4) 0px, rgba(255,248,236,0.4) 1px, transparent 1px, transparent 5px)",
        }}
      />

      <div className="section relative z-10 pb-20 pt-12 sm:pt-14 lg:pb-10 lg:pt-16">
        {/* Main Editorial Grid */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Brand, Mission & Location */}
          <div className="lg:col-span-6">
            <Link href="/" className="inline-flex items-center gap-3.5 group">
              <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-[#E5B869]/45 bg-[#FAF4E8] shadow-sm">
                <img
                  src={logoSrc}
                  alt={`${companyName} Logo`}
                  className="h-10 w-10 object-contain"
                />
              </span>
              <div>
                <span className="block font-marathi-heading text-lg font-bold tracking-tight text-[#FFF9F0] transition-colors group-hover:text-[#E5B869] sm:text-xl">
                  {companyName}
                </span>
                <span className="block text-[11px] font-medium tracking-wide text-[#E5B869]/85">
                  {t.estLabel}
                </span>
              </div>
            </Link>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#EADFD5]/85 sm:text-[15px]">
              {description}
            </p>

            <p className="mt-4 inline-flex items-start gap-2 text-xs text-[#DFCFC2]/75 sm:text-[13px]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5B869]/85" aria-hidden="true" />
              <span>{t.addressLabel}</span>
            </p>
          </div>

          {/* Middle: Explore Links */}
          <nav aria-label={t.linksTitle} className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E5B869]">
              {t.linksTitle}
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 lg:grid-cols-1">
              {usefulLinks.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-[#F5EBDD]/88 transition-colors hover:text-[#E5B869]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right: Actions & Social */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E5B869]">
              {t.socialTitle}
            </h3>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row lg:flex-col">
              <Link
                href="/membership"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#FAF4E8] px-4 py-2.5 text-xs font-bold text-[#3A0A12] shadow-sm transition-colors hover:bg-[#E5B869]"
              >
                <UserPlus className="h-4 w-4 text-[#800020] transition-colors group-hover:text-[#3A0A12]" />
                {t.memberCta}
              </Link>
              <Link
                href="/catalogue"
                className="group inline-flex items-center justify-center gap-2 rounded-xl border border-[#FAF2E8]/25 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-[#FAF2E8] transition-colors hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#3A0A12]"
              >
                <Library className="h-4 w-4 text-[#E5B869] transition-colors group-hover:text-[#3A0A12]" />
                {t.catalogueCta}
              </Link>
            </div>

            <nav aria-label={t.socialTitle} className="mt-5 flex items-center gap-2">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FAF2E8]/20 bg-white/[0.03] text-[#EADFD5]/85 transition-colors hover:border-[#E5B869] hover:bg-[#E5B869] hover:text-[#3A0A12]"
                >
                  <Icon size={15} color="currentColor" />
                </a>
              ))}
            </nav>
          </div>
        </div>

        {/* Bottom Hairline & Legal Row */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#FAF2E8]/12 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-[#D9C9BD]/70">
            © {year} {t.copyright}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#D9C9BD]/65">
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
    </footer>
  );
};

export default Footer;
