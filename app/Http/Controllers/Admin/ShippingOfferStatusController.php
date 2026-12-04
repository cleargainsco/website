<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateShippingOfferStatusRequest;
use App\Models\ShippingOffer;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

final class ShippingOfferStatusController extends Controller
{
    public function update(UpdateShippingOfferStatusRequest $request): RedirectResponse
    {
        $enabled = $request->boolean('is_enabled');

        ShippingOffer::current()->update(['is_enabled' => $enabled]);

        Inertia::flash('toast', ['type' => 'success', 'message' => $enabled ? __('Free shipping is live.') : __('Free shipping is off.')]);

        return back();
    }
}
