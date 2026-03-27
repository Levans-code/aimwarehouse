import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
    icon: LucideIcon;
    label: string;
    value: string | number;
    iconColor?: string;
}

export default function StatsCard({
    icon: Icon,
    label,
    value,
    iconColor = '#43D6F9',
}: StatsCardProps) {
    return (
        <div className="group flex items-center gap-4 rounded-xl bg-white p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div
                className="flex h-14 w-14 items-center justify-center rounded-full"
                style={{ backgroundColor: `${iconColor}20` }}
            >
                <Icon size={28} style={{ color: iconColor }} strokeWidth={2} />
            </div>
            <div className="flex-1">
                <p className="font-inter text-sm font-medium text-[#868C99]">
                    {label}
                </p>
                <p className="font-manrope text-3xl font-bold text-[#030303]">
                    {value}
                </p>
            </div>
        </div>
    );
}
