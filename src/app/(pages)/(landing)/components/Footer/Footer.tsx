'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Acme } from 'next/font/google'

// Acme is named in the MUI theme but never loaded anywhere; load it here for the wordmark.
const acme = Acme({ weight: '400', subsets: ['latin'], display: 'swap' })

// ponytail: hard-coded so the links render in the HTML for SEO; mirrors the admin-chosen
// states from /landingpage/explore-states — update here when a state is added there.
const STATES = [
    { name: 'Himachal Pradesh', code: 'HP' },
    { name: 'Uttarakhand', code: 'UK' },
    { name: 'Karnataka', code: 'KA' },
    { name: 'Kerala', code: 'KL' },
    { name: 'Rajasthan', code: 'RJ' },
    { name: 'Ladakh', code: 'LA' },
]

const SECTIONS = [
    {
        title: 'Explore',
        links: [
            ...STATES.map((s) => ({ label: `${s.name} Trips`, href: `/explore/${s.code}` })),
            { label: 'All Trips', href: '/trips' },
        ],
    },
    {
        title: 'Discover',
        links: [
            { label: 'Treks', href: '/treks' },
            { label: 'Blog', href: '/blog' },
        ],
    },
    {
        title: 'Company',
        links: [
            { label: 'About Us', href: '/about' },
            { label: 'Partner With Us', href: '/partner-with-us' },
            { label: 'Contact Us', href: '/contact' },
        ],
    },
    {
        title: 'Policies',
        links: [
            { label: 'Privacy Policy', href: '/privacy-policy' },
            { label: 'Refund Policy', href: '/booking-policy' },
        ],
    },
]

const CONTACT = [
    { label: 'support@wondrr.in', href: 'mailto:support@wondrr.in' },
    { label: '+91 96674 27187', href: 'tel:+919667427187' },
    { label: '+91 91513 15550', href: 'tel:+919151315550' },
]

const WHATSAPP = 'https://wa.me/919667427187?text=Hi%20Wondrr%2C%20I%27d%20like%20to%20plan%20a%20trip'

const SOCIAL = [
    {
        label: 'Instagram',
        href: 'https://instagram.com/wondrr.in',
        icon: <Image src="/svg/instagram.svg" width={26} height={26} alt="" />,
    },
    {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/company/wondrr',
        icon: <Image src="/png/linkedin.png" width={20} height={20} alt="" />,
    },
    {
        label: 'YouTube',
        href: 'https://www.youtube.com/@wondrrtrips',
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white" aria-hidden="true">
                <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
        ),
    },
]

// Official marks from Wikimedia Commons, in public/icons/payments.
const PAYMENTS = [
    { label: 'Visa', src: '/icons/payments/visa.svg' },
    { label: 'Mastercard', src: '/icons/payments/mastercard.svg' },
    { label: 'RuPay', src: '/icons/payments/rupay.svg' },
    { label: 'UPI', src: '/icons/payments/upi.svg' },
]

const Footer = () => (
    <footer className="relative w-full overflow-hidden bg-neutral-900 pb-24 text-white lg:pb-0">
        <div className="mx-auto flex w-full max-w-[1520px] flex-col gap-12 px-6 pt-14 md:px-12 md:pt-20">
            {/* Brand + CTA */}
            <div className="flex flex-col gap-8 border-b border-white/10 pb-16 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex max-w-xl flex-col gap-4">
                    <p className="text-2xl font-semibold leading-snug md:text-3xl">
                        Discover and book fixed-departure group trips from India&apos;s top verified travel communities
                    </p>
                </div>
                <a
                    href={WHATSAPP}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex w-full items-center justify-center gap-4 rounded-2xl bg-[#FFD976] px-8 py-5 text-lg font-semibold text-neutral-900 transition-transform hover:-translate-y-0.5 sm:w-auto md:text-xl"
                >
                    <Image src="/icons/whatsapp_logo.png" width={36} height={36} alt="" />
                    Plan your trip with us
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </a>
            </div>

            {/* Links */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
                <div className="col-span-2 flex flex-col gap-5 md:col-span-3 lg:col-span-1">
                    <h4 className="text-xs font-medium uppercase tracking-widest text-neutral-500">Get in touch</h4>
                    <ul className="flex flex-col gap-3">
                        {CONTACT.map((c) => (
                            <li key={c.label}>
                                <a href={c.href} className="text-base text-neutral-200 transition-colors hover:text-[#FFD976]">
                                    {c.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                    <div className="flex gap-3">
                        {SOCIAL.map((s) => (
                            <a
                                key={s.label}
                                href={s.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={s.label}
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
                            >
                                {s.icon}
                            </a>
                        ))}
                    </div>
                </div>

                {SECTIONS.map((section) => (
                    <nav key={section.title} aria-label={section.title} className="flex flex-col gap-5">
                        <h4 className="text-xs font-medium uppercase tracking-widest text-neutral-500">{section.title}</h4>
                        <ul className="flex flex-col gap-3">
                            {section.links.map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className="text-sm text-neutral-300 transition-colors hover:text-[#FFD976] md:text-base">
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                ))}
            </div>

            {/* Payments */}
            <div>
                <ul className="flex flex-wrap gap-3">
                    {PAYMENTS.map((p) => (
                        <li key={p.label} title={p.label} className="flex h-11 w-20 items-center justify-center rounded-lg bg-white px-3">
                            <Image src={p.src} alt={p.label} width={56} height={24} className="h-6 w-auto max-w-full object-contain" />
                        </li>
                    ))}
                </ul>
            </div>

            {/* Bottom bar */}
            <div className="flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-neutral-500 md:flex-row md:justify-between md:text-sm">
                <p>© {new Date().getFullYear()} Madhurmani Networks (OPC) Pvt. Ltd. All rights reserved.</p>
                <p>Made with love for travellers in India ❤️</p>
            </div>
        </div>

        {/* Big wordmark, bottom-cropped, decorative */}
        <div aria-hidden="true" className="pointer-events-none mt-2 select-none overflow-hidden">
            <p className={`${acme.className} translate-y-[16%] whitespace-nowrap text-center text-[26vw] leading-[0.8] text-neutral-800 2xl:text-[400px]`}>
                wondrr
            </p>
        </div>
    </footer>
)

export default Footer
