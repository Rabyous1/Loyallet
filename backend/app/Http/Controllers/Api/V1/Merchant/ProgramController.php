<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Merchant\UpdateProgramRequest;
use App\Models\LoyaltyProgram;
use App\Services\QrCodeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProgramController extends Controller
{
    public function __construct(
        private readonly QrCodeService $qrCodeService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $merchant = $request->user()->merchant;
        $programs = $merchant->loyaltyPrograms()->orderBy('id')->get();

        return response()->json([
            'data' => $programs->map(fn (LoyaltyProgram $p) => $this->programArray($p)),
        ]);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $program = $this->resolveProgram($request, $id);

        return response()->json($this->programArray($program));
    }

    public function update(UpdateProgramRequest $request, int $id): JsonResponse
    {
        $program = $this->resolveProgram($request, $id);
        $program->fill($request->validated());
        $program->save();

        return response()->json($this->programArray($program->fresh()));
    }

    public function qr(Request $request, int $id): JsonResponse
    {
        $program = $this->resolveProgram($request, $id);
        $merchant = $request->user()->merchant;
        $base = rtrim(config('app.frontend_url', config('app.url')), '/');
        $url = $base.'/join/'.$merchant->join_slug;
        $pngBase64 = $this->qrCodeService->pngBase64($url);

        return response()->json([
            'join_url' => $url,
            'qr_png_base64' => $pngBase64,
            'program' => $this->programArray($program),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function programArray(LoyaltyProgram $program): array
    {
        return [
            'id' => $program->id,
            'name' => $program->name,
            'type' => $program->type,
            'primary_color' => $program->primary_color,
            'secondary_color' => $program->secondary_color,
            'logo_path' => $program->logo_path,
            'reward_title' => $program->reward_title,
            'stamps_required' => $program->stamps_required,
            'reward_cost_points' => $program->reward_cost_points,
            'points_per_visit' => $program->points_per_visit,
            'is_active' => $program->is_active,
        ];
    }

    private function resolveProgram(Request $request, int $id): LoyaltyProgram
    {
        $merchant = $request->user()->merchant;

        return LoyaltyProgram::query()
            ->where('merchant_id', $merchant->id)
            ->whereKey($id)
            ->firstOrFail();
    }
}
