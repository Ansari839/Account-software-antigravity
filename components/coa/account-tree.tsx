"use client"

import * as React from "react"
import { ChevronRight, ChevronDown, Folder, File, Plus, Edit, Trash } from "lucide-react"
import { cn } from "@/lib/utils"
import { Account } from "@/types/coa"
import { Button } from "@/components/ui/button"

interface AccountTreeProps {
    accounts: Account[]
    level?: number
    onSelect?: (account: Account) => void
    onAdd?: (parent: Account) => void
    onEdit?: (account: Account) => void
    onDelete?: (account: Account) => void
}

export function AccountTree({
    accounts,
    level = 0,
    onSelect,
    onAdd,
    onEdit,
    onDelete
}: AccountTreeProps) {
    return (
        <div className="w-full">
            {accounts.map((account) => (
                <AccountTreeNode
                    key={account.id}
                    account={account}
                    level={level}
                    onSelect={onSelect}
                    onAdd={onAdd}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    )
}

function AccountTreeNode({
    account,
    level,
    onSelect,
    onAdd,
    onEdit,
    onDelete
}: {
    account: Account;
    level: number;
    onSelect?: (account: Account) => void;
    onAdd?: (parent: Account) => void;
    onEdit?: (account: Account) => void;
    onDelete?: (account: Account) => void;
}) {
    const [isOpen, setIsOpen] = React.useState(level < 1) // Auto-expand top level
    const hasChildren = account.children && account.children.length > 0

    return (
        <div>
            <div
                className={cn(
                    "flex items-center py-2 px-2 hover:bg-muted/50 rounded-md group cursor-pointer",
                    level > 0 && "ml-4"
                )}
                onClick={() => onSelect?.(account)}
            >
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        setIsOpen(!isOpen)
                    }}
                    className={cn(
                        "p-1 rounded-sm hover:bg-muted mr-1",
                        !hasChildren && "opacity-0 pointer-events-none"
                    )}
                >
                    {isOpen ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                </button>

                {account.isControlAccount ? (
                    <Folder className="h-4 w-4 text-blue-500 mr-2" />
                ) : (
                    <File className="h-4 w-4 text-green-500 mr-2" />
                )}

                <div className="flex-1 flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-sm font-medium">{account.name}</span>
                        <span className="text-xs text-muted-foreground">{account.code}</span>
                    </div>

                    <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1">
                        {account.isControlAccount && (
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); onAdd?.(account); }}>
                                <Plus className="h-3 w-3" />
                            </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); onEdit?.(account); }}>
                            <Edit className="h-3 w-3" />
                        </Button>
                        {!hasChildren && !account.isControlAccount && ( // Only allow delete if leaf node (simplified rule)
                            <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={(e) => { e.stopPropagation(); onDelete?.(account); }}>
                                <Trash className="h-3 w-3" />
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {isOpen && hasChildren && (
                <AccountTree
                    accounts={account.children!}
                    level={level + 1}
                    onSelect={onSelect}
                    onAdd={onAdd}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            )}
        </div>
    )
}
