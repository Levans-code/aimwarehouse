import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head } from '@inertiajs/react';
import { ListChecks } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function Show({ pickingList }: { pickingList: any }) {
    return (
        <AppSidebarLayout>
            <Head title={`Picking List - ${pickingList.picking_list_number}`} />

            <div className="p-6 space-y-6">
                <div className="flex items-center gap-3">
                    <ListChecks className="h-8 w-8" />
                    <div>
                        <h1 className="text-3xl font-bold">
                            {pickingList.picking_list_number}
                        </h1>
                        <p className="text-muted-foreground">Picking List Details</p>
                    </div>
                </div>

                <Card className="p-6">
                    <p className="text-center text-muted-foreground">
                        Detailed picking interface with barcode scanning will be implemented here
                    </p>
                </Card>
            </div>
        </AppSidebarLayout>
    );
}
