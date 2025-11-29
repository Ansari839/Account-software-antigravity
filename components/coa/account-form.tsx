"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Account, AccountType } from "@/types/coa"
import { useEffect } from "react"

const accountFormSchema = z.object({
    name: z.string().min(2, {
        message: "Account name must be at least 2 characters.",
    }),
    code: z.string().min(1, {
        message: "Account code is required.",
    }),
    type: z.enum(['Asset', 'Liability', 'Equity', 'Revenue', 'Expense']),
    isControlAccount: z.boolean().default(false),
    isPostingAllowed: z.boolean().default(true),
    isActive: z.boolean().default(true),
    openingBalance: z.coerce.number().default(0),
})

type AccountFormValues = z.infer<typeof accountFormSchema>

interface AccountFormProps {
    initialData?: Account | null
    parentAccount?: Account | null
    onSubmit: (data: AccountFormValues) => void
    onCancel: () => void
}

export function AccountForm({ initialData, parentAccount, onSubmit, onCancel }: AccountFormProps) {
    const form = useForm<AccountFormValues>({
        resolver: zodResolver(accountFormSchema),
        defaultValues: {
            name: "",
            code: "",
            type: "Asset",
            isControlAccount: false,
            isPostingAllowed: true,
            isActive: true,
            openingBalance: 0,
        },
    })

    useEffect(() => {
        if (initialData) {
            form.reset({
                name: initialData.name,
                code: initialData.code,
                type: initialData.type,
                isControlAccount: initialData.isControlAccount,
                isPostingAllowed: initialData.isPostingAllowed,
                isActive: initialData.isActive,
                openingBalance: initialData.openingBalance,
            })
        } else if (parentAccount) {
            // Inherit type from parent
            form.reset({
                type: parentAccount.type,
                code: `${parentAccount.code}-`, // Suggest code prefix
            })
        }
    }, [initialData, parentAccount, form])

    function handleSubmit(data: AccountFormValues) {
        onSubmit(data)
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Account Name</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g. Cash in Hand" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Account Code</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g. 10001" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Account Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!!parentAccount}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select account type" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Asset">Asset</SelectItem>
                                    <SelectItem value="Liability">Liability</SelectItem>
                                    <SelectItem value="Equity">Equity</SelectItem>
                                    <SelectItem value="Revenue">Revenue</SelectItem>
                                    <SelectItem value="Expense">Expense</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormField
                        control={form.control}
                        name="isControlAccount"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                    <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>
                                        Control Account
                                    </FormLabel>
                                    <FormDescription>
                                        This account can have child accounts.
                                    </FormDescription>
                                </div>
                            </FormItem>
                        )}
                    />
                </div>

                <div className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                    <FormField
                        control={form.control}
                        name="isPostingAllowed"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                    <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>
                                        Allow Posting
                                    </FormLabel>
                                    <FormDescription>
                                        Transactions can be posted to this account.
                                    </FormDescription>
                                </div>
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                    control={form.control}
                    name="openingBalance"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Opening Balance</FormLabel>
                            <FormControl>
                                <Input type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                    <Button type="submit">Save Account</Button>
                </div>
            </form>
        </Form>
    )
}
