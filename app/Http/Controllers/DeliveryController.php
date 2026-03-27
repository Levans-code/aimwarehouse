<?php

namespace App\Http\Controllers;

use App\Models\Delivery;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DeliveryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('deliveries', [
            'deliveries' => Delivery::all(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'order_number' => 'required|unique:deliveries',
            'status' => 'required|in:pending,in_transit,delivered,cancelled',
            'delivery_date' => 'required|date',
            'customer_name' => 'required',
            'customer_address' => 'required',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'items' => 'nullable|array',
        ]);

        Delivery::create($validated);

        return redirect()->back()->with('success', 'Delivery created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Delivery $delivery)
    {
        $validated = $request->validate([
            'order_number' => 'required|unique:deliveries,order_number,' . $delivery->id,
            'status' => 'required|in:pending,in_transit,delivered,cancelled',
            'delivery_date' => 'required|date',
            'customer_name' => 'required',
            'customer_address' => 'required',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
            'items' => 'nullable|array',
        ]);

        $delivery->update($validated);

        return redirect()->back()->with('success', 'Delivery updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Delivery $delivery)
    {
        $delivery->delete();

        return redirect()->back()->with('success', 'Delivery deleted successfully.');
    }
}
