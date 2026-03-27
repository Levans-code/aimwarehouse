import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head, Link } from '@inertiajs/react';
import { ListChecks, Plus, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface PickingList {
    id: number;
    picking_list_number: string;
    status: string;
    client_po_number?: string;
    assigned_to?: string;
    total_items: number;
    total_picked: number;
    progress_percentage: number;
    created_at: string;
}

export default function Index({ pickingLists }: { pickingLists: PickingList[] }) {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-green-100 text-green-700';
            case 'in_progress':
                return 'bg-blue-100 text-blue-700';
            case 'pending':
                return 'bg-yellow-100 text-yellow-700';
            case 'cancelled':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <AppSidebarLayout>
            <Head title="Picking Lists" />

            <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Picking Lists</h1>
                        <p className="text-muted-foreground">
                            Manage warehouse picking operations with barcode scanning
                        </p>
                    </div>
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Create Picking List
                    </Button>
                </div>

                <div className="space-y-4">
                    {pickingLists && pickingLists.length > 0 ? (
                        pickingLists.map((list) => (
                            <Card key={list.id} className="p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-semibold">
                                                {list.picking_list_number}
                                            </h3>
                                            <Badge className={getStatusColor(list.status)}>
                                                {list.status.replace('_', ' ')}
                                            </Badge>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                                            <div>
                                                <p className="text-sm text-muted-foreground">
                                                    Client PO
                                                </p>
                                                <p className="font-medium">
                                                    {list.client_po_number || 'N/A'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">
                                                    Assigned To
                                                </p>
                                                <p className="font-medium">
                                                    {list.assigned_to || 'Unassigned'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">
                                                    Progress
                                                </p>
                                                <p className="font-medium">
                                                    {list.total_picked} / {list.total_items} items
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-muted-foreground">
                                                    Created
                                                </p>
                                                <p className="font-medium">
                                                    {new Date(list.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="mt-4">
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="bg-blue-600 h-2 rounded-full"
                                                    style={{
                                                        width: `${list.progress_percentage}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <Link
                                        href={`/picking-lists/${list.id}`}
                                        className="ml-4"
                                    >
                                        <Button variant="outline" size="sm">
                                            <Eye className="mr-2 h-4 w-4" />
                                            View
                                        </Button>
                                    </Link>
                                </div>
                            </Card>
                        ))
                    ) : (
                        <div className="text-center py-12">
                            <ListChecks className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                            <p className="text-muted-foreground">No picking lists found</p>
                        </div>
                    )}
                </div>
            </div>
        </AppSidebarLayout>
    );
}
