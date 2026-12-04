<?php

declare(strict_types=1);

use App\Models\ShippingOffer;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Shop\Models\DiscountCode;
use Shop\Models\Order;

function cartWorth(int $minor): void
{
    test()->post(route('cart.items.store'), ['product' => researchPeptide()->priced([1 => $minor])->create(['stock' => 5])->public_id, 'quantity' => 1]);
}

beforeEach(function () {
    config(['shop.shipping.flat_rate' => '9.95']);
    ShippingOffer::current()->update(['is_enabled' => true, 'threshold_minor' => 20000]);
});

test('an order that reaches the minimum ships free', function () {
    cartWorth(20000);

    $this->actingAs(User::factory()->customer()->create())
        ->post(route('checkout.store'), shippingAddress());

    $order = Order::query()->sole();

    expect($order->shipping_minor->getMinorAmount()->toInt())->toBe(0)
        ->and($order->total_minor->getMinorAmount()->toInt())->toBe(20000);
});

test('an order under the minimum pays the flat rate', function () {
    cartWorth(19999);

    $this->get(route('cart.show'))
        ->assertInertia(fn (Assert $page) => $page->where('shipping.minor', 995));
});

test('switching the offer off charges the flat rate again', function () {
    ShippingOffer::current()->update(['is_enabled' => false]);
    cartWorth(25000);

    $this->get(route('cart.show'))
        ->assertInertia(fn (Assert $page) => $page->where('shipping.minor', 995));
});

test('shipping is free even when no flat rate is set', function () {
    config(['shop.shipping.flat_rate' => null]);
    cartWorth(20000);

    $this->get(route('cart.show'))
        ->assertInertia(fn (Assert $page) => $page->where('shipping.minor', 0));
});

test('the minimum is measured before a discount code', function () {
    $customer = User::factory()->customer()->create(['email' => 'ada@example.com']);
    DiscountCode::factory()->forEmail('ada@example.com')->create(['code' => 'TENOFF', 'percent_off' => 10]);
    cartWorth(20000);

    $this->actingAs($customer)->post(route('checkout.discount.store'), ['code' => 'TENOFF']);

    $this->get(route('checkout.create'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('shipping.minor', 0)
            ->where('total.minor', 18000));
});

test('the storefront shares the banner only while the offer is live', function () {
    $this->get(route('home'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('shippingOffer.banner_text', 'Free shipping on orders over {threshold}')
            ->where('shippingOffer.threshold.minor', 20000));

    ShippingOffer::current()->update(['is_enabled' => false]);

    $this->get(route('home'))
        ->assertInertia(fn (Assert $page) => $page->where('shippingOffer', null));
});
