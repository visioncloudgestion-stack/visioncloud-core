import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Package,
  Upload,
  Camera,
  Globe,
  Image as ImageIcon,
  Trash2,
  Video,
  Eye,
  Sparkles,
  Droplet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCategory } from '../../types';

interface NewProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_SAMPLE_IMAGES = [
  { label: 'Wayfarer', url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80' },
  { label: 'Clubmaster', url: 'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=600&q=80' },
  { label: 'Aviador', url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80' },
  { label: 'Estuche/Carey', url: 'https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=600&q=80' },
  { label: 'Lentes/Líquidos', url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80' },
];

const CATEGORY_META: Record<
  ProductCategory,
  {
    skuPrefix: string;
    namePlaceholder: string;
    brandPlaceholder: string;
    modelPlaceholder: string;
    colorLabel: string;
    colorPlaceholder: string;
    descPlaceholder: string;
    defaultImage: string;
  }
> = {
  Armazones: {
    skuPrefix: 'ARM-',
    namePlaceholder: 'Ej: Vulk The Master Acetate',
    brandPlaceholder: 'Ray-Ban, Vulk, Rusty...',
    modelPlaceholder: 'Ej: RB2140 / The Master',
    colorLabel: 'Color',
    colorPlaceholder: 'Ej: Negro Mate / Carey',
    descPlaceholder: 'Detalles sobre materiales, estilo y bisagras...',
    defaultImage: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80',
  },
  Sol: {
    skuPrefix: 'SOL-',
    namePlaceholder: 'Ej: Ray-Ban Aviator Polarizado',
    brandPlaceholder: 'Ray-Ban, Oakley, Infinit...',
    modelPlaceholder: 'Ej: RB3025 001/58',
    colorLabel: 'Color / Cristal',
    colorPlaceholder: 'Ej: Dorado / Verde G-15',
    descPlaceholder: 'Filtro UV400, polarizado, material de lente...',
    defaultImage: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80',
  },
  Cristales: {
    skuPrefix: 'CRI-',
    namePlaceholder: 'Ej: Par Orgánico CR-39 Blue Light',
    brandPlaceholder: 'Essilor, Zeiss, Hoya, Lab...',
    modelPlaceholder: 'Ej: Varilux Comfort / Crizal',
    colorLabel: 'Tono / Reflejo',
    colorPlaceholder: 'Ej: Incoloro / AR Verde / Gris',
    descPlaceholder: 'Detalles ópticos, laboratorio proveedor o demora...',
    defaultImage: 'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=600&q=80',
  },
  'Lentes de Contacto': {
    skuPrefix: 'LC-',
    namePlaceholder: 'Ej: Acuvue Oasys con Hydraclear (x6)',
    brandPlaceholder: 'Acuvue, Alcon, CooperVision, Bausch...',
    modelPlaceholder: 'Ej: Oasys / Air Optix / Biofinity',
    colorLabel: 'Tinte / Color',
    colorPlaceholder: 'Ej: Incoloras / Miel / Gris',
    descPlaceholder: 'Hidrogel de silicona, filtro UV, uso diario/prolongado...',
    defaultImage: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
  },
  Líquidos: {
    skuPrefix: 'LIQ-',
    namePlaceholder: 'Ej: Solución Multipropósito Renu 355ml',
    brandPlaceholder: 'Bausch + Lomb, Alcon, Opti-Free...',
    modelPlaceholder: 'Ej: Renu Fresh / Systane Ultra / Spray',
    colorLabel: 'Tipo / Aroma',
    colorPlaceholder: 'Ej: Solución Estéril / Spray Antivaho',
    descPlaceholder: 'Indicaciones de uso, apto lentes blandas o cristales AR...',
    defaultImage: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',
  },
  Accesorios: {
    skuPrefix: 'ACC-',
    namePlaceholder: 'Ej: Caja Porta Anteojos Rígida + Paño',
    brandPlaceholder: 'Vision 360, Genérico, Ray-Ban...',
    modelPlaceholder: 'Ej: Estuche Imantado / Cordón / Paño XL',
    colorLabel: 'Color / Diseño',
    colorPlaceholder: 'Ej: Negro / Marrón / Surtidos',
    descPlaceholder: 'Material, tamaño compatible (receta/sol), incluye microfibra...',
    defaultImage: 'https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=600&q=80',
  },
};

export const NewProductModal: React.FC<NewProductModalProps> = ({ isOpen, onClose }) => {
  const { addProduct, branches, activeBranch, isMultiBranch, isAdmin } = useApp();

  const [category, setCategory] = useState<ProductCategory>('Armazones');
  const [code, setCode] = useState('ARM-001');
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [color, setColor] = useState('');
  const [shape] = useState<'Rectangular'>('Rectangular');
  const [material] = useState<'Acetato'>('Acetato');
  const [gender] = useState<'Unisex'>('Unisex');
  const [costPrice, setCostPrice] = useState(0);
  const [salePrice, setSalePrice] = useState(0);
  const [minStock, setMinStock] = useState(3);
  const [initialQty, setInitialQty] = useState(5);
  const [description, setDescription] = useState('');

  // Frame measurements
  const [caliber, setCaliber] = useState(52);
  const [bridge, setBridge] = useState(18);
  const [temple, setTemple] = useState(145);
  const [diagonal, setDiagonal] = useState(56);
  const [verticalB, setVerticalB] = useState(40);

  // Contact lens specs
  const [clModality, setClModality] = useState('Mensual');
  const [clPower, setClPower] = useState('-2.00');
  const [clBaseCurve, setClBaseCurve] = useState('8.6');
  const [clDiameter, setClDiameter] = useState('14.2');
  const [clPackSize, setClPackSize] = useState('Caja x 6 unid.');
  const [clLotNumber, setClLotNumber] = useState('');
  const [clExpirationDate, setClExpirationDate] = useState('');

  // Crystal specs
  const [crLensType, setCrLensType] = useState('Monofocal');
  const [crMaterialIndex, setCrMaterialIndex] = useState('Orgánico CR-39 (1.50)');
  const [crTreatment, setCrTreatment] = useState('Antirreflejo + Blue Light');
  const [crDiopterRange, setCrDiopterRange] = useState('Esf 0.00 a -6.00 / Cil -2.00');
  const [crDiameterMm, setCrDiameterMm] = useState('70mm');

  // Liquids & Accessories specs
  const [accPresentation, setAccPresentation] = useState('');
  const [accLotNumber, setAccLotNumber] = useState('');
  const [accExpirationDate, setAccExpirationDate] = useState('');

  // Image State & Methods (Gallery / Camera / URL)
  const [image, setImage] = useState(CATEGORY_META.Armazones.defaultImage);
  const [imageMethod, setImageMethod] = useState<'upload' | 'camera' | 'url'>('upload');
  const [inputUrl, setInputUrl] = useState('');
  const [isLiveCameraActive, setIsLiveCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [isActiveWeb, setIsActiveWeb] = useState(true);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const meta = CATEGORY_META[category];

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const handleCategoryChange = (newCat: ProductCategory) => {
    setCategory(newCat);
    const randomNum = Math.floor(100 + Math.random() * 900);
    setCode(`${CATEGORY_META[newCat].skuPrefix}${randomNum}`);
    // Update default placeholder image if user is still using one of the stock defaults
    const isDefaultImg = Object.values(CATEGORY_META).some((m) => m.defaultImage === image);
    if (isDefaultImg || !image) {
      setImage(CATEGORY_META[newCat].defaultImage);
    }
    // Suggest internal-only by default for lab stock crystals if preferred, or keep visible
    if (newCat === 'Cristales') {
      setIsActiveWeb(false);
    } else {
      setIsActiveWeb(true);
    }
  };

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsLiveCameraActive(false);
  };

  const handleStartCamera = async () => {
    setCameraError('');
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setIsLiveCameraActive(true);
      } else {
        cameraInputRef.current?.click();
      }
    } catch (err: any) {
      console.warn('Camera stream unavailable, fallback:', err);
      setCameraError('Abriendo cámara de fotos del dispositivo...');
      cameraInputRef.current?.click();
    }
  };

  const handleCapturePhoto = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setImage(dataUrl);
        stopCameraStream();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyUrl = () => {
    if (inputUrl.trim()) {
      setImage(inputUrl.trim());
      setInputUrl('');
    }
  };

  if (!isOpen) return null;

  const isFrameCategory = category === 'Armazones' || category === 'Sol';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const stockByBranch: Record<string, number> = {};
    branches.forEach((b) => {
      stockByBranch[b.id] = b.id === activeBranch.id ? initialQty : 0;
    });

    addProduct({
      code: code.trim() || `${meta.skuPrefix}${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      category,
      brand: brand.trim() || 'Genérico',
      model: model.trim() || name.trim(),
      color: color.trim() || 'Estándar',
      shape: isFrameCategory ? shape : undefined,
      material: isFrameCategory ? material : undefined,
      gender: isFrameCategory ? gender : undefined,
      costPrice,
      salePrice,
      minStock,
      stockByBranch,
      description: description.trim(),
      image: image || meta.defaultImage,
      featured: false,
      isActiveWeb,
      measurements: isFrameCategory
        ? { caliber, bridge, temple, diagonal, verticalB }
        : undefined,
      contactLensSpecs:
        category === 'Lentes de Contacto'
          ? {
              modality: clModality,
              power: clPower.trim(),
              baseCurve: clBaseCurve.trim(),
              diameter: clDiameter.trim(),
              packSize: clPackSize.trim(),
              lotNumber: clLotNumber.trim() || undefined,
              expirationDate: clExpirationDate.trim() || undefined,
            }
          : undefined,
      crystalSpecs:
        category === 'Cristales'
          ? {
              lensType: crLensType,
              materialIndex: crMaterialIndex,
              treatment: crTreatment,
              diopterRange: crDiopterRange.trim() || undefined,
              diameterMm: crDiameterMm.trim() || undefined,
            }
          : undefined,
      accessorySpecs:
        category === 'Líquidos' || category === 'Accesorios'
          ? {
              presentation: accPresentation.trim() || undefined,
              lotNumber: accLotNumber.trim() || undefined,
              expirationDate: accExpirationDate.trim() || undefined,
            }
          : undefined,
    });

    // Reset basic text fields for next entry
    setName('');
    setBrand('');
    setModel('');
    setColor('');
    setDescription('');
    setAccPresentation('');
    setAccLotNumber('');
    setAccExpirationDate('');
    setClLotNumber('');
    setClExpirationDate('');
    stopCameraStream();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
      onClick={() => {
        stopCameraStream();
        onClose();
      }}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl animate-in zoom-in-95 flex flex-col max-h-[90vh] cursor-default overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 shrink-0 bg-slate-950/50">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
              <Package className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-100">Nuevo Artículo de Inventario</h2>
              <p className="text-[10px] text-slate-400">
                Armazones, cristales, lentes de contacto, soluciones líquidas y accesorios varios
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopCameraStream();
              onClose();
            }}
            className="rounded-lg p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 2-Column Responsive Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
            {/* Left Column: Product Data & Pricing (7 cols) */}
            <div className="lg:col-span-7 space-y-2.5">
              {/* Row 1: Category, Code, Name */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as ProductCategory)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Armazones">Armazones Receta</option>
                    <option value="Sol">Anteojos de Sol</option>
                    <option value="Cristales">Cristales de Stock</option>
                    <option value="Lentes de Contacto">Lentes de Contacto</option>
                    <option value="Líquidos">Líquidos / Soluciones / Gotas</option>
                    <option value="Accesorios">Accesorios (Estuches, Paños...)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Código SKU</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs font-mono font-bold text-indigo-400 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Nombre *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={meta.namePlaceholder}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 2: Brand, Model, Color */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Marca *</label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder={meta.brandPlaceholder}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Modelo / Línea *</label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder={meta.modelPlaceholder}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    {meta.colorLabel}
                  </label>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder={meta.colorPlaceholder}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 3: Pricing & Stock */}
              <div
                className={`grid grid-cols-2 ${
                  isAdmin ? 'sm:grid-cols-4' : 'sm:grid-cols-3'
                } gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800`}
              >
                {isAdmin && (
                  <div>
                    <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Costo ($)</label>
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={costPrice}
                      onChange={(e) => setCostPrice(parseInt(e.target.value) || 0)}
                      className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-xs font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                )}
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    {isAdmin ? 'Venta ($)' : 'Precio Lista ($)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={salePrice}
                    onChange={(e) => setSalePrice(parseInt(e.target.value) || 0)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-xs font-mono font-bold text-emerald-400 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Stock Inicial</label>
                  <input
                    type="number"
                    min="0"
                    value={initialQty}
                    onChange={(e) => setInitialQty(parseInt(e.target.value) || 0)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-xs font-mono text-indigo-300 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Mínimo Alerta</label>
                  <input
                    type="number"
                    min="0"
                    value={minStock}
                    onChange={(e) => setMinStock(parseInt(e.target.value) || 0)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-xs font-mono text-amber-400 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 4A: Measurements if Frame or Sunglasses */}
              {isFrameCategory && (
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
                  <div className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider mb-1.5">
                    Medidas Técnicas de Aro y Patilla (mm)
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 text-center">
                    <div>
                      <span className="text-[8px] text-slate-400 font-mono">Calibre A</span>
                      <input
                        type="number"
                        value={caliber}
                        onChange={(e) => setCaliber(parseInt(e.target.value) || 50)}
                        className="mt-0.5 h-7 w-full rounded border border-slate-700 bg-slate-900 px-1 text-center font-mono text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 font-mono">Puente B</span>
                      <input
                        type="number"
                        value={bridge}
                        onChange={(e) => setBridge(parseInt(e.target.value) || 18)}
                        className="mt-0.5 h-7 w-full rounded border border-slate-700 bg-slate-900 px-1 text-center font-mono text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 font-mono">Patilla</span>
                      <input
                        type="number"
                        value={temple}
                        onChange={(e) => setTemple(parseInt(e.target.value) || 140)}
                        className="mt-0.5 h-7 w-full rounded border border-slate-700 bg-slate-900 px-1 text-center font-mono text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 font-mono">Diagonal</span>
                      <input
                        type="number"
                        value={diagonal}
                        onChange={(e) => setDiagonal(parseInt(e.target.value) || 55)}
                        className="mt-0.5 h-7 w-full rounded border border-slate-700 bg-slate-900 px-1 text-center font-mono text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 font-mono">Altura B</span>
                      <input
                        type="number"
                        value={verticalB}
                        onChange={(e) => setVerticalB(parseInt(e.target.value) || 40)}
                        className="mt-0.5 h-7 w-full rounded border border-slate-700 bg-slate-900 px-1 text-center font-mono text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Row 4B: Contact Lenses Technical Block */}
              {category === 'Lentes de Contacto' && (
                <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-2.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-cyan-400 uppercase tracking-wider">
                    <Eye className="h-3 w-3" />
                    <span>Parámetros de Contactología, Lote y Vencimiento</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Modalidad / Tipo</label>
                      <select
                        value={clModality}
                        onChange={(e) => setClModality(e.target.value)}
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] text-slate-200 focus:border-cyan-500 focus:outline-none"
                      >
                        <option value="Descartable Diaria">Descartable Diaria</option>
                        <option value="Quincenal">Quincenal</option>
                        <option value="Mensual">Mensual</option>
                        <option value="Tórica (Astigmatismo)">Tórica (Astigmatismo)</option>
                        <option value="Multifocal">Multifocal</option>
                        <option value="Cosmética / Color">Cosmética / Color</option>
                        <option value="Gas Permeable (RGP)">Gas Permeable (RGP)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Graduación / Potencia</label>
                      <input
                        type="text"
                        value={clPower}
                        onChange={(e) => setClPower(e.target.value)}
                        placeholder="-2.00 o -1.50/-0.75x180"
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] font-mono text-cyan-300 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Curva Base (BC)</label>
                      <input
                        type="text"
                        value={clBaseCurve}
                        onChange={(e) => setClBaseCurve(e.target.value)}
                        placeholder="8.4 / 8.6"
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Diámetro (DIA)</label>
                      <input
                        type="text"
                        value={clDiameter}
                        onChange={(e) => setClDiameter(e.target.value)}
                        placeholder="14.0 / 14.2"
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Presentación</label>
                      <input
                        type="text"
                        value={clPackSize}
                        onChange={(e) => setClPackSize(e.target.value)}
                        placeholder="Caja x 6 unid. / x 30"
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] text-slate-200 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Nro. de Lote</label>
                      <input
                        type="text"
                        value={clLotNumber}
                        onChange={(e) => setClLotNumber(e.target.value)}
                        placeholder="Ej: L26-8841"
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] font-mono text-slate-200 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Vencimiento</label>
                      <input
                        type="month"
                        value={clExpirationDate}
                        onChange={(e) => setClExpirationDate(e.target.value)}
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] font-mono text-amber-300 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Row 4C: Crystals Technical Block */}
              {category === 'Cristales' && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-2.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-400 uppercase tracking-wider">
                    <Sparkles className="h-3 w-3" />
                    <span>Especificaciones Técnicas del Cristal</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Diseño / Tipo</label>
                      <select
                        value={crLensType}
                        onChange={(e) => setCrLensType(e.target.value)}
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] text-slate-200 focus:border-emerald-500 focus:outline-none"
                      >
                        <option value="Monofocal">Monofocal</option>
                        <option value="Multifocal Progresivo">Multifocal Progresivo</option>
                        <option value="Bifocal">Bifocal</option>
                        <option value="Ocupacional / Oficina">Ocupacional / Oficina</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Material / Índice</label>
                      <select
                        value={crMaterialIndex}
                        onChange={(e) => setCrMaterialIndex(e.target.value)}
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] text-slate-200 focus:border-emerald-500 focus:outline-none"
                      >
                        <option value="Orgánico CR-39 (1.50)">Orgánico CR-39 (1.50)</option>
                        <option value="Policarbonato (1.59)">Policarbonato (1.59)</option>
                        <option value="Alto Índice 1.60">Alto Índice 1.60</option>
                        <option value="Alto Índice 1.67">Alto Índice 1.67</option>
                        <option value="Ultra Delgado 1.74">Ultra Delgado 1.74</option>
                        <option value="Trivex (1.53)">Trivex (1.53)</option>
                        <option value="Mineral">Mineral</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Tratamiento</label>
                      <input
                        type="text"
                        value={crTreatment}
                        onChange={(e) => setCrTreatment(e.target.value)}
                        placeholder="Blue Light, Transitions, AR..."
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] text-slate-200 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="text-[8px] font-bold uppercase text-slate-400">Rango Dióptrico / Stock</label>
                      <input
                        type="text"
                        value={crDiopterRange}
                        onChange={(e) => setCrDiopterRange(e.target.value)}
                        placeholder="Ej: Esf 0.00 a -6.00 / Cil -2.00"
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] font-mono text-emerald-300 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Diámetro</label>
                      <input
                        type="text"
                        value={crDiameterMm}
                        onChange={(e) => setCrDiameterMm(e.target.value)}
                        placeholder="70mm / 65mm"
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] font-mono text-slate-200 focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Row 4D: Liquids & Accessories Technical Block */}
              {(category === 'Líquidos' || category === 'Accesorios') && (
                <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-2.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-sky-400 uppercase tracking-wider">
                    <Droplet className="h-3 w-3" />
                    <span>
                      {category === 'Líquidos'
                        ? 'Presentación, Lote y Vencimiento (Soluciones / Limpiadores)'
                        : 'Presentación del Accesorio (Estuches, Cajas, Paños, Cordones)'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className={category === 'Accesorios' ? 'sm:col-span-2' : ''}>
                      <label className="text-[8px] font-bold uppercase text-slate-400">Presentación / Contenido</label>
                      <input
                        type="text"
                        value={accPresentation}
                        onChange={(e) => setAccPresentation(e.target.value)}
                        placeholder={
                          category === 'Líquidos'
                            ? 'Ej: Botella 355ml + portalentes / Spray 60ml'
                            : 'Ej: Caja rígida con paño / Pack x10 paños'
                        }
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] text-slate-200 placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[8px] font-bold uppercase text-slate-400">
                        Lote {category === 'Accesorios' ? '(Opcional)' : ''}
                      </label>
                      <input
                        type="text"
                        value={accLotNumber}
                        onChange={(e) => setAccLotNumber(e.target.value)}
                        placeholder="Ej: L26-102"
                        className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] font-mono text-slate-200 focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    {category === 'Líquidos' && (
                      <div>
                        <label className="text-[8px] font-bold uppercase text-slate-400">Vencimiento</label>
                        <input
                          type="month"
                          value={accExpirationDate}
                          onChange={(e) => setAccExpirationDate(e.target.value)}
                          className="mt-0.5 w-full rounded border border-slate-700 bg-slate-900 px-1.5 py-1 text-[11px] font-mono text-amber-300 focus:border-sky-500 focus:outline-none"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Row 5: Description */}
              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Descripción comercial / Notas internas
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={meta.descPlaceholder}
                  className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Right Column: Photo Uploader & Web Visibility (5 cols) */}
            <div className="lg:col-span-5 space-y-2.5">
              {/* Photo Upload Box */}
              <div className="rounded-xl border border-indigo-500/40 bg-slate-950/80 p-2.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ImageIcon className="h-3.5 w-3.5 text-indigo-400" />
                    <span className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">
                      Foto del Producto
                    </span>
                  </div>

                  {/* Method Tabs */}
                  <div className="flex rounded-md border border-slate-800 bg-slate-900 p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        stopCameraStream();
                        setImageMethod('upload');
                      }}
                      className={`px-2 py-0.5 rounded text-[9px] font-semibold transition ${
                        imageMethod === 'upload' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Archivo
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageMethod('camera')}
                      className={`px-2 py-0.5 rounded text-[9px] font-semibold transition ${
                        imageMethod === 'camera' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Cámara
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopCameraStream();
                        setImageMethod('url');
                      }}
                      className={`px-2 py-0.5 rounded text-[9px] font-semibold transition ${
                        imageMethod === 'url' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      URL
                    </button>
                  </div>
                </div>

                {/* Hidden File Inputs */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <input
                  type="file"
                  ref={cameraInputRef}
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleFileChange}
                />

                {/* Live Preview Box / Camera Screen */}
                <div className="relative h-28 w-full rounded-lg overflow-hidden bg-slate-900 border border-slate-700 shadow-inner flex items-center justify-center group">
                  {isLiveCameraActive ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : image ? (
                    <img
                      src={image}
                      alt="Vista previa del producto"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center p-2 text-slate-500 text-[11px]">
                      Sin foto cargada
                    </div>
                  )}

                  {image && !isLiveCameraActive && (
                    <button
                      type="button"
                      onClick={() => setImage('')}
                      title="Eliminar foto"
                      className="absolute top-1.5 right-1.5 p-1 rounded-md bg-rose-600/90 text-white opacity-0 group-hover:opacity-100 transition shadow"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* Dynamic Controls based on selected tab */}
                {imageMethod === 'upload' && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 hover:bg-indigo-500/20 py-1.5 text-[11px] font-bold text-indigo-400 transition"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Subir de la Galería o Archivo</span>
                  </button>
                )}

                {imageMethod === 'camera' && (
                  <div className="space-y-1">
                    {!isLiveCameraActive ? (
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={handleStartCamera}
                          className="flex items-center justify-center gap-1 rounded-lg bg-indigo-500 hover:bg-indigo-400 py-1 text-[11px] font-bold text-white transition"
                        >
                          <Video className="h-3 w-3" />
                          <span>Abrir Cámara</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => cameraInputRef.current?.click()}
                          className="flex items-center justify-center gap-1 rounded-lg border border-slate-700 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 transition"
                        >
                          <Camera className="h-3 w-3" />
                          <span>Disparador</span>
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={stopCameraStream}
                          className="flex-1 rounded-lg border border-slate-700 py-1 text-xs text-slate-400 hover:bg-slate-800"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={handleCapturePhoto}
                          className="flex-1 flex items-center justify-center gap-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 py-1 text-xs font-bold text-slate-950"
                        >
                          <Camera className="h-3 w-3" />
                          <span>Capturar</span>
                        </button>
                      </div>
                    )}
                    {cameraError && (
                      <div className="text-[9px] text-amber-400 text-center">{cameraError}</div>
                    )}
                  </div>
                )}

                {imageMethod === 'url' && (
                  <div className="space-y-1.5">
                    <div className="flex gap-1">
                      <input
                        type="url"
                        placeholder="https://ejemplo.com/foto.jpg"
                        value={inputUrl}
                        onChange={(e) => setInputUrl(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-200 focus:border-indigo-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplyUrl}
                        className="rounded-lg bg-indigo-500 hover:bg-indigo-400 px-2.5 py-1 text-xs font-bold text-white"
                      >
                        OK
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {PRESET_SAMPLE_IMAGES.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => setImage(preset.url)}
                          className="rounded bg-slate-800 hover:bg-slate-700 px-1.5 py-0.2 text-[8px] text-slate-300"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Public Web Storefront Visibility Switch */}
              <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-800 bg-slate-950/70">
                <div className="flex items-center gap-2">
                  <Globe className={`h-4 w-4 ${isActiveWeb ? 'text-rose-400' : 'text-slate-500'}`} />
                  <div>
                    <div className="text-xs font-bold text-slate-200">
                      Publicar en Vidriera Web
                    </div>
                    <div className="text-[9px] text-slate-400">
                      {isActiveWeb ? 'Visible en catálogo online' : 'Oculto (solo stock interno)'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsActiveWeb(!isActiveWeb)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                    isActiveWeb
                      ? 'bg-rose-500 text-white shadow-sm'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {isActiveWeb ? 'Publicado' : 'Oculto'}
                </button>
              </div>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-800 shrink-0">
            <div className="text-[10px] text-slate-400">
              {isMultiBranch ? 'Sucursal de ingreso:' : 'Local de ingreso:'}{' '}
              <strong className="text-indigo-400">{activeBranch.name}</strong>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  onClose();
                }}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-500 hover:bg-indigo-400 px-4 py-1.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20"
              >
                Dar de Alta en Inventario
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
