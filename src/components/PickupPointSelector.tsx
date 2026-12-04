import React, { useEffect, useId, useRef, useState } from 'react';
import { MapPin, CheckCircle2, RefreshCw, AlertCircle, Search } from 'lucide-react';
import { PickupPoint } from '../lib/shippingUtils';
import { Language } from '../translations';

declare global {
  interface Window {
    jQuery?: any;
    $?: any;
  }
}

const loadedScripts = new Map<string, Promise<void>>();
const loadedStyles = new Set<string>();

function loadCssOnce(href: string): void {
  if (typeof document === 'undefined' || loadedStyles.has(href)) return;
  if (document.querySelector(`link[href="${href}"]`)) {
    loadedStyles.add(href);
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
  loadedStyles.add(href);
}

function loadScriptOnce(src: string, timeoutMs = 8000): Promise<void> {
  if (typeof document === 'undefined') return Promise.reject(new Error('No document'));
  const existing = loadedScripts.get(src);
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    const already = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (already && already.dataset.loaded === 'true') {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;

    const timer = window.setTimeout(() => {
      reject(new Error(`Timeout loading ${src}`));
    }, timeoutMs);

    script.onload = () => {
      window.clearTimeout(timer);
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      loadedScripts.delete(src);
      reject(new Error(`Failed loading ${src}`));
    };
    document.head.appendChild(script);
  });

  loadedScripts.set(src, promise);
  return promise;
}

async function ensureJQuery(): Promise<any> {
  if (window.jQuery) return window.jQuery;
  await loadScriptOnce('https://ajax.googleapis.com/ajax/libs/jquery/3.7.1/jquery.min.js');
  if (!window.jQuery) throw new Error('jQuery unavailable');
  return window.jQuery;
}

interface PickupPointSelectorProps {
  carrier: 'mondialrelay' | 'laposte';
  selectedPoint: PickupPoint | null;
  onSelectPoint: (point: PickupPoint | null) => void;
  lang?: Language;
}

