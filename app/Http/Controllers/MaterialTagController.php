<?php

namespace App\Http\Controllers;

use App\Models\MaterialTag;
use App\Models\Inventory;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MaterialTagController extends Controller
{
    /**
     * Display material tags list
     */
    public function index()
    {
        $tags = MaterialTag::with(['inventory', 'printedBy'])
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('MaterialTags/Index', [
            'materialTags' => $tags,
        ]);
    }

    /**
     * Generate and print material tag
     */
    public function generate(Request $request)
    {
        $validated = $request->validate([
            'inventory_id' => 'required|exists:inventories,id',
            'quantity_on_tag' => 'required|integer|min:1',
            'batch_number' => 'nullable|string|max:100',
        ]);

        $tagNumber = MaterialTag::generateTagNumber();
        $barcode = MaterialTag::generateBarcode($tagNumber);

        $tag = MaterialTag::create([
            'inventory_id' => $validated['inventory_id'],
            'tag_number' => $tagNumber,
            'barcode' => $barcode,
            'qr_code' => $barcode, // Can be enhanced to generate QR code data
            'quantity_on_tag' => $validated['quantity_on_tag'],
            'batch_number' => $validated['batch_number'] ?? null,
            'printed_date' => now(),
            'printed_by_user_id' => auth()->id(),
            'status' => 'active',
        ]);

        // Update inventory barcode if not set
        $inventory = Inventory::find($validated['inventory_id']);
        if (!$inventory->barcode) {
            $inventory->update(['barcode' => $barcode]);
        }

        return redirect()->back()->with('success', 'Material tag generated successfully.')
            ->with('tag_data', $tag);
    }

    /**
     * Print material tag (returns PDF or label format)
     */
    public function print(MaterialTag $materialTag)
    {
        $materialTag->load('inventory');

        // Return view for printing
        return Inertia::render('MaterialTags/Print', [
            'materialTag' => $materialTag,
        ]);
    }

    /**
     * Cancel material tag
     */
    public function cancel(MaterialTag $materialTag)
    {
        $materialTag->update(['status' => 'cancelled']);

        return redirect()->back()->with('success', 'Material tag cancelled.');
    }
}
