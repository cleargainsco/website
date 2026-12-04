<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Marketing\UpdateShippingOfferAction;
use App\Enums\Permission;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateShippingOfferRequest;
use App\Http\Resources\MoneyResource;
use App\Models\ShippingOffer;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class ShippingOfferController extends Controller
{
    public function edit(): Response
    {
        $this->authorize(Permission::MarketingManage->value);

        $offer = ShippingOffer::current();

        return Inertia::render('admin/shipping-offer/edit', [
            'offer' => [
                'is_enabled' => $offer->is_enabled,
                'threshold' => new MoneyResource($offer->threshold_minor),
                'banner_text' => $offer->banner_text,
            ],
        ]);
    }

    public function update(UpdateShippingOfferRequest $request, UpdateShippingOfferAction $action): RedirectResponse
    {
        $action->handle($request->toShippingOfferData());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Saved the free shipping offer.')]);

        return back();
    }
}
