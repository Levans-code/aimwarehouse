import { X } from 'lucide-react';
import { useState, FormEvent, useEffect } from 'react';
import { InventoryFormData } from './add-inventory-modal';

interface EditInventoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: InventoryFormData) => void;
    initialData: InventoryFormData | null;
    locations?: { id: number; name: string }[];
    categories?: string[];
}

export default function EditInventoryModal({
    isOpen,
    onClose,
    onSubmit,
    initialData,
    locations,
    categories,
}: EditInventoryModalProps) {
    const [formData, setFormData] = useState<InventoryFormData>({
        sku: '',
        name: '',
        category: '',
        quantity: 0,
        location_id: null,
        minStockLevel: 0,
        maxStockLevel: 0,
        unitPrice: 0,
        supplier: '',
        description: '',
    });

    const [errors, setErrors] = useState<Partial<Record<keyof InventoryFormData, string>>>({});

    const categoriesFallback = ['Electronics', 'Furniture', 'Stationery', 'Hardware', 'Office Supplies'];
    const locationsFallback: { id: number; name: string }[] = [];
    const locationsList: { id: number; name: string }[] = locations ?? locationsFallback;
    const categoriesList: string[] = categories ?? categoriesFallback;

    // Load initial data when modal opens or data changes
    useEffect(() => {
        if (isOpen && initialData) {
            // Map any `location` or `location_id` coming from initialData to location_id
            setFormData({
                ...initialData,
                location_id: (initialData as any).location_id ?? (initialData as any).location ?? null,
            });
        }
    }, [isOpen, initialData]);

    const validateForm = (): boolean => {
        const newErrors: Partial<Record<keyof InventoryFormData, string>> = {};

        if (!formData.sku.trim()) {
            newErrors.sku = 'SKU is required';
        }
        if (!formData.name.trim()) {
            newErrors.name = 'Product name is required';
        }
        if (!formData.category) {
            newErrors.category = 'Category is required';
        }
        if (formData.quantity < 0) {
            newErrors.quantity = 'Quantity cannot be negative';
        }
        if (!formData.location_id) {
            newErrors.location_id = 'Location is required';
        }
        if (formData.minStockLevel < 0) {
            newErrors.minStockLevel = 'Min stock level cannot be negative';
        }
        if (formData.maxStockLevel < formData.minStockLevel) {
            newErrors.maxStockLevel = 'Max stock level must be greater than min stock level';
        }
        if (formData.unitPrice < 0) {
            newErrors.unitPrice = 'Unit price cannot be negative';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (validateForm()) {
            onSubmit(formData);
            handleClose();
        }
    };

    const handleClose = () => {
        setFormData({
            sku: '',
            name: '',
            category: '',
            quantity: 0,
            location_id: null,
            minStockLevel: 0,
            maxStockLevel: 0,
            unitPrice: 0,
            supplier: '',
            description: '',
        });
        setErrors({});
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 flex items-center justify-between border-b border-[#E2E4EB] bg-white px-6 py-4">
                    <h2 className="font-manrope text-2xl font-bold text-[#030303]">
                        Edit Inventory Item
                    </h2>
                    <button
                        onClick={handleClose}
                        className="rounded-lg p-2 text-[#868C99] transition-colors hover:bg-[#EFF1F5]"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6">
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        {/* SKU */}
                        <div>
                            <label className="mb-2 block font-inter text-sm font-medium text-[#2C323F]">
                                SKU <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.sku}
                                onChange={(e) =>
                                    setFormData({ ...formData, sku: e.target.value })
                                }
                                placeholder="e.g., SKU-2847"
                                className={`w-full rounded-lg border ${errors.sku ? 'border-red-500' : 'border-[#E2E4EB]'} px-4 py-2 font-inter text-sm focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20`}
                            />
                            {errors.sku && (
                                <p className="mt-1 font-inter text-xs text-red-500">
                                    {errors.sku}
                                </p>
                            )}
                        </div>

                        {/* Product Name */}
                        <div>
                            <label className="mb-2 block font-inter text-sm font-medium text-[#2C323F]">
                                Product Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({ ...formData, name: e.target.value })
                                }
                                placeholder="e.g., Wireless Mouse"
                                className={`w-full rounded-lg border ${errors.name ? 'border-red-500' : 'border-[#E2E4EB]'} px-4 py-2 font-inter text-sm focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20`}
                            />
                            {errors.name && (
                                <p className="mt-1 font-inter text-xs text-red-500">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Category */}
                        <div>
                            <label className="mb-2 block font-inter text-sm font-medium text-[#2C323F]">
                                Category <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.category}
                                onChange={(e) =>
                                    setFormData({ ...formData, category: e.target.value })
                                }
                                className={`w-full rounded-lg border ${errors.category ? 'border-red-500' : 'border-[#E2E4EB]'} px-4 py-2 font-inter text-sm focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20`}
                            >
                                <option value="">Select category</option>
                                {categoriesList.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                            {errors.category && (
                                <p className="mt-1 font-inter text-xs text-red-500">
                                    {errors.category}
                                </p>
                            )}
                        </div>

                        {/* Location */}
                        <div>
                            <label className="mb-2 block font-inter text-sm font-medium text-[#2C323F]">
                                Warehouse Location <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.location_id ?? ''}
                                onChange={(e) =>
                                    setFormData({ ...formData, location_id: e.target.value ? parseInt(e.target.value) : null })
                                }
                                className={`w-full rounded-lg border ${errors.location_id ? 'border-red-500' : 'border-[#E2E4EB]'} px-4 py-2 font-inter text-sm focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20`}
                            >
                                <option value="">Select location</option>
                                {locationsList.map((loc) => (
                                    <option key={loc.id} value={loc.id}>
                                        {loc.name}
                                    </option>
                                ))}
                            </select>
                            {errors.location_id && (
                                <p className="mt-1 font-inter text-xs text-red-500">
                                    {errors.location_id}
                                </p>
                            )}
                        </div>

                        {/* Quantity */}
                        <div>
                            <label className="mb-2 block font-inter text-sm font-medium text-[#2C323F]">
                                Current Quantity
                            </label>
                            <input
                                type="number"
                                value={formData.quantity}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        quantity: parseInt(e.target.value) || 0,
                                    })
                                }
                                min="0"
                                className={`w-full rounded-lg border ${errors.quantity ? 'border-red-500' : 'border-[#E2E4EB]'} px-4 py-2 font-inter text-sm focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20`}
                            />
                            {errors.quantity && (
                                <p className="mt-1 font-inter text-xs text-red-500">
                                    {errors.quantity}
                                </p>
                            )}
                        </div>

                        {/* Unit Price */}
                        <div>
                            <label className="mb-2 block font-inter text-sm font-medium text-[#2C323F]">
                                Unit Price ($)
                            </label>
                            <input
                                type="number"
                                value={formData.unitPrice}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        unitPrice: parseFloat(e.target.value) || 0,
                                    })
                                }
                                min="0"
                                step="0.01"
                                className={`w-full rounded-lg border ${errors.unitPrice ? 'border-red-500' : 'border-[#E2E4EB]'} px-4 py-2 font-inter text-sm focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20`}
                            />
                            {errors.unitPrice && (
                                <p className="mt-1 font-inter text-xs text-red-500">
                                    {errors.unitPrice}
                                </p>
                            )}
                        </div>

                        {/* Min Stock Level */}
                        <div>
                            <label className="mb-2 block font-inter text-sm font-medium text-[#2C323F]">
                                Min Stock Level
                            </label>
                            <input
                                type="number"
                                value={formData.minStockLevel}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        minStockLevel: parseInt(e.target.value) || 0,
                                    })
                                }
                                min="0"
                                className={`w-full rounded-lg border ${errors.minStockLevel ? 'border-red-500' : 'border-[#E2E4EB]'} px-4 py-2 font-inter text-sm focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20`}
                            />
                            {errors.minStockLevel && (
                                <p className="mt-1 font-inter text-xs text-red-500">
                                    {errors.minStockLevel}
                                </p>
                            )}
                        </div>

                        {/* Max Stock Level */}
                        <div>
                            <label className="mb-2 block font-inter text-sm font-medium text-[#2C323F]">
                                Max Stock Level
                            </label>
                            <input
                                type="number"
                                value={formData.maxStockLevel}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        maxStockLevel: parseInt(e.target.value) || 0,
                                    })
                                }
                                min="0"
                                className={`w-full rounded-lg border ${errors.maxStockLevel ? 'border-red-500' : 'border-[#E2E4EB]'} px-4 py-2 font-inter text-sm focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20`}
                            />
                            {errors.maxStockLevel && (
                                <p className="mt-1 font-inter text-xs text-red-500">
                                    {errors.maxStockLevel}
                                </p>
                            )}
                        </div>

                        {/* Supplier */}
                        <div className="md:col-span-2">
                            <label className="mb-2 block font-inter text-sm font-medium text-[#2C323F]">
                                Supplier
                            </label>
                            <input
                                type="text"
                                value={formData.supplier}
                                onChange={(e) =>
                                    setFormData({ ...formData, supplier: e.target.value })
                                }
                                placeholder="e.g., Tech Supplies Co."
                                className="w-full rounded-lg border border-[#E2E4EB] px-4 py-2 font-inter text-sm focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                            />
                        </div>

                        {/* Description */}
                        <div className="md:col-span-2">
                            <label className="mb-2 block font-inter text-sm font-medium text-[#2C323F]">
                                Description
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData({ ...formData, description: e.target.value })
                                }
                                placeholder="Enter product description..."
                                rows={3}
                                className="w-full rounded-lg border border-[#E2E4EB] px-4 py-2 font-inter text-sm focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                            />
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-lg border border-[#E2E4EB] px-6 py-2.5 font-inter text-sm font-medium text-[#2C323F] transition-colors hover:bg-[#EFF1F5]"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="rounded-full bg-[#43D6F9] px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-lg"
                        >
                            Update Item
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
