<?php

namespace App\Http\Controllers\Api\V1\Erp;

use App\Http\Controllers\Api\V1\Erp\Concerns\ResolvesErpWorkOrder;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Erp\CancelErpWorkOrderRequest;
use App\Models\WorkOrder;
use App\Services\Erp\ErpHoldService;
use Illuminate\Http\JsonResponse;

/**
 * ERP → OpenMES: hold a work order while the ERP cancels it, and release it.
 *
 * `only_if_not_started` makes the check and the hold one atomic step: the answer
 * is `started` and nothing changes when somebody has already worked on it.
 *
 * Requires the `erp:orders:import` scope; rate limited via the `erp-import` limiter.
 */
class WorkOrderHoldController extends Controller
{
    use ResolvesErpWorkOrder;

    public function hold(CancelErpWorkOrderRequest $request, string $workOrder, ErpHoldService $holds): JsonResponse
    {
        $outcome = $holds->hold(
            $this->resolveWorkOrder($workOrder, $request->lookup()),
            $request->reason(),
            $request->boolean('only_if_not_started'),
        );

        return $this->answer($outcome['result'], $outcome['work_order'], $outcome['started']);
    }

    public function release(CancelErpWorkOrderRequest $request, string $workOrder, ErpHoldService $holds): JsonResponse
    {
        $order = $holds->release($this->resolveWorkOrder($workOrder, $request->lookup()));

        return $this->answer('released', $order, ErpHoldService::isStarted($order));
    }

    private function answer(string $result, WorkOrder $order, bool $started): JsonResponse
    {
        return response()->json(['data' => [
            'result' => $result,
            'started' => $started,
            'work_order' => ['id' => $order->id, 'order_no' => $order->order_no, 'status' => $order->status],
        ]]);
    }
}
