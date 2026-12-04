<?php

declare(strict_types=1);

use App\Models\ShippingOffer;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('admins see the offer with its defaults', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->get(route('admin.shipping-offer.edit'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/shipping-offer/edit')
            ->where('offer.is_enabled', false)
            ->where('offer.threshold.minor', 20000)
            ->where('offer.banner_text', 'Free shipping on orders over {threshold}'));
});

test('an admin changes the minimum and banner without changing whether it is live', function () {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.shipping-offer.update'), ['threshold' => '149.50', 'banner_text' => 'Spend {threshold}, ship free'])
        ->assertSessionHasNoErrors();

    $offer = ShippingOffer::current();

    expect($offer->isEnabled())->toBeFalse()
        ->and($offer->threshold_minor->getMinorAmount()->toInt())->toBe(14950)
        ->and($offer->banner_text)->toBe('Spend {threshold}, ship free');
});

test('the banner has to mention the minimum, and the minimum has to be a sensible amount', function (array $form, string $field) {
    $this->actingAs(User::factory()->admin()->create())
        ->put(route('admin.shipping-offer.update'), [...['threshold' => '200', 'banner_text' => 'Over {threshold}'], ...$form])
        ->assertSessionHasErrors($field);
})->with([
    'no placeholder' => [['banner_text' => 'Free shipping today'], 'banner_text'],
    'zero' => [['threshold' => '0'], 'threshold'],
    'fractions of a cent' => [['threshold' => '10.005'], 'threshold'],
]);

test('the switch turns free shipping on and off on its own', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->put(route('admin.shipping-offer.status.update'), ['is_enabled' => '1'])->assertSessionHasNoErrors();
    expect(ShippingOffer::current()->isEnabled())->toBeTrue();

    $this->actingAs($admin)->put(route('admin.shipping-offer.status.update'), ['is_enabled' => '0']);
    expect(ShippingOffer::current()->isEnabled())->toBeFalse();
});

test('customers cannot see or change the offer', function () {
    $customer = User::factory()->customer()->create();

    $this->actingAs($customer)->get(route('admin.shipping-offer.edit'))->assertForbidden();
    $this->actingAs($customer)->put(route('admin.shipping-offer.update'), [])->assertForbidden();
    $this->actingAs($customer)->put(route('admin.shipping-offer.status.update'), [])->assertForbidden();
});
