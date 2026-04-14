<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Merchant\ScanCardRequest;
use App\Models\LoyaltyCard;
use App\Services\LoyaltyLedgerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use InvalidArgumentException;

class CardController extends Controller
{
    public function __construct(
        private readonly LoyaltyLedgerService $ledger
    ) {}

    public function index(Request $request): JsonResponse
    {
        $merchant = $request->user()->merchant;
        $programIds = $merchant->loyaltyPrograms()->pluck('id');

        $q = LoyaltyCard::query()
            ->with(['user', 'loyaltyProgram'])
            ->whereIn('loyalty_program_id', $programIds)
            ->orderByDesc('updated_at');

        if ($search = $request->query('search')) {
            $term = '%'.mb_strtolower((string) $search).'%';
            $q->whereHas('user', function ($uq) use ($term) {
                $uq->whereRaw('LOWER(email) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(phone) LIKE ?', [$term]);
            });
        }

        $cards = $q->paginate(min((int) $request->query('per_page', 20), 100));

        return response()->json([
            'data' => collect($cards->items())->map(fn (LoyaltyCard $c) => $this->cardSummary($c)),
            'meta' => [
                'current_page' => $cards->currentPage(),
                'last_page' => $cards->lastPage(),
                'per_page' => $cards->perPage(),
                'total' => $cards->total(),
            ],
        ]);
    }

    public function showByPublicId(Request $request, string $publicId): JsonResponse
    {
        $card = $this->resolveCard($request, $publicId);

        return response()->json($this->cardDetail($card));
    }

    public function scan(ScanCardRequest $request): JsonResponse
    {
        $data = $request->validated();
        $card = $this->resolveCard($request, $data['public_id']);
        $program = $card->loyaltyProgram;
        $actor = $request->user();

        if ($data['action'] === 'add_points' && $program->type !== 'points') {
            return response()->json(['message' => 'Ce programme utilise les tampons, pas les points.'], 422);
        }
        if ($data['action'] === 'add_stamp' && $program->type !== 'stamps') {
            return response()->json(['message' => 'Ce programme utilise les points, pas les tampons.'], 422);
        }

        try {
            $transaction = match ($data['action']) {
                'add_points' => $this->handleAddPoints($card, $program, $actor, $data['amount'] ?? null),
                'add_stamp' => $this->ledger->addStamp($card, $actor),
                'redeem' => $this->ledger->redeem($card, $actor),
                default => throw new InvalidArgumentException('Action inconnue.'),
            };
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        $card->refresh()->load(['user', 'loyaltyProgram.merchant']);

        return response()->json([
            'card' => $this->cardDetail($card),
            'transaction' => [
                'id' => $transaction->id,
                'type' => $transaction->type,
                'amount' => $transaction->amount,
            ],
        ]);
    }

    private function handleAddPoints(LoyaltyCard $card, $program, $actor, ?int $amount): \App\Models\LoyaltyTransaction
    {
        if ($program->type !== 'points') {
            throw new InvalidArgumentException('Ce programme utilise les tampons.');
        }
        $pts = $amount ?? $program->points_per_visit;

        return $this->ledger->addPoints($card, $pts, $actor);
    }

    /**
     * @return array<string, mixed>
     */
    private function cardSummary(LoyaltyCard $card): array
    {
        $card->loadMissing(['user', 'loyaltyProgram']);

        return [
            'public_id' => $card->public_id,
            'points' => $card->points,
            'stamps' => $card->stamps,
            'visits_count' => $card->visits_count,
            'last_visit_at' => $card->last_visit_at,
            'program' => [
                'id' => $card->loyaltyProgram->id,
                'name' => $card->loyaltyProgram->name,
                'type' => $card->loyaltyProgram->type,
            ],
            'customer' => [
                'name' => $card->user->name,
                'email' => $card->user->email,
                'phone' => $card->user->phone,
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function cardDetail(LoyaltyCard $card): array
    {
        $summary = $this->cardSummary($card);
        $summary['recent_transactions'] = $card->loyaltyTransactions()
            ->orderByDesc('id')
            ->limit(15)
            ->get(['id', 'type', 'amount', 'created_at'])
            ->toArray();

        return $summary;
    }

    private function resolveCard(Request $request, string $publicId): LoyaltyCard
    {
        $merchant = $request->user()->merchant;
        $programIds = $merchant->loyaltyPrograms()->pluck('id');

        return LoyaltyCard::query()
            ->where('public_id', $publicId)
            ->whereIn('loyalty_program_id', $programIds)
            ->firstOrFail();
    }
}
