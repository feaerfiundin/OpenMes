<?php

namespace Tests\Feature\Api\V1\Erp;

use App\Enums\ApiScope;
use App\Models\ApiKey;
use App\Models\Batch;
use App\Models\BatchStep;
use App\Models\Line;
use App\Models\ProductType;
use App\Models\Tenant;
use App\Models\User;
use App\Models\WorkOrder;
use App\Models\WorkOrderChangeRequest;
use App\Services\WorkOrder\ChangeRequestService;
use App\Services\WorkOrder\WorkOrderService;
use App\Support\TenantContext;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** An ERP holds an order while it cancels it. */
class ErpWorkOrderHoldTest extends TestCase
{
    use RefreshDatabase;

    private string $secret;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesAndPermissionsSeeder::class);
        $tenant = Tenant::create(['name' => 'ERP Tenant'])->id;
        app(TenantContext::class)->set($tenant);
        Line::factory()->create(['code' => 'L1']);
        ProductType::factory()->create(['code' => 'P1']);
        [, $this->secret] = ApiKey::issue([
            'name' => 'ERP test key',
            'scopes' => [ApiScope::OrdersImport->value, ApiScope::ProductionRead->value],
            'tenant_id' => $tenant,
        ]);
    }

    private function order(string $status): WorkOrder
    {
        return WorkOrder::factory()->create([
            'order_no' => 'ERP-1',
            'line_id' => Line::first()->id,
            'product_type_id' => ProductType::first()->id,
            'status' => $status,
            'produced_qty' => 0,
        ]);
    }

    private function call_(string $action, array $body = [])
    {
        return $this->withHeader('X-Api-Key', $this->secret)
            ->postJson("/api/v1/erp/work-orders/ERP-1/{$action}?by=order_no", $body);
    }

    public function test_hold_blocks_the_order_and_release_restores_it(): void
    {
        $order = $this->order(WorkOrder::STATUS_ACCEPTED);

        $this->call_('hold', ['only_if_not_started' => true])->assertOk()->assertJsonPath('data.result', 'held');
        $this->assertSame(WorkOrder::STATUS_CHANGE_HOLD, $order->fresh()->status);
        $this->call_('hold')->assertJsonPath('data.result', 'held');

        $this->call_('release')->assertOk()->assertJsonPath('data.work_order.status', WorkOrder::STATUS_ACCEPTED);
        $this->assertNull($order->fresh()->extra_data);
    }

    public function test_nothing_but_the_erp_moves_a_held_order(): void
    {
        $order = $this->order(WorkOrder::STATUS_PENDING);
        $this->call_('hold')->assertOk();

        $this->expectException(\DomainException::class);
        $order->fresh()->update(['status' => WorkOrder::STATUS_IN_PROGRESS]);
    }

    public function test_steps_of_a_held_order_cannot_start(): void
    {
        $order = $this->order(WorkOrder::STATUS_ACCEPTED);
        $batch = Batch::factory()->create(['work_order_id' => $order->id]);
        $step = BatchStep::factory()->create(['batch_id' => $batch->id, 'status' => BatchStep::STATUS_PENDING]);
        $this->call_('hold')->assertOk();

        $this->assertNotNull($step->fresh()->productionBlocker());
        $this->assertFalse(WorkOrderService::canTransition($order->fresh(), 'resume'));
    }

    public function test_a_started_order_is_not_held_when_only_idle_ones_are_wanted(): void
    {
        $order = $this->order(WorkOrder::STATUS_ACCEPTED);
        $batch = Batch::factory()->create(['work_order_id' => $order->id]);
        BatchStep::factory()->create(['batch_id' => $batch->id, 'status' => BatchStep::STATUS_IN_PROGRESS]);

        $this->call_('hold', ['only_if_not_started' => true])->assertOk()->assertJsonPath('data.result', 'started');
        $this->assertSame(WorkOrder::STATUS_ACCEPTED, $order->fresh()->status);
    }

    public function test_a_held_idle_order_is_cancelled_at_once(): void
    {
        $order = $this->order(WorkOrder::STATUS_PENDING);
        $this->call_('hold')->assertOk();

        $this->call_('cancel')->assertOk()->assertJsonPath('data.result', 'cancelled');
        $this->assertSame(WorkOrder::STATUS_CANCELLED, $order->fresh()->status);
    }

    public function test_a_held_running_order_is_cancelled_by_the_manager(): void
    {
        $order = $this->order(WorkOrder::STATUS_IN_PROGRESS);
        $this->call_('hold')->assertJsonPath('data.started', true);

        $this->call_('cancel')->assertStatus(202);
        $this->assertSame(WorkOrder::STATUS_CHANGE_HOLD, $order->fresh()->status);

        $manager = User::factory()->create();
        $service = app(ChangeRequestService::class);
        $request = WorkOrderChangeRequest::firstOrFail();
        $service->apply($service->approve($request, $manager), $manager);

        $this->assertSame(WorkOrder::STATUS_CANCELLED, $order->fresh()->status);
    }

    public function test_a_finished_order_cannot_be_held(): void
    {
        $this->order(WorkOrder::STATUS_DONE);

        $this->call_('hold')->assertOk()->assertJsonPath('data.result', 'finished');
    }
}