export const PickupPointSelector: React.FC<PickupPointSelectorProps> = ({
  carrier,
  selectedPoint,
  onSelectPoint,
  lang = 'fr',
}) => {
  const isFR = lang === 'fr';
  const isDE = lang === 'de';
  const tr = (fr: string, en: string, de: string) => (isFR ? fr : isDE ? de : en);

  const uniqueId = useId().replace(/:/g, '');
  const mrWidgetRef = useRef<HTMLDivElement | null>(null);
  const mrTargetInputRef = useRef<HTMLInputElement | null>(null);
  const colissimoWidgetRef = useRef<HTMLDivElement | null>(null);

  const [widgetMode, setWidgetMode] = useState<'loading' | 'official' | 'manual'>('loading');
  const [widgetMessage, setWidgetMessage] = useState<string | null>(null);
  const [postalInput, setPostalInput] = useState(selectedPoint?.postalCode || '75001');
  const [cityInput, setCityInput] = useState(selectedPoint?.city || 'Paris');
  const [nameInput, setNameInput] = useState(selectedPoint?.name || '');
  const [addressInput, setAddressInput] = useState(selectedPoint?.address || '');
  const [pointIdInput, setPointIdInput] = useState(selectedPoint?.id || '');
  const [manualError, setManualError] = useState<string | null>(null);
  const [isEditingManual, setIsEditingManual] = useState(false);

  const activePointForCarrier =
    selectedPoint && selectedPoint.carrier === carrier ? selectedPoint : null;

  useEffect(() => {
    let cancelled = false;
    setWidgetMessage(null);
    setIsEditingManual(false);

    async function initOfficialWidget() {
      setWidgetMode('loading');
      try {
        if (carrier === 'mondialrelay') {
          loadCssOnce('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
          const jq = await ensureJQuery();
          await loadScriptOnce('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js');
          await loadScriptOnce(
            'https://widget.mondialrelay.com/parcelshop-picker/jquery.plugin.mondialrelay.parcelshoppicker.min.js'
          );

          if (cancelled || !mrWidgetRef.current) return;
          const brand = (import.meta.env.VITE_MONDIAL_RELAY_BRAND || 'BDTEST  ').padEnd(8, ' ').slice(0, 8);
          const $container = jq(mrWidgetRef.current);
          if (typeof $container.MR_ParcelShopPicker !== 'function') {
            throw new Error('MR_ParcelShopPicker unavailable');
          }

          $container.empty();
          $container.MR_ParcelShopPicker({
            Target: `#mr-target-${uniqueId}`,
            Brand: brand,
            Country: 'FR',
            PostCode: postalInput || '75001',
            ColLivMod: '24R',
            NbResults: '7',
            Responsive: true,
            ShowResultsOnMap: true,
            OnParcelShopSelected: (data: any) => {
              if (!data) return;
              const chosen: PickupPoint = {
                carrier: 'mondialrelay',
                id: String(data.ID || '').trim(),
                name: String(data.Nom || 'Point Relais Mondial Relay').trim(),
                address: String(data.Adresse1 || '').trim(),
                postalCode: String(data.CP || '').trim(),
                city: String(data.Ville || '').trim(),
                country: String(data.Pays || 'FR').trim().toUpperCase(),
              };
              if (chosen.id && chosen.postalCode && chosen.city) {
                onSelectPoint(chosen);
              }
            },
          });

          if (!cancelled) setWidgetMode('official');
          return;
        }

        // Colissimo Point Retrait V2 (La Poste)
        const tokenResp = await fetch('/api/shipping/colissimo-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        const tokenData = await tokenResp.json().catch(() => ({}));
        if (!tokenData?.configured || !tokenData?.token) {
          if (!cancelled) {
            setWidgetMessage(
              tr(
                'Le widget carte Colissimo nécessite les identifiants contrat Colissimo ; saisissez ou confirmez votre bureau de poste / relais Pickup ci-dessous.',
                'Colissimo map widget awaits partner contract credentials; enter your post office / Pickup point below.',
                'Für die interaktive Colissimo-Karte fehlen Zugangsdaten; geben Sie unten Ihren Abholpunkt ein.'
              )
            );
            setWidgetMode('manual');
          }
          return;
        }

        loadCssOnce('https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.css');
        const jq = await ensureJQuery();
        await loadScriptOnce('https://api.mapbox.com/mapbox-gl-js/v2.15.0/mapbox-gl.js');
        await loadScriptOnce('https://ws.colissimo.fr/widget-colissimo/js/jquery.plugin.colissimo.min.js');

        if (cancelled || !colissimoWidgetRef.current) return;
        const $el = jq(colissimoWidgetRef.current);
        if (typeof $el.frameColissimoOpen !== 'function') {
          throw new Error('frameColissimoOpen unavailable');
        }

        const callbackName = `bloomColissimoCallback_${uniqueId}`;
        (window as any)[callbackName] = (point: any) => {
          if (!point) return;
          const chosen: PickupPoint = {
            carrier: 'laposte',
            id: String(point.identifiant || point.codeReseau || '').trim(),
            name: String(point.nom || 'Point Retrait Colissimo').trim(),
            address: String(point.adresse1 || '').trim(),
            postalCode: String(point.codePostal || '').trim(),
            city: String(point.localite || '').trim(),
            country: String(point.codePays || 'FR').trim().toUpperCase(),
          };
          if (chosen.id && chosen.postalCode && chosen.city) {
            onSelectPoint(chosen);
          }
          try {
            $el.frameColissimoClose();
          } catch {
            // ignore close cleanup errors
          }
        };

        $el.frameColissimoOpen({
          URLColissimo: 'https://ws.colissimo.fr',
          token: tokenData.token,
          callBackFrame: callbackName,
          ceCountry: 'FR',
          ceZipCode: postalInput || '75001',
          ceTown: cityInput || 'Paris',
        });

        if (!cancelled) setWidgetMode('official');
      } catch {
        if (!cancelled) {
          setWidgetMessage(
            tr(
              'La carte interactive externe n’a pas pu se charger dans ce navigateur. Vous pouvez indiquer directement votre point de retrait ci-dessous.',
              'The external interactive map could not load here. Enter your pickup point details directly below.',
              'Die externe Karte konnte nicht geladen werden. Geben Sie Ihren Abholpunkt direkt unten ein.'
            )
          );
          setWidgetMode('manual');
        }
      }
    }

    initOfficialWidget();
    return () => {
      cancelled = true;
    };
  }, [carrier, uniqueId]);

  const handleManualConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPostal = postalInput.trim();
    const cleanCity = cityInput.trim();
    const cleanName = nameInput.trim();
    const cleanAddress = addressInput.trim();

    if (!cleanPostal || !cleanCity || !cleanName) {
      setManualError(
        tr(
          'Merci de renseigner le nom du point de retrait, le code postal et la ville.',
          'Please enter the pickup point name, postal code, and city.',
          'Bitte geben Sie Name, Postleitzahl und Ort des Abholpunktes an.'
        )
      );
      return;
    }

    setManualError(null);
    const prefix = carrier === 'mondialrelay' ? 'MR' : 'LP';
    const generatedId = `${prefix}-${cleanPostal.replace(/\s+/g, '')}`;
    onSelectPoint({
      carrier,
      id: pointIdInput.trim() || generatedId,
      name: cleanName,
      address: cleanAddress || cleanCity,
      postalCode: cleanPostal,
      city: cleanCity,
      country: 'FR',
    });
    setIsEditingManual(false);
  };

  return (
    <div className="mt-5 p-4 sm:p-5 rounded-2xl bg-[#FAF7F2] border border-[#C8AB8A]/50 space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-start gap-2.5">
          <MapPin className="w-5 h-5 text-[#1B3022] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#1B3022]">
              {carrier === 'mondialrelay'
                ? tr(
                    'Sélection du Point Relais® / Locker Mondial Relay',
                    'Select your Mondial Relay Pick-up Point',
                    'Mondial Relay Paketshop auswählen'
                  )
                : tr(
                    'Sélection du Point de retrait Colissimo / Bureau de poste',
                    'Select your Colissimo Pick-up Point / Post Office',
                    'Colissimo Abholpunkt / Postfiliale auswählen'
                  )}
            </h3>
            <p className="text-xs text-[#1B3022]/75">
              {tr(
                'Obligatoire pour préparer l’étiquette de transport avant le paiement.',
                'Required to generate your shipping label before payment.',
                'Erforderlich für das Versandetikett vor der Zahlung.'
              )}
            </p>
          </div>
        </div>

        {widgetMode === 'official' && (
          <button
            type="button"
            onClick={() => setIsEditingManual((v) => !v)}
            className="text-xs font-semibold text-[#1B3022] underline hover:text-[#E8772E] cursor-pointer"
          >
            {isEditingManual
              ? tr('Afficher la carte', 'Show map', 'Karte anzeigen')
              : tr('Saisir manuellement', 'Enter manually', 'Manuell eingeben')}
          </button>
        )}
      </div>

      {activePointForCarrier && (
        <div className="p-3.5 rounded-xl bg-white border border-emerald-600/35 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1B3022]">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-bold">
                {activePointForCarrier.name}{' '}
                <span className="font-mono text-[11px] text-[#1B3022]/70">
                  ({activePointForCarrier.id})
                </span>
              </div>
              <div className="text-[#1B3022]/80">
                {activePointForCarrier.address ? `${activePointForCarrier.address}, ` : ''}
                {activePointForCarrier.postalCode} {activePointForCarrier.city} ({activePointForCarrier.country})
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectPoint(null);
              setIsEditingManual(widgetMode === 'manual');
            }}
            className="text-xs font-bold text-[#1B3022] hover:text-[#E8772E] inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tr('Modifier', 'Change', 'Ändern')}</span>
          </button>
        </div>
      )}

      {widgetMode === 'loading' && (
        <div className="py-6 text-center text-xs sm:text-sm text-[#1B3022]/70">
          {tr(
            'Chargement du sélecteur officiel de point de retrait...',
            'Loading official pickup-point selector...',
            'Offizieller Abholpunkt-Finder wird geladen...'
          )}
        </div>
      )}

      {/* Conteneur widget officiel Mondial Relay */}
      {carrier === 'mondialrelay' && !isEditingManual && (
        <div className={widgetMode === 'official' ? 'block' : 'hidden'}>
          <input
            ref={mrTargetInputRef}
            id={`mr-target-${uniqueId}`}
            type="hidden"
            readOnly
          />
          <div
            ref={mrWidgetRef}
            className="w-full min-h-[380px] rounded-xl overflow-hidden bg-white border border-[#1B3022]/15"
          />
        </div>
      )}

      {/* Conteneur widget officiel Colissimo */}
      {carrier === 'laposte' && !isEditingManual && (
        <div
          ref={colissimoWidgetRef}
          className={
            widgetMode === 'official'
              ? 'w-full min-h-[420px] rounded-xl overflow-hidden bg-white border border-[#1B3022]/15'
              : 'hidden'
          }
        />
      )}

      {/* Formulaire de repli si widget indisponible ou saisie manuelle */}
      {(widgetMode === 'manual' || isEditingManual) && (
        <form onSubmit={handleManualConfirm} className="space-y-3 bg-white p-4 rounded-xl border border-[#1B3022]/15">
          {widgetMessage && (
            <div className="flex items-start gap-2 text-xs text-[#1B3022]/80 bg-[#FAF7F2] p-2.5 rounded-lg border border-[#1B3022]/10">
              <AlertCircle className="w-4 h-4 text-[#C8AB8A] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{widgetMessage}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#1B3022] mb-1">
                {tr('Code postal *', 'Postal code *', 'Postleitzahl *')}
              </label>
              <input
                type="text"
                value={postalInput}
                onChange={(e) => setPostalInput(e.target.value)}
                placeholder="75008"
                className="w-full px-3 py-2.5 rounded-lg border border-[#1B3022]/20 bg-[#FAF7F2] text-base text-[#1B3022]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#1B3022] mb-1">
                {tr('Ville *', 'City *', 'Stadt *')}
              </label>
              <input
                type="text"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="Paris"
                className="w-full px-3 py-2.5 rounded-lg border border-[#1B3022]/20 bg-[#FAF7F2] text-base text-[#1B3022]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1B3022] mb-1">
              {carrier === 'mondialrelay'
                ? tr('Nom du Point Relais® ou Locker *', 'Pick-up point / Locker name *', 'Paketshop / Locker Name *')
                : tr('Nom du Bureau de poste ou Relais Pickup *', 'Post Office / Pickup name *', 'Postfiliale / Abholpunkt *')}
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={
                carrier === 'mondialrelay'
                  ? 'Ex : Locker Monoprix Monceau / Presse du Parc'
                  : 'Ex : La Poste Paris Monceau'
              }
              className="w-full px-3 py-2.5 rounded-lg border border-[#1B3022]/20 bg-[#FAF7F2] text-base text-[#1B3022]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#1B3022] mb-1">
                {tr('Adresse du point de retrait', 'Pick-up street address', 'Straße & Hausnummer')}
              </label>
              <input
                type="text"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                placeholder="58 rue Monceau"
                className="w-full px-3 py-2.5 rounded-lg border border-[#1B3022]/20 bg-[#FAF7F2] text-base text-[#1B3022]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#1B3022] mb-1">
                {tr('Référence point (optionnel)', 'Point ID (optional)', 'Punkt-ID (optional)')}
              </label>
              <input
                type="text"
                value={pointIdInput}
                onChange={(e) => setPointIdInput(e.target.value)}
                placeholder={carrier === 'mondialrelay' ? 'FR-000123' : 'FR-LP-75008'}
                className="w-full px-3 py-2.5 rounded-lg border border-[#1B3022]/20 bg-[#FAF7F2] text-base text-[#1B3022]"
              />
            </div>
          </div>

          {manualError && (
            <p className="text-xs font-semibold text-rose-700">{manualError}</p>
          )}

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E8772E] hover:bg-[#EE8A48] text-[#1E2E25] font-bold text-sm transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>
              {tr(
                'Valider ce point de retrait',
                'Confirm pick-up point',
                'Abholpunkt bestätigen'
              )}
            </span>
          </button>
        </form>
      )}
    </div>
  );
};

export default PickupPointSelector;
