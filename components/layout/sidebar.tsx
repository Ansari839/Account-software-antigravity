"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
    LayoutDashboard,
    PieChart,
    FileText,
    Settings,
    ChevronDown,
    ChevronRight,
    Box
} from "lucide-react"
import { useState } from "react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

const sidebarItems = [
    {
        title: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
    },
    {
        title: "Analytics",
        href: "/analytics",
        icon: PieChart,
    },
    {
        title: "Reports",
        href: "/reports",
        icon: FileText,
    },
    {
        title: "Chart of Accounts",
        href: "/coa",
        icon: FileText,
    },
    {
        title: "Products",
        href: "/products", // Base href, but we'll use subItems
        icon: Box,
        subItems: [
            { title: "Product List", href: "/products" },
            { title: "Categories", href: "/products/categories" },
            { title: "Variants", href: "/products/variants" },
            { title: "Warehouses", href: "/products/warehouses" },
        ]
    },
    {
        title: "Settings",
        href: "/settings",
        icon: Settings,
    },
]

export function Sidebar() {
    const pathname = usePathname()
    const [openItems, setOpenItems] = useState<string[]>(["Products"]) // Default open for demo

    const toggleItem = (title: string) => {
        setOpenItems(prev =>
            prev.includes(title) ? prev.filter(i => i !== title) : [...prev, title]
        )
    }

    return (
        <aside className="hidden w-64 flex-col border-r bg-background md:flex sticky top-0 h-screen">
            <div className="flex h-16 items-center border-b px-6">
                <Link href="/" className="flex items-center gap-2 font-semibold">
                    <span className="text-xl">FinanceApp</span>
                </Link>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
                <nav className="grid items-start px-4 text-sm font-medium gap-1">
                    {sidebarItems.map((item) => (
                        item.subItems ? (
                            <Collapsible
                                key={item.title}
                                open={openItems.includes(item.title)}
                                onOpenChange={() => toggleItem(item.title)}
                            >
                                <CollapsibleTrigger className={cn(
                                    "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary text-muted-foreground",
                                    pathname.startsWith(item.href) && "text-primary"
                                )}>
                                    <div className="flex items-center gap-3">
                                        <item.icon className="h-4 w-4" />
                                        {item.title}
                                    </div>
                                    {openItems.includes(item.title) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                </CollapsibleTrigger>
                                <CollapsibleContent className="pl-9 space-y-1 pt-1">
                                    {item.subItems.map(sub => (
                                        <Link
                                            key={sub.href}
                                            href={sub.href}
                                            className={cn(
                                                "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                                                pathname === sub.href
                                                    ? "bg-muted text-primary"
                                                    : "text-muted-foreground"
                                            )}
                                        >
                                            {sub.title}
                                        </Link>
                                    ))}
                                </CollapsibleContent>
                            </Collapsible>
                        ) : (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary",
                                    pathname === item.href
                                        ? "bg-muted text-primary"
                                        : "text-muted-foreground"
                                )}
                            >
                                <item.icon className="h-4 w-4" />
                                {item.title}
                            </Link>
                        )
                    ))}
                </nav>
            </div>
        </aside>
    )
}
