<?php

namespace App\Services\Erp;

use App\Models\BatchStep;
use App\Models\WorkOrder;
use Illuminate\Support\Facades\DB;

/**
 * An ERP that is cancelling an order holds it first, so nobody starts (or goes on
 * with) work that may be about to disappear.
 *
 * A held order is on CHANGE_HOLD, which already blocks steps and output, and
 * remembers where it came from in `extra_data.erp_hold`. Only release() puts it
 * back; WorkOrder refuses any other status change while the hold is there.
 */
class ErpHoldService
{
    public const KEY = 'erp_hold';

    /** True only while this service is removing a hold. */
    private static bool $lifting = false;

    public static function isLifting(): bool
    {
        return self::$lifting;
    }

    public static function isHeld(WorkOrder $workOrder): bool
    {
        return isset($workOrder->extra_data[self::KEY]);
    }

    /** The status the order has, or had when it was held. */
    public static function statusBeforeHold(WorkOrder $workOrder): string
    {
        return $workOrder->extra_data[self::KEY]['previous_status'] ?? $workOrder->status;
    }

    /** Whether anyone has worked on the order. */
    public static function isStarted(WorkOrder $workOrder): bool
    {
        return ! in_array(self::statusBeforeHold($workOrder), ErpWorkOrderControlService::DIRECT_STATUSES, true)
            || (float) $workOrder->produced_qty > 0
            || BatchStep::query()
                ->whereIn('batch_id', $workOrder->batches()->select('id'))
                ->whereIn('status', [BatchStep::STATUS_IN_PROGRESS, BatchStep::STATUS_DONE])
                ->exists();
    }

    /**
     * Hold the order. Holding it twice changes nothing.
     *
     * @return array{result: 'held'|'started'|'finished', started: bool, work_order: WorkOrder}
     */
    public function hold(WorkOrder $workOrder, ?string $reason = null, bool $onlyIfNotStarted = false): array
    {
        return DB::transaction(function () use ($workOrder, $reason, $onlyIfNotStarted) {
            $locked = WorkOrder::whereKey($workOrder->getKey())->lockForUpdate()->firstOrFail();

            if (in_array($locked->status, WorkOrder::TERMINAL_STATUSES, true)) {
                return ['result' => 'finished', 'started' => false, 'work_order' => $locked];
            }

            $started = self::isStarted($locked);

            if ($onlyIfNotStarted && $started) {
                return ['result' => 'started', 'started' => true, 'work_order' => $locked];
            }

            if (! self::isHeld($locked)) {
                $locked->update([
                    'extra_data' => array_merge($locked->extra_data ?? [], [self::KEY => [
                        'previous_status' => $locked->status,
                        'reason' => $reason,
                        'held_at' => now()->toIso8601String(),
                    ]]),
                    'status' => WorkOrder::STATUS_CHANGE_HOLD,
                ]);
            }

            return ['result' => 'held', 'started' => $started, 'work_order' => $locked];
        });
    }

    /** Put a held order back where it was. A no-op when it is not held. */
    public function release(WorkOrder $workOrder): WorkOrder
    {
        return DB::transaction(function () use ($workOrder) {
            $locked = WorkOrder::whereKey($workOrder->getKey())->lockForUpdate()->firstOrFail();

            if (self::isHeld($locked)) {
                self::lift($locked);
            }

            return $locked;
        });
    }

    /** Remove the hold from a locked, held order. */
    public static function lift(WorkOrder $locked): void
    {
        $status = self::statusBeforeHold($locked);

        // An issue may have been raised or resolved while the order was held.
        if (in_array($status, WorkOrder::BLOCKABLE_STATUSES, true) && $locked->isBlocked()) {
            $status = WorkOrder::STATUS_BLOCKED;
        } elseif ($status === WorkOrder::STATUS_BLOCKED && ! $locked->isBlocked()) {
            $status = WorkOrder::STATUS_IN_PROGRESS;
        }

        $extra = $locked->extra_data;
        unset($extra[self::KEY]);

        self::$lifting = true;
        try {
            $locked->update(['status' => $status, 'extra_data' => $extra ?: null]);
        } finally {
            self::$lifting = false;
        }
    }
}
