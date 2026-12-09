import React, { useState } from 'react';
import { CATEGORY_IMAGES } from '../data/seedData';
import { ProductCategory } from '../types';

interface ProductVisualProps {
  visualKey: string;
  categoria: ProductCategory;
  nombre: string;
  imagenUrl?: string;
  className?: string;
  preferPhoto?: boolean;
}

const CATEGORY_BACKDROPS: Record<ProductCategory, string> = {
  'Frutas y verduras': 'from-emerald-50 to-lime-50',
  'Carnes y embutidos': 'from-rose-50 to-orange-50',
  Bebidas: 'from-sky-50 to-emerald-50',
  Lácteos: 'from-amber-50 to-slate-50',
  Limpieza: 'from-teal-50 to-emerald-50',
  'Higiene personal': 'from-emerald-50 to-cyan-50',
  'Alimentos enlatados': 'from-orange-50 to-amber-50',
  'Panadería y dulces': 'from-amber-50 to-orange-50',
};

function renderArtwork(visualKey: string) {
  switch (visualKey) {
    case 'apple':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <path d="M60 28 C60 18 68 14 73 14" stroke="#65A30D" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M62 24 C72 16 84 20 82 29 C74 32 65 29 62 24Z" fill="#22C55E" />
          <path d="M60 32 C42 26 24 40 26 65 C28 90 44 104 56 100 C59 99 61 99 64 100 C76 104 92 90 94 65 C96 40 78 26 60 32Z" fill="#DC2626" />
          <ellipse cx="44" cy="52" rx="6" ry="12" transform="rotate(-18 44 52)" fill="#FCA5A5" opacity="0.55" />
        </svg>
      );
    case 'avocado':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <path d="M60 18 C43 18 32 45 30 70 C28 92 42 104 60 104 C78 104 92 92 90 70 C88 45 77 18 60 18Z" fill="#166534" />
          <path d="M60 25 C47 25 38 48 36 70 C35 88 46 98 60 98 C74 98 85 88 84 70 C82 48 73 25 60 25Z" fill="#BEF264" />
          <circle cx="60" cy="73" r="15" fill="#78350F" />
          <circle cx="55" cy="68" r="4" fill="#B45309" opacity="0.6" />
        </svg>
      );
    case 'tomato':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <circle cx="60" cy="66" r="34" fill="#EF4444" />
          <ellipse cx="46" cy="54" rx="7" ry="11" transform="rotate(-25 46 54)" fill="#FCA5A5" opacity="0.6" />
          <path d="M60 34 L50 22 L58 28 L62 18 L66 28 L74 22 L64 34 L76 36 L62 39 L60 47 L56 39 L44 36 Z" fill="#15803D" />
        </svg>
      );
    case 'banana':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <path d="M26 78 C46 94 82 82 95 38 C98 28 91 22 86 28 C76 58 50 72 30 68 C22 67 20 74 26 78Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <path d="M34 88 C56 102 90 88 100 46 C102 38 96 34 92 39 C82 67 58 80 38 78 C30 77 28 84 34 88Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          <rect x="88" y="21" width="8" height="9" rx="2" transform="rotate(20 88 21)" fill="#78350F" />
        </svg>
      );
    case 'chicken':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="20" y="34" width="80" height="54" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="3" />
          <path d="M34 62 C34 48 52 43 68 46 C82 49 88 58 84 68 C78 79 42 79 34 62Z" fill="#FECDD3" />
          <path d="M40 58 C46 51 62 50 74 54" stroke="#FDA4AF" strokeWidth="3" strokeLinecap="round" fill="none" />
          <rect x="30" y="72" width="60" height="8" rx="4" fill="#16A34A" opacity="0.85" />
        </svg>
      );
    case 'beef':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="22" y="32" width="76" height="56" rx="10" fill="#1E293B" />
          <path d="M34 56 C36 42 58 40 76 46 C88 50 88 70 74 75 C56 80 32 74 34 56Z" fill="#B91C1C" />
          <path d="M44 54 C52 50 64 52 72 56 M48 64 C56 62 66 64 70 66" stroke="#FECACA" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'ham':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="26" y="30" width="68" height="60" rx="10" fill="#FFF1F2" stroke="#FECDD3" strokeWidth="3" />
          <circle cx="56" cy="60" r="20" fill="#FB7185" />
          <circle cx="64" cy="62" r="20" fill="#FDA4AF" />
          <rect x="34" y="36" width="52" height="10" rx="4" fill="#16A34A" />
        </svg>
      );
    case 'sausage':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="24" y="34" width="72" height="52" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
          <rect x="32" y="42" width="56" height="10" rx="5" fill="#EA580C" />
          <rect x="32" y="56" width="56" height="10" rx="5" fill="#DC2626" />
          <rect x="32" y="70" width="56" height="10" rx="5" fill="#EA580C" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="52" y="16" width="16" height="8" rx="2" fill="#0284C7" />
          <path d="M50 24 L70 24 L76 42 L76 96 C76 100 72 104 68 104 L52 104 C48 104 44 100 44 96 L44 42 Z" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="2.5" />
          <rect x="44" y="54" width="32" height="22" fill="#0EA5E9" />
          <path d="M54 65 Q60 58 66 65 Q60 72 54 65Z" fill="#FFFFFF" />
        </svg>
      );
    case 'juice':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="40" y="28" width="40" height="72" rx="6" fill="#FFEDD5" stroke="#FB923C" strokeWidth="2.5" />
          <path d="M40 28 L52 16 L68 16 L80 28 Z" fill="#F97316" />
          <rect x="40" y="50" width="40" height="36" fill="#FB923C" />
          <circle cx="60" cy="68" r="11" fill="#FDE047" />
          <circle cx="60" cy="68" r="7" fill="#F97316" />
        </svg>
      );
    case 'coffee':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <path d="M36 24 L84 24 L88 96 C88 100 84 102 80 102 L40 102 C36 102 32 100 32 96 Z" fill="#78350F" />
          <rect x="42" y="42" width="36" height="32" rx="4" fill="#FEF3C7" />
          <ellipse cx="60" cy="58" rx="8" ry="11" transform="rotate(-20 60 58)" fill="#451A03" />
          <path d="M57 49 Q62 58 58 67" stroke="#FEF3C7" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'tea':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="52" y="18" width="16" height="7" rx="2" fill="#15803D" />
          <rect x="44" y="25" width="32" height="77" rx="10" fill="#BBF7D0" stroke="#16A34A" strokeWidth="2.5" />
          <rect x="44" y="48" width="32" height="28" fill="#16A34A" />
          <circle cx="60" cy="62" r="8" fill="#FACC15" />
        </svg>
      );
    case 'milk':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <path d="M40 34 L60 18 L80 34 L80 98 L40 98 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="40" y="52" width="40" height="30" fill="#0284C7" />
          <path d="M55 68 C55 62 60 56 60 56 C60 56 65 62 65 68 C65 71 63 74 60 74 C57 74 55 71 55 68Z" fill="#FFFFFF" />
        </svg>
      );
    case 'cheese':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <path d="M22 72 L86 38 L96 68 L30 92 Z" fill="#FACC15" />
          <path d="M22 72 L30 92 L96 92 L96 68 Z" fill="#EAB308" />
          <circle cx="48" cy="79" r="5" fill="#CA8A04" />
          <circle cx="72" cy="76" r="6" fill="#CA8A04" />
          <circle cx="84" cy="84" r="4" fill="#CA8A04" />
        </svg>
      );
    case 'yogurt':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="34" y="28" width="52" height="10" rx="4" fill="#16A34A" />
          <path d="M38 38 L82 38 L76 96 C75 100 72 102 68 102 L52 102 C48 102 45 100 44 96 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="41" y="56" width="38" height="24" rx="4" fill="#DCFCE7" />
          <circle cx="60" cy="68" r="6" fill="#16A34A" />
        </svg>
      );
    case 'butter':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="22" y="42" width="76" height="40" rx="8" fill="#FEF08A" stroke="#EAB308" strokeWidth="2.5" />
          <rect x="30" y="48" width="60" height="28" rx="4" fill="#FDE047" />
          <rect x="42" y="56" width="36" height="12" rx="3" fill="#FFFFFF" />
        </svg>
      );
    case 'detergent':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="48" y="16" width="18" height="10" rx="2" fill="#F97316" />
          <path d="M44 26 L70 26 C84 26 90 40 90 54 L90 96 C90 100 86 104 80 104 L36 104 C32 104 28 100 28 96 L28 54 C28 38 34 26 44 26Z" fill="#0D9488" />
          <rect x="70" y="40" width="12" height="22" rx="6" fill="#F8FAF8" />
          <rect x="36" y="54" width="28" height="32" rx="4" fill="#FFFFFF" />
          <circle cx="50" cy="70" r="8" fill="#14B8A6" />
        </svg>
      );
    case 'dishsoap':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <path d="M56 16 L64 16 L64 26 L56 26 Z" fill="#15803D" />
          <path d="M44 30 L76 30 L82 96 C82 100 78 104 72 104 L48 104 C42 104 38 100 38 96 Z" fill="#84CC16" />
          <rect x="46" y="52" width="28" height="30" rx="4" fill="#FFFFFF" />
          <circle cx="60" cy="67" r="7" fill="#FACC15" />
        </svg>
      );
    case 'cleaner':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <path d="M48 20 L74 20 L74 28 L66 32 L66 38 L54 38 L54 28 L44 28 Z" fill="#F97316" />
          <path d="M42 38 L78 38 L84 98 C84 102 80 104 76 104 L44 104 C40 104 36 102 36 98 Z" fill="#16A34A" />
          <rect x="44" y="54" width="32" height="32" rx="4" fill="#FFFFFF" />
          <path d="M60 60 L63 67 L70 70 L63 73 L60 80 L57 73 L50 70 L57 67 Z" fill="#16A34A" />
        </svg>
      );
    case 'sponge':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="24" y="42" width="72" height="14" rx="5" fill="#15803D" />
          <rect x="24" y="54" width="72" height="28" rx="6" fill="#FACC15" />
          <circle cx="40" cy="68" r="3" fill="#CA8A04" />
          <circle cx="58" cy="64" r="4" fill="#CA8A04" />
          <circle cx="76" cy="72" r="3" fill="#CA8A04" />
        </svg>
      );
    case 'shampoo':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="52" y="16" width="16" height="12" rx="3" fill="#1E293B" />
          <rect x="40" y="28" width="40" height="74" rx="12" fill="#059669" />
          <rect x="46" y="48" width="28" height="36" rx="4" fill="#ECFDF5" />
          <path d="M60 56 C55 64 55 72 60 76 C65 72 65 64 60 56Z" fill="#059669" />
        </svg>
      );
    case 'soap':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="26" y="42" width="68" height="40" rx="14" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
          <rect x="34" y="48" width="52" height="28" rx="9" fill="#FEF3C7" />
          <circle cx="88" cy="34" r="6" fill="#BAE6FD" />
          <circle cx="96" cy="46" r="4" fill="#BAE6FD" />
        </svg>
      );
    case 'toothpaste':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="18" y="46" width="70" height="28" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="26" y="46" width="42" height="28" fill="#0284C7" />
          <rect x="88" y="52" width="12" height="16" rx="2" fill="#16A34A" />
          <path d="M34 60 L58 60" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'tissue':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="28" y="34" width="32" height="54" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <ellipse cx="44" cy="36" rx="16" ry="5" fill="#E2E8F0" />
          <rect x="60" y="34" width="32" height="54" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <ellipse cx="76" cy="36" rx="16" ry="5" fill="#E2E8F0" />
          <ellipse cx="76" cy="36" rx="5" ry="2" fill="#94A3B8" />
        </svg>
      );
    case 'tuna':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <ellipse cx="60" cy="46" rx="34" ry="10" fill="#CBD5E1" />
          <rect x="26" y="46" width="68" height="34" fill="#0284C7" />
          <ellipse cx="60" cy="80" rx="34" ry="10" fill="#0369A1" />
          <ellipse cx="60" cy="46" rx="30" ry="7" fill="#E2E8F0" />
          <path d="M44 63 Q60 53 76 63 Q60 73 44 63Z" fill="#FFFFFF" />
        </svg>
      );
    case 'corn':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="34" y="28" width="52" height="68" rx="6" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <ellipse cx="60" cy="28" rx="26" ry="6" fill="#E2E8F0" />
          <rect x="34" y="46" width="52" height="30" fill="#15803D" />
          <circle cx="60" cy="61" r="9" fill="#FDE047" />
        </svg>
      );
    case 'cannedtomato':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="34" y="26" width="52" height="70" rx="6" fill="#DC2626" />
          <ellipse cx="60" cy="26" rx="26" ry="6" fill="#CBD5E1" />
          <rect x="34" y="44" width="52" height="32" fill="#FEF2F2" />
          <circle cx="60" cy="60" r="10" fill="#EF4444" />
        </svg>
      );
    case 'beans':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="34" y="28" width="52" height="68" rx="6" fill="#334155" />
          <ellipse cx="60" cy="28" rx="26" ry="6" fill="#CBD5E1" />
          <rect x="34" y="46" width="52" height="28" fill="#F97316" />
          <ellipse cx="54" cy="60" rx="5" ry="3" fill="#0F172A" />
          <ellipse cx="66" cy="60" rx="5" ry="3" fill="#0F172A" />
        </svg>
      );
    case 'bread':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <path d="M22 68 C22 44 40 34 60 34 C80 34 98 44 98 68 C98 80 88 86 60 86 C32 86 22 80 22 68Z" fill="#D97706" />
          <path d="M40 42 L50 56 M58 40 L68 56 M76 44 L84 56" stroke="#FEF3C7" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'croissant':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <path d="M24 72 C24 50 42 38 60 38 C78 38 96 50 96 72 C84 78 72 68 60 68 C48 68 36 78 24 72Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <path d="M46 42 L50 66 M74 42 L70 66" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'cookies':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <circle cx="52" cy="56" r="24" fill="#D97706" />
          <circle cx="72" cy="68" r="22" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <circle cx="66" cy="62" r="3" fill="#451A03" />
          <circle cx="78" cy="66" r="3.5" fill="#451A03" />
          <circle cx="70" cy="76" r="3" fill="#451A03" />
          <circle cx="46" cy="48" r="3" fill="#451A03" />
        </svg>
      );
    case 'chocolate':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="34" y="22" width="52" height="76" rx="6" fill="#451A03" />
          <rect x="40" y="28" width="18" height="16" rx="2" fill="#78350F" />
          <rect x="62" y="28" width="18" height="16" rx="2" fill="#78350F" />
          <rect x="40" y="48" width="18" height="16" rx="2" fill="#78350F" />
          <rect x="62" y="48" width="18" height="16" rx="2" fill="#78350F" />
          <rect x="32" y="60" width="56" height="38" rx="4" fill="#EA580C" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-sm" aria-hidden="true">
          <rect x="28" y="34" width="64" height="56" rx="12" fill="#16A34A" />
          <path d="M44 34 C44 22 76 22 76 34" stroke="#14532D" strokeWidth="5" fill="none" />
          <circle cx="60" cy="62" r="12" fill="#FFFFFF" opacity="0.9" />
        </svg>
      );
  }
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  visualKey,
  categoria,
  nombre,
  imagenUrl,
  className = '',
  preferPhoto = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imagenUrl && !imgFailed) {
    return (
      <img
        src={imagenUrl}
        alt={nombre}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (preferPhoto) {
    return (
      <img
        src={CATEGORY_IMAGES[categoria]}
        alt={`${nombre} - ${categoria}`}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const backdrop = CATEGORY_BACKDROPS[categoria] || 'from-slate-50 to-emerald-50';

  return (
    <div
      className={`w-full h-full bg-gradient-to-br ${backdrop} flex items-center justify-center relative overflow-hidden ${className}`}
    >
      {renderArtwork(visualKey)}
    </div>
  );
};
