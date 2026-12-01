import React, { useState } from 'react';
import {
  ShoppingBag,
  Sparkles,
  MessageCircle,
  Palette,
  SlidersHorizontal,
  Glasses,
  Search,
  Check,
  ShieldCheck,
  Truck,
  CreditCard,
  Eye,
  X,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface StoreThemeColor {
  id: string;
  name: string;
  hex: string;
  bgClass: string;
  textClass: string;
}

const STORE_THEME_COLORS: StoreThemeColor[] = [
  { id: 'rose', name: 'Coral Rose', hex: '#F43F5E', bgClass: 'bg-rose-500', textClass: 'text-rose-500' },
  { id: 'cyan', name: 'Cyan Eléctrico', hex: '#06B6D4', bgClass: 'bg-cyan-500', textClass: 'text-cyan-500' },
  { id: 'emerald', name: 'Esmeralda', hex: '#10B981', bgClass: 'bg-emerald-500', textClass: 'text-emerald-500' },
  { id: 'violet', name: 'Violeta Luxe', hex: '#8B5CF6', bgClass: 'bg-purple-500', textClass: 'text-purple-500' },
  { id: 'amber', name: 'Ámbar Cálido', hex: '#F59E0B', bgClass: 'bg-amber-500', textClass: 'text-amber-500' },
];

export const CatalogModule: React.FC = () => {
  const { products, activeBranch, branches, storeSettings } = useApp();

  // Customizer state
  const [storeColor, setStoreColor] = useState<StoreThemeColor>(STORE_THEME_COLORS[0]);
  const [activePromo, setActivePromo] = useState<string>('promo-1');
  const [showPromos, setShowPromos] = useState(true);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [selectedShape, setSelectedShape] = useState<string>('ALL');

  // Lens Estimator slider
  const [sphereEstimator, setSphereEstimator] = useState<number>(-2.5);

  // Product detail modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Brands list
  const brands = ['ALL', 'Ray-Ban', 'Oakley', 'Rusty', 'Vulk', 'Valeria Mazza'];
  const shapes = ['ALL', 'Aviador', 'Cuadrado', 'Redondo', 'Cat Eye', 'Rectangular', 'Panto'];

  // Filtered products for public store
  const filteredProducts = products.filter((p) => {
    // Only show products that are published to the web!
    if (p.isActiveWeb === false) return false;

    const q = searchQuery.toLowerCase();
    const matchQuery =
      p.brand.toLowerCase().includes(q) ||
      p.model.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q);

    const matchCategory = selectedCategory === 'ALL' || p.category === selectedCategory;
    const matchBrand = selectedBrand === 'ALL' || p.brand === selectedBrand;
    const matchShape = selectedShape === 'ALL' || p.shape === selectedShape;

    return matchQuery && matchCategory && matchBrand && matchShape;
  });

  const getWhatsAppProductLink = (prod: Product) => {
    const phone = storeSettings.phone || activeBranch.phone;
    const message = encodeURIComponent(
      `¡Hola ${storeSettings.name}! 👓 Vi en el catálogo web el modelo ${prod.brand} ${prod.model} (${prod.color}) por ${formatCurrency(prod.salePrice)} y quisiera consultar disponibilidad para probarlo. ¡Gracias!`
    );
    return `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${message}`;
  };

  // Lens index recommendation calculator
  const absSphere = Math.abs(sphereEstimator);
  let recommendedMaterial = 'Orgánico CR-39 Estándar';
  let recommendedIndex = 'Índice 1.50';
  let thicknessDesc = 'Ideal para graduaciones bajas. Espesor estándar.';

  if (absSphere >= 2.0 && absSphere < 4.0) {
    recommendedMaterial = 'Policarbonato Alto Impacto';
    recommendedIndex = 'Índice 1.59 (25% más delgado)';
    thicknessDesc = 'Resistente a roturas, liviano, con protección UV400 nativa.';
  } else if (absSphere >= 4.0) {
    recommendedMaterial = 'Alto Índice Thin & Light';
    recommendedIndex = 'Índice 1.67 (40% más delgado)';
    thicknessDesc = 'Ultradelgado y liviano. Evita el efecto de aumento o reducción del ojo.';
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-slate-900/40">
      {/* Top Customizer Control Bar for Storefront */}
      <div className="sticky top-0 z-20 border-b border-rose-500/20 bg-slate-950/95 backdrop-blur-md px-4 py-3 text-xs shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
            <span className="font-bold uppercase tracking-wider text-rose-400">
              Simulador de Vidriera Web Pública
            </span>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
              Vista Paciente
            </span>
          </div>

          {/* Quick Color Picker */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Palette className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-[11px] text-slate-400">Tema Web:</span>
              <div className="flex items-center gap-1">
                {STORE_THEME_COLORS.map((tc) => (
                  <button
                    key={tc.id}
                    onClick={() => setStoreColor(tc)}
                    title={tc.name}
                    className={`h-5 w-5 rounded-full transition-transform ${
                      storeColor.id === tc.id ? 'ring-2 ring-white scale-110' : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: tc.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Toggle Promos */}
            <div className="flex items-center gap-2 border-l border-slate-800 pl-3">
              <label className="text-[11px] text-slate-400 flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPromos}
                  onChange={(e) => setShowPromos(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-rose-500 focus:ring-0"
                />
                <span>Banners Promocionales</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Public Storefront Hero & Content */}
      <div className="p-3 sm:p-5 max-w-7xl mx-auto w-full space-y-4">
        {/* Promotional Banner */}
        {showPromos && (
          <div
            className="rounded-2xl p-4 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, ${storeColor.hex}dd, #0f172a)`,
              borderColor: `${storeColor.hex}40`,
            }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-white/90">
                  Beneficio Especial Web
                </div>
                <div className="text-sm font-bold">
                  2x1 en Cristales Blue Light + 30% OFF en Segundo Par de Sol
                </div>
                <div className="text-[11px] text-white/80">
                  Válido para recetas oftálmicas emitidas en los últimos 6 meses. Retiro en cualquier sucursal.
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`https://wa.me/${activeBranch.phone.replace(/[^0-9]/g, '')}?text=Hola!%20Quisiera%20aprovechar%20la%20promo%202x1%20en%20cristales%20Blue%20Light`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-slate-950 shadow-md hover:bg-slate-100 transition flex items-center gap-1.5"
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                <span>Pedir Cupón por WhatsApp</span>
              </a>
            </div>
          </div>
        )}

        {/* Public Storefront Header / Search Bar */}
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-6 sm:p-8 shadow-sm text-center relative overflow-hidden">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-40 blur-3xl opacity-20 pointer-events-none rounded-full"
            style={{ backgroundColor: storeColor.hex }}
          />

          <div className="max-w-2xl mx-auto space-y-3 relative z-10">
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-widest shadow-sm"
              style={{
                backgroundColor: `${storeColor.hex}18`,
                color: storeColor.hex,
                border: `1px solid ${storeColor.hex}40`,
              }}
            >
              {storeSettings.name} • Colección Óptica
            </span>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Encontrá el armazón perfecto para tu rostro y tu graduación
            </h1>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Ray-Ban, Oakley, Vulk, Rusty y cristales digitales calibrados con tecnología de última generación.
            </p>

            {/* Instant Search Bar */}
            <div className="pt-2 max-w-lg mx-auto relative">
              <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por marca (Ray-Ban, Vulk), modelo o tipo de lente..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 py-3 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 shadow-sm"
                style={{ borderColor: storeColor.hex }}
              />
            </div>
          </div>

          {/* Guarantees Bar */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Garantía de Adaptación de 90 Días</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <CreditCard className="h-4 w-4 text-cyan-500" />
              <span>Hasta 6 Cuotas Sin Interés</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Truck className="h-4 w-4 text-indigo-500" />
              <span>Retiro Inmediato en {storeSettings.name}</span>
            </div>
          </div>
        </div>

        {/* Interactive Lens Index Estimator Widget */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  Cotizador & Recomendador de Cristales según tu Graduación
                </span>
                <span className="rounded bg-rose-500/20 text-rose-400 text-[10px] font-bold px-2 py-0.5">
                  Interactivo
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Mové el selector a tu graduación aproximada para saber qué material te conviene
              </p>
            </div>

            {/* Slider Diopters */}
            <div className="flex items-center gap-4 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="text-right">
                <div className="text-[10px] uppercase font-bold text-slate-400">Tu Graduación</div>
                <div className="font-mono text-base font-extrabold text-slate-900 dark:text-white">
                  {sphereEstimator > 0 ? `+${sphereEstimator.toFixed(2)}` : sphereEstimator.toFixed(2)} D
                </div>
              </div>
              <input
                type="range"
                min="-8"
                max="8"
                step="0.25"
                value={sphereEstimator}
                onChange={(e) => setSphereEstimator(parseFloat(e.target.value))}
                className="w-36 sm:w-48 accent-rose-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Recommendation Output Box */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white dark:bg-slate-900 p-3 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] uppercase font-bold text-slate-400">Material Recomendado</div>
              <div className="font-bold text-xs text-slate-900 dark:text-slate-100 mt-1">
                {recommendedMaterial}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{thicknessDesc}</div>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-900 p-3 border border-slate-200 dark:border-slate-800">
              <div className="text-[10px] uppercase font-bold text-slate-400">Índice de Refracción</div>
              <div className="font-bold text-xs text-emerald-500 mt-1">{recommendedIndex}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Reducción de peso y grosor perimetral
              </div>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-900 p-3 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Tratamiento Sugerido</div>
                <div className="font-bold text-xs text-cyan-400 mt-1">Blue Light + Antirreflejo</div>
              </div>
              <a
                href={`https://wa.me/${activeBranch.phone.replace(/[^0-9]/g, '')}?text=Hola!%20Tengo%20graduación%20de%20${sphereEstimator}D%20y%20quisiera%20cotizar%20cristales%20${recommendedMaterial}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-emerald-500 hover:bg-emerald-400 px-3 py-1.5 text-xs font-bold text-slate-950 flex items-center gap-1 shadow-sm"
              >
                <MessageCircle className="h-3 w-3" />
                <span>Cotizar</span>
              </a>
            </div>
          </div>
        </div>

        {/* Filter Toolbar: Categories, Brands, Shapes */}
        <div className="space-y-3">
          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-bold text-slate-400 shrink-0">Categoría:</span>
            {['ALL', 'Armazones', 'Sol', 'Cristales', 'Lentes de Contacto', 'Líquidos', 'Accesorios'].map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl px-3 py-1 text-xs font-semibold shrink-0 transition ${
                    isSelected
                      ? 'text-white shadow-sm'
                      : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                  }`}
                  style={isSelected ? { backgroundColor: storeColor.hex } : {}}
                >
                  {cat === 'ALL' ? 'Todos los Productos' : cat}
                </button>
              );
            })}
          </div>

          {/* Brands */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="font-bold text-slate-400 shrink-0">Marca:</span>
            {brands.map((b) => (
              <button
                key={b}
                onClick={() => setSelectedBrand(b)}
                className={`rounded-lg px-2.5 py-0.5 shrink-0 transition ${
                  selectedBrand === b
                    ? 'bg-slate-900 text-white font-bold border border-slate-700'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {b === 'ALL' ? 'Todas' : b}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product) => {
            const currentStock = product.stockByBranch[activeBranch.id] || 0;

            return (
              <div
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer hover:border-slate-700"
              >
                {/* Product Image */}
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-900">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Brand & Shape Badge */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1">
                    <span className="rounded-md bg-slate-950/80 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-white">
                      {product.brand}
                    </span>
                    {product.shape && (
                      <span className="rounded-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-1.5 py-0.5 text-[9px] font-medium text-slate-800 dark:text-slate-300">
                        {product.shape}
                      </span>
                    )}
                  </div>

                  {/* Branch stock status */}
                  <div className="absolute bottom-2 right-2">
                    {currentStock > 0 ? (
                      <span className="rounded-full bg-emerald-500/90 backdrop-blur-sm px-2 py-0.5 text-[10px] font-bold text-white shadow">
                        En stock {activeBranch.name.split(' ')[0]}
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-800/90 backdrop-blur-sm px-2 py-0.5 text-[10px] font-bold text-slate-300">
                        A pedido (48hs)
                      </span>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-rose-500 transition line-clamp-1">
                      {product.brand} {product.model}
                    </h3>
                    <div className="text-xs text-slate-500 line-clamp-1">{product.name}</div>
                    <div className="text-[11px] text-slate-400 mt-1">Color: {product.color}</div>

                    {product.measurements && (
                      <div className="text-[10px] font-mono text-slate-400 mt-1">
                        Calibre: {product.measurements.caliber}mm • Puente: {product.measurements.bridge}mm
                      </div>
                    )}
                    {product.contactLensSpecs && (
                      <div className="text-[10px] font-mono text-cyan-400 mt-1">
                        {product.contactLensSpecs.modality} • {product.contactLensSpecs.packSize}
                      </div>
                    )}
                    {product.crystalSpecs && (
                      <div className="text-[10px] text-emerald-400 mt-1">
                        {product.crystalSpecs.materialIndex} • {product.crystalSpecs.treatment}
                      </div>
                    )}
                    {product.accessorySpecs?.presentation && (
                      <div className="text-[10px] text-slate-400 mt-1">
                        {product.accessorySpecs.presentation}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-slate-400">Precio Lista</div>
                      <div className="font-mono text-base font-black text-slate-900 dark:text-white">
                        {formatCurrency(product.salePrice)}
                      </div>
                    </div>

                    <a
                      href={getWhatsAppProductLink(product)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-xl px-3 py-1.5 text-xs font-bold text-white flex items-center gap-1 shadow-md transition hover:opacity-90"
                      style={{ backgroundColor: storeColor.hex }}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Consultar</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm cursor-pointer"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl animate-in zoom-in-95 cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400">
                  {selectedProduct.brand} • {selectedProduct.category}
                </span>
                <h2 className="text-base font-bold text-slate-100">
                  {selectedProduct.brand} {selectedProduct.model}
                </h2>
              </div>
              <button
                onClick={() => setSelectedProduct(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedProduct.description}
                </p>
              </div>

              {selectedProduct.measurements && (
                <div className="rounded-xl bg-slate-950 p-3 border border-slate-800">
                  <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                    Medidas Técnicas del Armazón
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono">
                    <div>
                      <div className="text-[9px] text-slate-500">Calibre A</div>
                      <div className="font-bold text-slate-200">
                        {selectedProduct.measurements.caliber} mm
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-500">Puente B</div>
                      <div className="font-bold text-slate-200">
                        {selectedProduct.measurements.bridge} mm
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-500">Patilla</div>
                      <div className="font-bold text-slate-200">
                        {selectedProduct.measurements.temple} mm
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] text-slate-500">Diagonal</div>
                      <div className="font-bold text-slate-200">
                        {selectedProduct.measurements.diagonal} mm
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <div>
                  <div className="text-[10px] text-slate-400">Precio Final de Venta</div>
                  <div className="font-mono text-xl font-black text-slate-100">
                    {formatCurrency(selectedProduct.salePrice)}
                  </div>
                </div>

                <a
                  href={getWhatsAppProductLink(selectedProduct)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl px-4 py-2 text-xs font-bold text-white flex items-center gap-1.5 shadow-lg"
                  style={{ backgroundColor: storeColor.hex }}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Consultar Disponibilidad por WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
