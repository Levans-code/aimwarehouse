import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head } from '@inertiajs/react';
import { PackageOpen } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function Show({ putawayTask }: { putawayTask: any }) {
    return (
        <AppSidebarLayout>
            <Head title={`Putaway Task - ${putawayTask.putaway_task_number}`} />

            <div className="p-6 space-y-6">
                <div className="flex items-center gap-3">
                    <PackageOpen className="h-8 w-8" />
                    <div>
                        <h1 className="text-3xl font-bold">
                            {putawayTask.putaway_task_number}
                        </h1>
                        <p className="text-muted-foreground">Putaway Task Details</p>
                    </div>
                </div>

                <Card className="p-6">
                    <p className="text-center text-muted-foreground">
                        Detailed putaway interface with location assignment will be implemented here
                    </p>
                </Card>
            </div>
        </AppSidebarLayout>
    );
}
