import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Move,
  RotateCcw,
  Trash2,
  Upload,
  UserCheck,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  clampCropFrame,
  computeSquareCropDrawRect,
  isSafeHttpsPhotoUrl,
  loadImageFileForCrop,
  renderCroppedProfilePhotoDataUrls,
  type PhotoCropFrame,
  type ProfilePhotoDraft,
} from '../utils/profilePhoto';
import { ProfileAvatar } from './ProfileAvatar';

interface ProfilePhotoEditorProps {
  draft: ProfilePhotoDraft;
  displayName?: string | null;
  accountGooglePhotoUrl?: string | null;
  frameId?: string | null;
  onChange: (next: ProfilePhotoDraft) => void;
  showRankingToggle?: boolean;
  compact?: boolean;
}

const PREVIEW_CANVAS_SIZE = 220;

export const ProfilePhotoEditor: React.FC<ProfilePhotoEditorProps> = ({
  draft,
  displayName,
  accountGooglePhotoUrl,
  frameId = null,
  onChange,
  showRankingToggle = false,
  compact = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(
    null,
  );

  const [croppingImg, setCroppingImg] = useState<HTMLImageElement | null>(null);
  const [frame, setFrame] = useState<PhotoCropFrame>({ zoom: 1.1, offsetX: 0, offsetY: 0 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const validGoogleUrl = isSafeHttpsPhotoUrl(accountGooglePhotoUrl)
    ? accountGooglePhotoUrl.trim()
    : null;

  const currentPreviewUrl =
    draft.source === 'upload'
      ? draft.customPhotoDataUrl ?? null
      : draft.source === 'google'
      ? draft.googlePhotoUrl ?? validGoogleUrl
      : null;

  // Repaint interactive square crop preview whenever image or frame changes
  useEffect(() => {
    if (!croppingImg || !previewCanvasRef.current) return;
    const canvas = previewCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const natW = croppingImg.naturalWidth || croppingImg.width;
    const natH = croppingImg.naturalHeight || croppingImg.height;
    ctx.clearRect(0, 0, PREVIEW_CANVAS_SIZE, PREVIEW_CANVAS_SIZE);
    ctx.fillStyle = '#0C1829';
    ctx.fillRect(0, 0, PREVIEW_CANVAS_SIZE, PREVIEW_CANVAS_SIZE);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const rect = computeSquareCropDrawRect(natW, natH, PREVIEW_CANVAS_SIZE, frame);
    ctx.drawImage(croppingImg, rect.dx, rect.dy, rect.dw, rect.dh);
  }, [croppingImg, frame]);

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg(null);
    setProcessing(true);
    try {
      const img = await loadImageFileForCrop(file);
      setCroppingImg(img);
      setFrame({ zoom: 1.1, offsetX: 0, offsetY: 0 });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível abrir a imagem selecionada.',
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmCrop = () => {
    if (!croppingImg) return;
    setErrorMsg(null);
    setProcessing(true);
    try {
      const { profilePhotoDataUrl, rankingThumbDataUrl } = renderCroppedProfilePhotoDataUrls(
        croppingImg,
        frame,
      );
      onChange({
        ...draft,
        source: 'upload',
        customPhotoDataUrl: profilePhotoDataUrl,
        rankingThumbDataUrl,
      });
      setCroppingImg(null);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível preparar a foto recortada.',
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleUseGooglePhoto = () => {
    if (!validGoogleUrl) return;
    setErrorMsg(null);
    setCroppingImg(null);
    onChange({
      ...draft,
      source: 'google',
      googlePhotoUrl: validGoogleUrl,
    });
  };

  const handleRemovePhoto = () => {
    setErrorMsg(null);
    setCroppingImg(null);
    onChange({
      ...draft,
      source: 'none',
      customPhotoDataUrl: null,
      rankingThumbDataUrl: null,
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      offsetX: frame.offsetX,
      offsetY: frame.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragOriginRef.current) return;
    const dx = (e.clientX - dragOriginRef.current.x) / (PREVIEW_CANVAS_SIZE * 0.45);
    const dy = (e.clientY - dragOriginRef.current.y) / (PREVIEW_CANVAS_SIZE * 0.45);
    setFrame((prev) =>
      clampCropFrame({
        ...prev,
        offsetX: dragOriginRef.current!.offsetX + dx,
        offsetY: dragOriginRef.current!.offsetY + dy,
      }),
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragOriginRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture already released
      }
      dragOriginRef.current = null;
    }
  };

  return (
    <div className="space-y-3" data-testid="profile-photo-editor">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleFileSelected}
        className="hidden"
        aria-label="Selecionar foto de perfil do dispositivo"
      />

      {croppingImg ? (
        <div className="rounded-2xl border border-gold-400/35 bg-[#0C1829] p-4 space-y-3.5 text-slate-100">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-gold-200 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5" />
                Ajustar enquadramento da foto
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Arraste a imagem e ajuste o zoom antes de confirmar.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCroppingImg(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Cancelar recorte"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="relative rounded-full overflow-hidden ring-2 ring-gold-400/70 shadow-lg touch-none cursor-grab active:cursor-grabbing">
              <canvas
                ref={previewCanvasRef}
                width={PREVIEW_CANVAS_SIZE}
                height={PREVIEW_CANVAS_SIZE}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="block w-[188px] h-[188px] sm:w-[210px] sm:h-[210px] select-none"
              />
              <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-navy-950/80 text-[10px] text-slate-200 flex items-center gap-1 whitespace-nowrap">
                <Move className="w-2.5 h-2.5 text-gold-300" />
                Arraste para enquadrar
              </span>
            </div>

            <div className="w-full max-w-xs space-y-2">
              <label className="flex items-center justify-between text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5 text-gold-300" />
                  Zoom
                </span>
                <span className="tabular-nums font-medium text-gold-200">
                  {Math.round(frame.zoom * 100)}%
                </span>
              </label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={frame.zoom}
                onChange={(e) =>
                  setFrame((prev) => clampCropFrame({ ...prev, zoom: Number(e.target.value) }))
                }
                className="w-full accent-amber-400 cursor-pointer"
                aria-label="Ajustar zoom da foto"
              />
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setFrame({ zoom: 1.1, offsetX: 0, offsetY: 0 })}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Centralizar
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCroppingImg(null)}
                    className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleConfirmCrop}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Usar esta foto
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-white/[0.03] ${
            compact ? 'p-3.5' : 'p-4'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <ProfileAvatar
              photoUrl={currentPreviewUrl}
              displayName={displayName}
              size={compact ? 'lg' : 'xl'}
              frameId={frameId}
              ring
            />

            <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
              <div>
                <p className="text-xs font-semibold text-navy-950 dark:text-white">
                  {draft.source === 'upload'
                    ? 'Foto personalizada selecionada'
                    : draft.source === 'google'
                    ? 'Foto da conta Google ativa'
                    : 'Avatar padrão neutro'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {draft.source === 'none'
                    ? 'Envie uma foto do dispositivo ou use a foto da sua conta Google. Você pode alterar ou remover quando quiser.'
                    : 'Pré-visualização real de como sua foto aparecerá no seu perfil.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="upload-profile-photo-btn"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-950 text-xs font-semibold hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {draft.source === 'upload' ? 'Trocar foto' : 'Enviar foto'}
                </button>

                {validGoogleUrl && (
                  <button
                    type="button"
                    onClick={handleUseGooglePhoto}
                    data-testid="use-google-photo-btn"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                      draft.source === 'google'
                        ? 'border-gold-500/60 bg-gold-500/15 text-gold-700 dark:text-gold-200'
                        : 'border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    {draft.source === 'google' ? 'Usando foto Google' : 'Usar foto do Google'}
                  </button>
                )}

                {draft.source !== 'none' && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    data-testid="remove-profile-photo-btn"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-300 hover:border-rose-300 dark:hover:border-rose-400/30 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remover
                  </button>
                )}
              </div>
            </div>
          </div>

          {showRankingToggle && (
            <div className="mt-3.5 pt-3 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-navy-950 dark:text-white">
                  Exibir minha foto no ranking
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {draft.showPhotoInRanking
                    ? 'Sua foto aparecerá no ranking público (exceto se o ranking estiver em modo anônimo).'
                    : 'Desativado: o ranking exibirá uma representação neutra enquanto sua foto permanece no seu perfil.'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draft.showPhotoInRanking}
                data-testid="toggle-ranking-photo-btn"
                onClick={() =>
                  onChange({ ...draft, showPhotoInRanking: !draft.showPhotoInRanking })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                  draft.showPhotoInRanking
                    ? 'bg-gold-500'
                    : 'bg-slate-300 dark:bg-white/15'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                    draft.showPhotoInRanking ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <p className="text-xs text-rose-600 dark:text-rose-300 px-1">{errorMsg}</p>
      )}
    </div>
  );
};
