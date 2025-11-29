"use client"

import { useState, useEffect } from "react"
import { AppLayout } from "@/components/layout/app-layout"
import { AccountTree } from "@/components/coa/account-tree"
import { AccountForm } from "@/components/coa/account-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Account } from "@/types/coa"
import { Plus } from "lucide-react"

export default function COAPage() {
    const [accounts, setAccounts] = useState<Account[]>([])
    const [selectedAccount, setSelectedAccount] = useState<Account | null>(null)
    const [isAdding, setIsAdding] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [parentForAdd, setParentForAdd] = useState<Account | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    const fetchAccounts = async () => {
        setIsLoading(true)
        try {
            const res = await fetch('/api/accounts')
            if (!res.ok) throw new Error('Failed to fetch accounts')
            const data = await res.json()
            setAccounts(data)
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchAccounts()
    }, [])

    const handleSelect = (account: Account) => {
        setSelectedAccount(account)
        setIsAdding(false)
        setIsEditing(false)
    }

    const handleAdd = (parent: Account) => {
        setParentForAdd(parent)
        setIsAdding(true)
        setIsEditing(false)
        setSelectedAccount(null)
    }

    const handleEdit = (account: Account) => {
        setSelectedAccount(account)
        setIsEditing(true)
        setIsAdding(false)
    }

    const handleDelete = async (account: Account) => {
        if (confirm(`Are you sure you want to delete ${account.name}?`)) {
            try {
                const res = await fetch(`/api/accounts/${account.id}`, {
                    method: 'DELETE',
                })
                if (!res.ok) {
                    const error = await res.json()
                    alert(error.error)
                    return
                }
                fetchAccounts()
                setSelectedAccount(null)
            } catch (error) {
                console.error(error)
            }
        }
    }

    const handleFormSubmit = async (data: any) => {
        try {
            const url = isEditing && selectedAccount
                ? `/api/accounts/${selectedAccount.id}`
                : '/api/accounts'

            const method = isEditing ? 'PUT' : 'POST'

            const payload = {
                ...data,
                parentId: parentForAdd ? parentForAdd.id : (isEditing ? selectedAccount?.parentId : null)
            }

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })

            if (!res.ok) throw new Error('Failed to save account')

            fetchAccounts()
            setIsAdding(false)
            setIsEditing(false)
            setParentForAdd(null)
        } catch (error) {
            console.error(error)
        }
    }

    return (
        <AppLayout>
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Chart of Accounts</h2>
                <div className="flex items-center space-x-2">
                    <Button onClick={() => { setIsAdding(true); setSelectedAccount(null); setParentForAdd(null); }}>
                        <Plus className="mr-2 h-4 w-4" /> Add New Account
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-12 lg:grid-cols-12 h-[calc(100vh-12rem)]">
                {/* Left Sidebar: Account Tree */}
                <Card className="md:col-span-4 lg:col-span-3 overflow-hidden flex flex-col">
                    <CardHeader className="py-3 px-4 border-b bg-muted/50">
                        <CardTitle className="text-sm font-medium">Account Structure</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 flex-1 overflow-y-auto">
                        {isLoading ? (
                            <div className="p-4 text-center text-muted-foreground">Loading...</div>
                        ) : (
                            <AccountTree
                                accounts={accounts}
                                onSelect={handleSelect}
                                onAdd={handleAdd}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        )}
                    </CardContent>
                </Card>

                {/* Right Content: Details or Form */}
                <Card className="md:col-span-8 lg:col-span-9 overflow-hidden flex flex-col">
                    <CardHeader className="py-3 px-4 border-b">
                        <CardTitle className="text-lg">
                            {isAdding ? "Add New Account" : isEditing ? "Edit Account" : selectedAccount ? selectedAccount.name : "Account Details"}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 overflow-y-auto">
                        {isAdding || isEditing ? (
                            <AccountForm
                                initialData={isEditing ? selectedAccount : null}
                                parentAccount={parentForAdd}
                                onSubmit={handleFormSubmit}
                                onCancel={() => { setIsAdding(false); setIsEditing(false); }}
                            />
                        ) : selectedAccount ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Account Code</h4>
                                        <p className="text-lg font-semibold">{selectedAccount.code}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Account Type</h4>
                                        <p className="text-lg font-semibold">{selectedAccount.type}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Control Account</h4>
                                        <p className="text-lg">{selectedAccount.isControlAccount ? "Yes" : "No"}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Posting Allowed</h4>
                                        <p className="text-lg">{selectedAccount.isPostingAllowed ? "Yes" : "No"}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Opening Balance</h4>
                                        <p className="text-lg font-mono">{selectedAccount.openingBalance.toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground">Status</h4>
                                        <p className="text-lg">{selectedAccount.isActive ? "Active" : "Inactive"}</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex h-full items-center justify-center text-muted-foreground">
                                Select an account to view details
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    )
}
