import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head } from '@inertiajs/react';
import { Barcode, Plus, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface MaterialTag {
    id: number;
    tag_number: string;
    barcode: string;
    inventory: {
        name: string;
        sku: string;
    };
    quantity_on_tag: number;
    batch_number?: string;
    status: string;
    printed_date: string;
}

export default function Index({ materialTags }: { materialTags: MaterialTag[] }) {
    return (
        <AppSidebarLayout>
            <Head title="Material Tags" />

            <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Material Tags</h1>
                        <p className="text-muted-foreground">
                            Generate and print barcode labels for inventory items
                        </p>
                    </div>
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Generate Tag
                    </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {materialTags && materialTags.length > 0 ? (
                        materialTags.map((tag) => (
                            <Card key={tag.id} className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <Barcode className="h-5 w-5 text-muted-foreground" />
                                        <span className="font-mono text-sm">
                                            {tag.tag_number}
                                        </span>
                                    </div>
                                    <span
                                        className={`text-xs px-2 py-1 rounded ${
                                            tag.status === 'active'
                                                ? 'bg-green-100 text-green-700'
                                                : 'bg-gray-100 text-gray-700'
                                        }`}
                                    >
                                        {tag.status}
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    <div>
                                        <p className="text-sm font-medium">
                                            {tag.inventory.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            SKU: {tag.inventory.sku}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            Quantity:
                                        </span>
                                        <span className="font-semibold">
                                            {tag.quantity_on_tag}
                                        </span>
                                    </div>
                                    {tag.batch_number && (
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-muted-foreground">
                                                Batch:
                                            </span>
                                            <span>{tag.batch_number}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="mt-4 pt-4 border-t">
                                    <Button variant="outline" size="sm" className="w-full">
                                        <Printer className="mr-2 h-4 w-4" />
                                        Print Label
                                    </Button>
                                </div>
                            </Card>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12">
                            <Barcode className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">
                                No material tags generated yet
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AppSidebarLayout>
    );
}
