import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Layers,
  Plus,
  DollarSign,
  Package,
  Upload,
  Camera,
  Globe,
  Image as ImageIcon,
  Trash2,
  CheckCircle2,
  RefreshCw,
  Video,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';

interface NewProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_SAMPLE_IMAGES = [
  { label: 'Wayfarer', url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80' },
  { label: 'Clubmaster', url: 'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?auto=format&fit=crop&w=600&q=80' },
  { label: 'Aviador', url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80' },
  { label: 'Carey', url: 'https://images.unsplash.com/photo-1508296695146-257a814070b4?auto=format&fit=crop&w=600&q=80' },
  { label: 'Gotas/Líquido', url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80' },
];

export const NewProductModal: React.FC<NewProductModalProps> = ({ isOpen, onClose }) => {
  const { addProduct, branches, activeBranch, isMultiBranch } = useApp();

  const [code, setCode] = useState('ARM-VULK-01');
  const [name, setName] = useState('Vulk The Master Acetate');
  const [category, setCategory] = useState<'Armazones' | 'Cristales' | 'Sol' | 'Líquidos' | 'Accesorios'>('Armazones');
  const [brand, setBrand] = useState('Vulk');
  const [model, setModel] = useState('The Master C1');
  const [color, setColor] = useState('Negro Mate');
  const [shape, setShape] = useState<any>('Rectangular');
  const [material, setMaterial] = useState<any>('Acetato');
  const [gender, setGender] = useState<any>('Unisex');
  const [costPrice, setCostPrice] = useState(55000);
  const [salePrice, setSalePrice] = useState(125000);
  const [minStock, setMinStock] = useState(3);
  const [initialQty, setInitialQty] = useState(5);
  const [description, setDescription] = useState('Armazón oftálmico urbano de alta resistencia.');
  
  // Image State & Methods (Gallery / Camera / URL)
  const [image, setImage] = useState('https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80');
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

  // Measurements
  const [caliber, setCaliber] = useState(52);
  const [bridge, setBridge] = useState(18);
  const [temple, setTemple] = useState(145);
  const [diagonal, setDiagonal] = useState(56);
  const [verticalB, setVerticalB] = useState(40);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const stockByBranch: Record<string, number> = {};
    branches.forEach((b) => {
      stockByBranch[b.id] = b.id === activeBranch.id ? initialQty : 2;
    });

    addProduct({
      code,
      name,
      category,
      brand,
      model,
      color,
      shape,
      material,
      gender,
      costPrice,
      salePrice,
      minStock,
      stockByBranch,
      description,
      image,
      featured: true,
      isActiveWeb,
      measurements:
        category === 'Armazones' || category === 'Sol'
          ? {
              caliber,
              bridge,
              temple,
              diagonal,
              verticalB,
            }
          : undefined,
    });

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
        className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl animate-in zoom-in-95 flex flex-col max-h-[88vh] cursor-default overflow-hidden"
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
              <p className="text-[10px] text-slate-400">Carga técnica, control de stock y foto para la vidriera web</p>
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
              <div className="grid grid-cols-3 gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="Armazones">Armazones Receta</option>
                    <option value="Sol">Anteojos de Sol</option>
                    <option value="Cristales">Cristales Stock</option>
                    <option value="Líquidos">Líquidos / Gotas</option>
                    <option value="Accesorios">Accesorios</option>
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
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Nombre</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 2: Brand, Model, Color */}
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Marca</label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Ray-Ban, Vulk..."
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Modelo</label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Color</label>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 3: Pricing & Stock (4 inputs) */}
              <div className="grid grid-cols-4 gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Costo ($)</label>
                  <input
                    type="number"
                    step="500"
                    value={costPrice}
                    onChange={(e) => setCostPrice(parseInt(e.target.value) || 0)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-xs font-mono text-slate-200 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Venta ($)</label>
                  <input
                    type="number"
                    step="500"
                    value={salePrice}
                    onChange={(e) => setSalePrice(parseInt(e.target.value) || 0)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-xs font-mono font-bold text-emerald-400 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Stock Inicial</label>
                  <input
                    type="number"
                    value={initialQty}
                    onChange={(e) => setInitialQty(parseInt(e.target.value) || 0)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-xs font-mono text-indigo-300 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Mínimo Alerta</label>
                  <input
                    type="number"
                    value={minStock}
                    onChange={(e) => setMinStock(parseInt(e.target.value) || 0)}
                    className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-900 px-1.5 py-1 text-xs font-mono text-amber-400 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Row 4: Measurements if Frame */}
              {(category === 'Armazones' || category === 'Sol') && (
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2">
                  <div className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider mb-1">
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

              {/* Row 5: Description */}
              <div>
                <label className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Descripción comercial</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detalles sobre materiales, estilo y bisagras..."
                  className="mt-0.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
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
                      alt="Vista previa del armazón"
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
                      {isActiveWeb ? 'Visible en catálogo online' : 'Oculto (solo uso interno)'}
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
              {isMultiBranch ? 'Sucursal de ingreso:' : 'Local de ingreso:'} <strong className="text-indigo-400">{activeBranch.name}</strong>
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
                Dar de Alta en Catálogo
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
