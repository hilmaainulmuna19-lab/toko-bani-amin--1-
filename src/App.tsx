import { useState, useMemo, useEffect, useRef, FormEvent, ChangeEvent } from "react";
import { 
  ShoppingBasket, 
  Store, 
  LayoutDashboard, 
  Plus, 
  Minus, 
  Send, 
  Bot, 
  User, 
  CheckCircle2, 
  AlertCircle, 
  X,
  MessageSquare,
  ShoppingCart,
  Trash2,
  Search,
  Clock,
  Printer,
  TrendingUp,
  ReceiptText,
  Eye,
  EyeOff,
  Package,
  History,
  QrCode,
  Camera,
  Image as ImageIcon,
  Upload,
  Edit3,
  ShieldCheck,
  Lock,
  Shield,
  Moon,
  Sun
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// KONFIGURASI GLOBAL
const NOMOR_WHATSAPP_AYAH = "6281234567890";
const P_SALT = "MTIzNDU2"; // Obfuscated password ("123456")
const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23ccd6e0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z'/%3E%3Cpath d='m3.3 7 8.7 5 8.7-5'/%3E%3Cpath d='M12 22V12'/%3E%3C/svg%3E";

interface Variant {
  name: string;
  price: number;
  image?: string;
}

interface Product {
  id: number;
  name: string;
  category: string;
  image: string;
  stock: number;
  variants: Variant[];
}

interface CartItem {
  productId: number;
  variantName: string;
  quantity: number;
}

interface ChatMessage {
  id: string;
  role: "user" | "ai";
  text: string;
  timestamp: Date;
  isAutoNotification?: boolean;
}

interface Order {
  id: string;
  customerName: string;
  customerAddress: string;
  paymentMethod: "COD" | "Transfer";
  deliveryMethod: "Ambil" | "Ojek";
  items: {
    productName: string;
    variantName: string;
    quantity: number;
    price: number;
  }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  timestamp: Date;
}

interface AdminNotification {
  id: string;
  type: "TRANSACTION" | "SYSTEM";
  message: string;
  time: Date;
  isRead: boolean;
}

const INITIAL_PRODUCTS: Product[] = [
  { 
    id: 1, 
    name: "Mie Indomie Goreng", 
    category: "Mie", 
    image: "https://down-id.img.susercontent.com/file/id-11134207-7qul6-lje6hjlehalpce",
    stock: 50,
    variants: [
      { name: "Rendang", price: 3500, image: "https://down-id.img.susercontent.com/file/id-11134207-7r98v-lk8o4x87xk3o1e" },
      { name: "Soto", price: 3200, image: "https://images.tokopedia.net/img/cache/700/VqbcmM/2021/6/15/d72490fd-13d8-4f81-8b06-40742f1530e7.jpg" },
      { name: "Goreng Spesial", price: 3500, image: "https://down-id.img.susercontent.com/file/id-11134207-7qul6-lje6hjlehalpce" }
    ]
  },
  { 
    id: 2, 
    name: "Mie Sedaap", 
    category: "Mie", 
    image: "https://id-live-01.slatic.net/p/fb32ba82eda0520a963ac13162dbb6eb.png",
    stock: 40,
    variants: [
      { name: "Soto", price: 3200, image: "https://id-live-01.slatic.net/p/fb32ba82eda0520a963ac13162dbb6eb.png" },
      { name: "Eceran Kari", price: 3300, image: "https://down-id.img.susercontent.com/file/id-11134207-7qula-lk73ndm5m6m070" },
      { name: "Per Dus (Isi 40)", price: 115000, image: "https://images.tokopedia.net/img/cache/700/VqbcmM/2022/2/18/72e6b2c6-d446-4f3d-9f4a-814d9b4b0e3c.jpg" }
    ]
  },
  { 
    id: 3, 
    name: "Energen Sereal", 
    category: "Minuman", 
    image: "https://filebroker-cdn.lazada.co.id/kf/S62ccae879d384bf985bb1baf5b5471869.jpg",
    stock: 30,
    variants: [
      { name: "Rasa Coklat", price: 2500, image: "https://filebroker-cdn.lazada.co.id/kf/S62ccae879d384bf985bb1baf5b5471869.jpg" },
      { name: "Rasa Vanilla", price: 2500, image: "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//104/MTA-13783309/energen_energen_cokelat_-_renceng-_10_sachet_full01_ojc581sh.jpg" }
    ]
  },
  { 
    id: 4, 
    name: "Sabun Sunlight", 
    category: "Sabun", 
    image: "https://images.tokopedia.net/img/cache/700/VqbcmM/2022/11/7/86978a97-fc47-4558-9d19-c21584753a59.jpg.webp",
    stock: 20,
    variants: [
      { name: "Pouch 400ml", price: 12000, image: "https://images.tokopedia.net/img/cache/700/VqbcmM/2022/11/7/86978a97-fc47-4558-9d19-c21584753a59.jpg.webp" },
      { name: "Pouch 755ml", price: 18000, image: "https://down-id.img.susercontent.com/file/id-11134207-7qula-lk73ndm5m6m070" }
    ]
  },
  {
    id: 5,
    name: "Sabun Lifebuoy",
    category: "Sabun",
    image: "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/103/MTA-154847911/br-m036969-05204_lifebuoy-sabun-batang-100gr_full01-f4e4da9a.jpg",
    stock: 15,
    variants: [
      { name: "Merah Total", price: 5000, image: "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/catalog-image/103/MTA-154847911/br-m036969-05204_lifebuoy-sabun-batang-100gr_full01-f4e4da9a.jpg" },
      { name: "Biru Mild", price: 5000, image: "https://down-id.img.susercontent.com/file/id-11134207-7r98r-llu0k387xk3o0a" }
    ]
  },
  {
    id: 6,
    name: "Kopi Kapal Api",
    category: "Minuman",
    image: "https://bosara.sultraprov.go.id/asset/foto_produk/product-135-swalayan-20240403101024347.jpg",
    stock: 20,
    variants: [
      { name: "Mix (Renceng)", price: 15000, image: "https://bosara.sultraprov.go.id/asset/foto_produk/product-135-swalayan-20240403101024347.jpg" },
      { name: "Spesial (Jumbo)", price: 12000, image: "https://down-id.img.susercontent.com/file/id-11134207-7r98v-lk8o4x87xk3o1e" }
    ]
  },
  { 
    id: 7, 
    name: "Minyak Goreng", 
    category: "Pokok", 
    image: "https://down-id.img.susercontent.com/file/sg-11134201-23010-pqhdgoqmtulv16",
    stock: 25,
    variants: [
      { name: "Pouch 1L", price: 18000, image: "https://down-id.img.susercontent.com/file/sg-11134201-23010-pqhdgoqmtulv16" },
      { name: "Pouch 2L", price: 35000, image: "https://down-id.img.susercontent.com/file/id-11134207-7qul6-lje6hjlehalpce" }
    ]
  },
  { 
    id: 8, 
    name: "Gula Pasir Putih", 
    category: "Pokok", 
    image: "https://img.lazcdn.com/g/p/18e180f67ebe5b0b48a8f77ee1815c3c.png_720x720q80.png",
    stock: 60,
    variants: [
      { name: "1/4 kg", price: 4500, image: "https://img.lazcdn.com/g/p/18e180f67ebe5b0b48a8f77ee1815c3c.png_720x720q80.png" },
      { name: "1/2 kg", price: 9000, image: "https://img.lazcdn.com/g/p/18e180f67ebe5b0b48a8f77ee1815c3c.png_720x720q80.png" },
      { name: "1 kg", price: 18000, image: "https://img.lazcdn.com/g/p/18e180f67ebe5b0b48a8f77ee1815c3c.png_720x720q80.png" },
      { name: "Custom", price: 0, image: "https://img.lazcdn.com/g/p/18e180f67ebe5b0b48a8f77ee1815c3c.png_720x720q80.png" }
    ]
  },
  { 
    id: 9, 
    name: "Beras Kiloan", 
    category: "Pokok", 
    image: "https://static.republika.co.id/uploads/images/inpicture_slide/0.33545400-1517478315-830-556.jpeg",
    stock: 100,
    variants: [
      { name: "1/4 kg", price: 4000, image: "https://static.republika.co.id/uploads/images/inpicture_slide/0.33545400-1517478315-830-556.jpeg" },
      { name: "1/2 kg", price: 8000, image: "https://static.republika.co.id/uploads/images/inpicture_slide/0.33545400-1517478315-830-556.jpeg" },
      { name: "1 kg", price: 16000, image: "https://static.republika.co.id/uploads/images/inpicture_slide/0.33545400-1517478315-830-556.jpeg" },
      { name: "Custom", price: 0, image: "https://static.republika.co.id/uploads/images/inpicture_slide/0.33545400-1517478315-830-556.jpeg" }
    ]
  },
  {
    id: 10,
    name: "Masako Ayam/Sapi",
    category: "Bumbu",
    image: "https://img.lazcdn.com/g/ff/kf/S80d5dcb461a347038229ca5c66ea7be3H.jpg_720x720q80.jpg",
    stock: 100,
    variants: [
      { name: "1 Sachet", price: 500, image: "https://img.lazcdn.com/g/ff/kf/S80d5dcb461a347038229ca5c66ea7be3H.jpg_720x720q80.jpg" },
      { name: "1 Renceng", price: 5000, image: "https://down-id.img.susercontent.com/file/id-11134207-7r98r-llu0k387xk3o0a" }
    ]
  },
  {
    id: 11,
    name: "Sasa MSG",
    category: "Bumbu",
    image: "https://down-id.img.susercontent.com/file/id-11134207-7r98y-lr1g32y2gz7t92",
    stock: 50,
    variants: [
      { name: "Sachet Kecil", price: 1000, image: "https://down-id.img.susercontent.com/file/id-11134207-7r98y-lr1g32y2gz7t92" },
      { name: "Pouch 250g", price: 12000, image: "https://images.tokopedia.net/img/cache/700/VqbcmM/2021/6/15/d72490fd-13d8-4f81-8b06-40742f1530e7.jpg" }
    ]
  }
];

export default function App() {
  // --- STATE ---
  const [view, setView] = useState<"customer" | "admin">("customer");
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("toko_bani_amin_cart");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  
  // Theme management logic
  useEffect(() => {
    const savedTheme = localStorage.getItem("toko-theme") as "light" | "dark";
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("toko-theme", theme);
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [currentTime, setCurrentTime] = useState(new Date());

  // Notification State
  const [notification, setNotification] = useState<{ msg: string; type: "success" | "error" | "warning" } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Persistence: Save Cart
  useEffect(() => {
    localStorage.setItem("toko_bani_amin_cart", JSON.stringify(cart));
  }, [cart]);

  // Privacy Checkout State
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProductData, setNewProductData] = useState<Partial<Product>>({
    name: "",
    category: "Lainnya",
    stock: 0,
    variants: [{ name: "Standar", price: 0 }],
    image: ""
  });
  const [customerName, setCustomerName] = useState("");
  const updateCustomerName = (val: string) => {
    // Limit to 30 chars and sanitize symbols (< > " ' /)
    const sanitized = val.slice(0, 30).replace(/[<>"'/]/g, "");
    setCustomerName(sanitized);
  };
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "Transfer">("COD");
  const [deliveryMethod, setDeliveryMethod] = useState<"Ambil" | "Ojek">("Ambil");
  const [isRedirectingToWA, setIsRedirectingToWA] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);

  // Custom Quantities (kg) for weight-based items
  const [customQuantities, setCustomQuantities] = useState<Record<number, number>>({});

  // Admin Login State
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);

  // UI States
  const [selectedVariants, setSelectedVariants] = useState<Record<number, string>>(
    INITIAL_PRODUCTS.reduce((acc, p) => ({ ...acc, [p.id]: p.variants[0]?.name || "" }), {})
  );
  const [orders, setOrders] = useState<Order[]>([]);
  const [adminNotifications, setAdminNotifications] = useState<AdminNotification[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [lastUpdatedId, setLastUpdatedId] = useState<number | null>(null);
  const [selectedOrderForPrint, setSelectedOrderForPrint] = useState<Order | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- LOGIC: AUTO NOTIFICATION ---
  const outOfStockItems = useMemo(() => products.filter(p => p.stock === 0), [products]);

  useEffect(() => {
    if (outOfStockItems.length > 0) {
      const msgText = `⚠️ Waduh Ayah! Stok untuk barang berikut sudah habis total lho: ${outOfStockItems.map(p => `*${p.name}*`).join(", ")}. Jangan lupa kulakan lagi ya Pak! 🙏`;
      
      setChatMessages(prev => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg?.isAutoNotification && lastMsg.text === msgText) return prev;
        
        return [...prev, {
          id: `auto-${Date.now()}`,
          role: "ai",
          text: msgText,
          timestamp: new Date(),
          isAutoNotification: true
        }];
      });
    }
  }, [products]);

  // --- LOGIC: TIME & STATUS ---
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const storeStatus = useMemo(() => {
    const hour = currentTime.getHours();
    const min = currentTime.getMinutes();
    const totalMin = hour * 60 + min;

    // 03:30 - 13:00 (210 - 780 min)
    if (totalMin >= 210 && totalMin <= 780) {
      return { 
        code: "OPEN", 
        text: "🟢 Toko Buka (Pesanan Langsung Diantar Kurir Sekarang)", 
        color: "text-emerald-600 bg-emerald-50 border-emerald-100" 
      };
    } 
    // 13:01 - 18:59 (781 - 1139 min)
    else if (totalMin > 780 && totalMin < 1140) {
      return { 
        code: "BREAK", 
        text: "🟡 Jam Istirahat Sore (Tetap Menerima Pesanan)", 
        color: "text-amber-600 bg-amber-50 border-amber-100" 
      };
    } 
    // 19:00 - 03:29
    else {
      return { 
        code: "CLOSED", 
        text: "🔴 Toko Tutup Istirahat Malam (Orderan Siap Kirim Besok Subuh)", 
        color: "text-red-600 bg-red-50 border-red-100" 
      };
    }
  }, [currentTime]);

  // --- LOGIC: SEARCH & FILTER ---
  const categories = useMemo(() => {
    const cats = Array.from(new Set(products.map(p => p.category)));
    return ["Semua", ...cats];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const lowSearch = searchTerm.toLowerCase();
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(lowSearch) || 
                         p.variants.some(v => v.name.toLowerCase().includes(lowSearch));
      const matchCategory = selectedCategory === "Semua" || p.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  // --- LOGIC: CART ---
  const updateCart = (productId: number, variantName: string, delta: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === productId && item.variantName === variantName);
      const product = products.find(p => p.id === productId);
      if (!product) return prev;

      if (variantName === "Custom") {
        const mass = customQuantities[productId] || 0;
        if (mass <= 0) return prev;
        
        if (mass > product.stock) {
          setNotification({ msg: `Waduh maaf Pak/Bu, stok ${product.name} cuma ada ${product.stock} kg lagi!`, type: "warning" });
          return prev;
        }

        // Custom variant handled differently - it replaces or increments based on mass
        if (existing) {
          return prev.map(item => (item.productId === productId && item.variantName === variantName) ? { ...item, quantity: mass } : item);
        } else {
          return [...prev, { productId, variantName, quantity: mass }];
        }
      }

      if (existing) {
        const newQty = existing.quantity + delta;
        if (newQty <= 0) return prev.filter(item => !(item.productId === productId && item.variantName === variantName));
        
        if (newQty > product.stock) {
          setNotification({ msg: `Aduh! Stok ${product.name} cuma ada ${product.stock} lagi Pak/Bu.`, type: "warning" });
          return prev;
        }
        
        return prev.map(item => (item.productId === productId && item.variantName === variantName) ? { ...item, quantity: newQty } : item);
      } else {
        if (delta <= 0) return prev;
        if (1 > product.stock) {
          setNotification({ msg: `Waduh, stok ${product.name} sudah habis Pak/Bu!`, type: "warning" });
          return prev;
        }
        return [...prev, { productId, variantName, quantity: 1 }];
      }
    });
  };

  const totalCartPrice = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      if (item.variantName === "Custom") {
        const basePrice = product?.variants.find(v => v.name === "1 kg")?.price || 0;
        return sum + (basePrice * item.quantity);
      }
      const variant = product?.variants.find(v => v.name === item.variantName);
      return sum + (variant?.price || 0) * item.quantity;
    }, 0);
  }, [cart, products]);

  const currentDeliveryFee = useMemo(() => {
    if (deliveryMethod === "Ambil") return 0;
    return totalCartPrice >= 100000 ? 0 : 5000;
  }, [deliveryMethod, totalCartPrice]);

  const finalTotal = totalCartPrice + currentDeliveryFee;

  const handleClearCart = () => {
    if (window.confirm("Ayah/Ibu yakin mau kosongkan keranjang? Barang-barangnya nanti harus dipilih lagi lho!")) {
      setCart([]);
      setNotification({ msg: "Keranjang berhasil dikosongkan!", type: "success" });
    }
  };

  // --- HELPERS ---
  const getStockUnit = (category: string, productName?: string) => {
    if (productName?.toLowerCase().includes("beras")) return "kg";
    return "pcs";
  };

  // --- LOGIC: ADMIN ---
  const handleUpdateStock = (productId: number, amount: number) => {
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: amount } : p));
    setLastUpdatedId(productId);
    setTimeout(() => setLastUpdatedId(null), 1500);
  };

  const handleDeleteProduct = (id: number) => {
    if (confirm("Ayah yakin mau menghapus barang ini dari katalog?")) {
      setProducts(prev => prev.filter(p => p.id !== id));
      setNotification({ msg: "Barang sudah dihapus ya Ayah!", type: "success" });
    }
  };

  const handleSaveEdit = () => {
    if (!editingProduct) return;
    setProducts(prev => prev.map(p => p.id === editingProduct.id ? editingProduct : p));
    setEditingProduct(null);
    setNotification({ msg: "Data barang sudah diupdate ya Ayah! Mantap.", type: "success" });
  };

  const handleImageCapture = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProductData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddNewProduct = () => {
    if (!newProductData.name || !newProductData.variants || newProductData.variants.length === 0) {
      setNotification({ msg: "Nama dan varian harus diisi ya Ayah!", type: "warning" });
      return;
    }
    const newProduct: Product = {
      id: Math.max(...products.map(p => p.id), 0) + 1,
      name: newProductData.name,
      category: newProductData.category || "Lainnya",
      stock: newProductData.stock || 0,
      variants: newProductData.variants,
      image: newProductData.image || "https://cdn-icons-png.flaticon.com/512/3081/3081840.png"
    };
    setProducts(prev => [...prev, newProduct]);
    setIsAddProductModalOpen(false);
    setNotification({ msg: "Barang Baru Berhasil Ditambahkan ke Katalog!", type: "success" });
    setNewProductData({
      name: "",
      category: "Lainnya",
      stock: 0,
      variants: [{ name: "Standar", price: 0 }],
      image: ""
    });
  };

  const handleAdminLogin = (e: FormEvent) => {
    e.preventDefault();
    if (loginPassword === atob(P_SALT)) {
      setView("admin");
      setIsLoginModalOpen(false);
      setLoginPassword("");
    } else {
      alert("Aduh Pak, kuncinya salah. Khusus Admin Toko ya!");
    }
  };

  const lowStockItems = useMemo(() => {
    return products.filter(p => p.stock <= 5);
  }, [products]);

  const dashboardStats = useMemo(() => {
    const omset = orders.reduce((sum, o) => sum + o.total, 0);
    const untung = Math.round(omset * 0.15); // Simple 15% calculation
    return { omset, untung };
  }, [orders]);

  const printToken = (order: Order) => {
    setSelectedOrderForPrint(order);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  // --- LOGIC: AI ASSISTANT ---
  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const msg: ChatMessage = { id: Date.now().toString(), role: "user", text: inputValue, timestamp: new Date() };
    setChatMessages(prev => [...prev, msg]);
    processAICommand(inputValue);
    setInputValue("");
  };

  const processAICommand = (text: string) => {
    const lower = text.toLowerCase();
    
    // Help identify stock/existence questions for customers
    if (view === "customer") {
      const isAskingStock = /(stok|ada|jual|punya|cari|mie|beras|minyak|sabun|masako|sasa|tersedia)/.test(lower);
      
      if (isAskingStock) {
        // Find product mentioned
        const searchTerms = lower.replace(/(stok|ada|jual|punya|cari|berapa|harga|ya|permisi|halo|mau)/g, "").trim();
        const found = findProductFuzzy(searchTerms || lower);
        
        if (found) {
          const variantsList = found.variants.map(v => `${v.name} (Rp${v.price.toLocaleString("id-ID")})`).join(", ");
          const stockStatus = found.stock > 0 ? `Stok masih ada sekitar ${found.stock} pcs.` : "Duh, sayangnya stok lagi habis nih Kak.";
          
          setTimeout(() => {
            setChatMessages(prev => [...prev, {
              id: Date.now().toString(),
              role: "ai",
              text: `Halo Kak! Untuk ${found.name}, kita ${found.stock > 0 ? "punya" : "lagi kosong"}. ${stockStatus}\n\nVariannya ada: ${variantsList}.\n\nKakak mau pesan? Bisa langsung tambah ke keranjang atau mau saya hubungkan ke WhatsApp Penjual?`,
              timestamp: new Date()
            }]);
          }, 600);
          return;
        }
      }

      // Default for customer if no product info or they want more help
      const waMsg = `Halo Penjual, saya mau tanya: ${text}`;
      setTimeout(() => {
        setChatMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: "ai",
          text: "Siap Kak! Saya hubungkan ke WhatsApp Penjual ya, supaya bisa tanya-tanya langsung atau nego. Sebentar...",
          timestamp: new Date()
        }]);
        setTimeout(() => {
          window.open(`https://wa.me/${NOMOR_WHATSAPP_AYAH}?text=${encodeURIComponent(waMsg)}`, "_blank");
        }, 1500);
      }, 500);
      return;
    }

    let reply = "";
    // Admin View Logic follows...
    
    // Helper: Simple fuzzy match to prevent duplicates & handle typos
    function findProductFuzzy(search: string) {
      const items = products.map(p => {
        const name = p.name.toLowerCase();
        let score = 0;
        // Direct include
        if (name.includes(search)) score += 10;
        if (search.includes(name)) score += 8;
        // Sub-word match
        const searchWords = search.split(/\s+/);
        const nameWords = name.split(/\s+/);
        searchWords.forEach(sw => {
          if (sw.length > 2 && nameWords.some(nw => nw.includes(sw) || sw.includes(nw))) score += 5;
        });
        return { product: p, score };
      }).filter(item => item.score > 0).sort((a, b) => b.score - a.score);
      
      return items.length > 0 && items[0].score >= 5 ? items[0].product : null;
    };

    // identify intent first
    const isUpdateCommand = /(ganti|ubah|update|set|tambah|buat|namain|rename)/.test(lower);
    const isDeleteCommand = /(hapus|hilangkan|buang|jangan dijual|tidak ngejual|enggak jual)/.test(lower);
    
    // Pattern detectors
    const stokMatch = lower.match(/(?:ganti|ubah|set|update|stok)?\s*stok\s+(.+?)\s+(?:jadi|ke|=|adalah)?\s*(\d+)/) ||
                      lower.match(/(.+?)\s+stok\s+(?:jadi|ke|=|adalah)?\s*(\d+)/);
    
    // Helper: Identify ambiguous variant names (e.g. "Soto" is in Indomie and Mie Sedap)
    const checkVariantAmbiguity = (search: string) => {
      const matchingProducts: Product[] = [];
      products.forEach(p => {
        if (p.variants.some(v => v.name.toLowerCase() === search.toLowerCase())) {
          matchingProducts.push(p);
        }
      });
      return matchingProducts;
    };

    // If only a variant or common name is mentioned (like "Soto")
    const words = lower.split(/\s+/);
    for (const word of words) {
      if (word.length < 3) continue;
      const ambiguous = checkVariantAmbiguity(word);
      if (ambiguous.length > 1 && !products.some(p => lower.includes(p.name.toLowerCase())) && !isDeleteCommand) {
        reply = `Aduh Ayah, varian "${word}" ada di beberapa barang nih (seperti: ${ambiguous.map(a => a.name).join(", ")}). Ayah maksud yang mana? Tolong sebutkan nama produknya ya Pak biar saya nggak salah update! 🙏`;
        break;
      }
    }

    // 1. Try to handle DELETE command first
    if (reply) {
       // Ambiguity handled above
    } else if (isDeleteCommand) {
      // Pattern: "hapus kategori [kategori]"
      const catMatch = lower.match(/(?:hapus|hilangkan|buang|jangan dijual)\s+(?:semua|kategori)\s*(.+)/);
      if (catMatch) {
         const catName = catMatch[1].trim();
         const initialCount = products.length;
         setProducts(prev => prev.filter(p => !p.category.toLowerCase().includes(catName.toLowerCase())));
         if (products.some(p => p.category.toLowerCase().includes(catName.toLowerCase()))) {
           reply = `Siaap Ayah! Semua produk di kategori *${catName}* sudah saya hapus ya Pak. Sekarang katalog lebih rapi!`;
         } else {
           reply = `Aduh Ayah, saya cari kategori "${catName}" kok nggak ada ya? Coba cek lagi nama kategorinya ya Pak.`;
         }
      } else {
        // Pattern: "hapus [produk] [varian]" or "hapus [produk]"
        // We find the product first
        let targetP = findProductFuzzy(lower.replace(/(hapus|hilangkan|buang|jangan dijual|gak jual|nggak jual|tidak ngejual|enggak jual|lagi)/g, "").trim());
        
        if (targetP) {
          // Check if a variant is mentioned
          const variantToRemove = targetP.variants.find(v => lower.includes(v.name.toLowerCase()));
          
          if (variantToRemove && targetP.variants.length > 1) {
            setProducts(prev => prev.map(p => {
              if (p.id === targetP?.id) {
                return { ...p, variants: p.variants.filter(v => v.name !== variantToRemove.name) };
              }
              return p;
            }));
            reply = `Siap Ayah! Varian *${variantToRemove.name}* untuk produk *${targetP.name}* sudah saya hapus. Sekarang tinggal varian lainnya yang tersedia ya Pak!`;
          } else {
            // Remove entire product
            setProducts(prev => prev.filter(p => p.id !== targetP?.id));
            reply = `Oke Ayah, produk *${targetP.name}* sudah resmi saya hilangkan dari katalog ya. Beres Pak!`;
          }
        } else {
          reply = `Aduh Ayah, barang yang mau dihapus nggak ketemu nih. Coba sebutkan nama barangnya yang jelas ya Pak? 🙏`;
        }
      }
    }
    // 2. Try to handle RENAME command
    else if (lower.includes("ganti nama") || lower.includes("ubah nama") || lower.includes("namain")) {
      const renameMatch = lower.match(/(?:ganti|ubah|namain)\s+(?:nama)?\s*(?:produk|barang)?\s*(.+?)\s+(?:jadi|ke|=|menjadi)\s*(.+)/) ||
                         lower.match(/(?:ganti|ubah|namain)\s+(?:nama)?\s*(?:produk|barang)?\s*(.+?)\s+(?:menjadi|ke)\s*(.+)/);
      
      if (renameMatch) {
        const oldIdent = renameMatch[1].trim();
        const newName = renameMatch[2].trim().split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
        
        // Case: Rename Variant "ganti nama varian [produk] [lama] jadi [baru]"
        if (lower.includes("varian") || lower.includes("rasa")) {
           // We need to find the product first
           const productForVariantRename = findProductFuzzy(oldIdent);
           if (productForVariantRename) {
              // Now find the variant within that identifier text
              const vToRename = productForVariantRename.variants.find(v => oldIdent.includes(v.name.toLowerCase()));
              if (vToRename) {
                setProducts(prev => prev.map(p => {
                  if (p.id === productForVariantRename.id) {
                    return { ...p, variants: p.variants.map(v => v.name === vToRename.name ? { ...v, name: newName } : v) };
                  }
                  return p;
                }));
                reply = `Siap Ayah! Nama varian *${vToRename.name}* di produk *${productForVariantRename.name}* sudah saya ganti jadi *${newName}* ya Pak. Mantap!`;
              } else {
                reply = `Ayah mau ganti nama varian apa di *${productForVariantRename.name}*? Tolong sebutkan nama varian lamanya juga ya Pak.`;
              }
           } else {
             reply = `Produknya nggak ketemu nih Ayah buat ganti nama varian. Pakai nama yang jelas ya Pak!`;
           }
        } else {
          // Case: Rename Product
          const pToRename = findProductFuzzy(oldIdent);
          if (pToRename) {
            setProducts(prev => prev.map(p => p.id === pToRename.id ? { ...p, name: newName } : p));
            reply = `Beres Ayah! Produk *${pToRename.name}* sekarang sudah resmi berubah nama jadi *${newName}* ya Pak. Sudah update di semua layar!`;
          } else {
            reply = `Aduh Pak, barang yang mau diganti namanya nggak saya temukan. Coba cek lagi ya Ayah!`;
          }
        }
      } else {
        reply = `Ayah mau ganti nama apa? Ketik: "ganti nama [Lama] jadi [Baru]" ya Pak!`;
      }
    }
    // 3. Try to handle STOK command
    else if (stokMatch) {
      const productName = stokMatch[1].trim();
      const amount = parseInt(stokMatch[2]);
      const product = findProductFuzzy(productName);

      if (product) {
        handleUpdateStock(product.id, amount);
        reply = `Siap, Ayah! Stok *${product.name}* sudah saya update jadi **${amount}** ya. Data di tabel monitor sudah berubah otomatis!`;
      } else {
        reply = `Aduh Ayah, saya cari produk dengan nama "${productName}" kok nggak ada ya? Apa mungkin salah ketik? Kalau itu barang baru, Ayah bisa ketik: "tambah ${productName} [Varian] [Harga]" ya Pak!`;
      }
    } 
    // 2. Try to handle PRICE/VARIANT command
    else {
      let targetProduct: Product | undefined;
      let remainingText = lower;

      // Try fuzzy match for known products
      for (const p of products) {
        if (lower.includes(p.name.toLowerCase())) {
          targetProduct = p;
          const regex = new RegExp(`${p.name.toLowerCase()}\\s*(.*)`);
          const match = lower.match(regex);
          if (match) remainingText = match[1].trim();
          break;
        }
      }

      // If not found by direct include, try fuzzy search in leading text
      if (!targetProduct) {
        const firstTwoWords = lower.split(/\s+/).slice(0, 3).join(" ");
        const fuzzyP = findProductFuzzy(firstTwoWords);
        if (fuzzyP) {
          targetProduct = fuzzyP;
          remainingText = lower.replace(fuzzyP.name.toLowerCase(), "").trim();
        }
      }

      if (targetProduct) {
        const newVariants: Variant[] = [];
        const parts = remainingText.split(/\s+/);
        
        for (let i = 0; i < parts.length - 1; i++) {
          const possiblePrice = parseInt(parts[i+1].replace(/\D/g, ""));
          if (!isNaN(possiblePrice) && possiblePrice > 100) {
            const vName = parts[i].charAt(0).toUpperCase() + parts[i].slice(1);
            newVariants.push({ name: vName, price: possiblePrice });
            i++;
          }
        }

        if (newVariants.length > 0) {
          setProducts(prev => prev.map(p => {
            if (p.id === targetProduct?.id) {
              const updatedVs = [...p.variants];
              newVariants.forEach(nv => {
                const vIdx = updatedVs.findIndex(v => v.name.toLowerCase() === nv.name.toLowerCase());
                if (vIdx !== -1) updatedVs[vIdx].price = nv.price;
                else updatedVs.push(nv);
              });
              return { ...p, variants: updatedVs };
            }
            return p;
          }));
          setLastUpdatedId(targetProduct.id);
          setTimeout(() => setLastUpdatedId(null), 1500);
          reply = `Siap, Ayah! Harga terbaru untuk *${targetProduct.name}* sudah saya perbarui. Sekarang: ${newVariants.map(v => `${v.name} (Rp${v.price.toLocaleString("id-ID")})`).join(", ")}. Sudah aktif di katalog pembeli!`;
        } else {
          reply = `Ayah, saya ketemu barangnya (*${targetProduct.name}*), tapi saya bingung harganya berapa. Bisa ketik nama varian terus harganya ya Pak? Contoh: "${targetProduct.name} eceran 3000".`;
        }
      } 
      else if (isUpdateCommand) {
        // Pattern: "tambah jenis [kategori] produk [nama] varian [v1] harga [h1] ..."
        const addCategoryMatch = lower.match(/(?:tambah|buat|daftarkan)\s+(?:jenis|kategori)\s*(.+?)\s+(?:produk|barang)\s*(.+?)\s+(?:varian|variant|opsi|harga)?\s*(.+)/);
        
        if (addCategoryMatch) {
          const categoryName = addCategoryMatch[1].trim().split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
          const productSpec = addCategoryMatch[2].trim();
          const variantsSpec = addCategoryMatch[3].trim();
          
          const newVariants: Variant[] = [];
          const parts = variantsSpec.split(/\s+/);
          for (let i = 0; i < parts.length - 1; i++) {
            const priceValue = parseInt(parts[i+1].replace(/\D/g, ""));
            if (!isNaN(priceValue) && priceValue > 100) {
              newVariants.push({ name: parts[i].charAt(0).toUpperCase() + parts[i].slice(1), price: priceValue });
              i++;
            }
          }

          if (newVariants.length > 0) {
            const newProd: Product = {
              id: Date.now(),
              name: productSpec.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
              category: categoryName,
              image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80",
              stock: 20,
              variants: newVariants
            };
            setProducts(prev => [...prev, newProd]);
            reply = `Alhamdulillah Pak! Kategori baru *${categoryName}* sudah saya buatkan, dan produk *${newProd.name}* dengan varian ${newVariants.map(v => `${v.name} (Rp${v.price.toLocaleString("id-ID")})`).join(", ")} sudah resmi masuk katalog!`;
          } else {
            reply = `Ayah mau tambah kategori "${categoryName}" dan produk "${productSpec}" ya? Tolong tulis harganya juga Pak, biar saya nggak bingung. Contoh: "tambah kategori ${categoryName} produk ${productSpec} harga 5000"`;
          }
        }
        else {
          const addMatch = lower.match(/(?:tambah|buat|input|daftarkan)\s+(?:produk|barang|item)?\s*(.+?)\s+(?:varian|variant|opsi|harga)?\s*(.+)/);
          
          if (addMatch) {
            const newName = addMatch[1].trim();
            // Check if it already exists fuzzy
            const exists = findProductFuzzy(newName);
            if (exists) {
              reply = `Waduh Ayah, sepertinya "${exists.name}" sudah ada di toko. Kalau mau ganti harga, langsung saja ketik: "${exists.name} sachet 3000" ya Pak!`;
            } else {
              const spec = addMatch[2].trim();
              const newVariants: Variant[] = [];
              
              const parts = spec.split(/\s+/);
              for (let i = 0; i < parts.length - 1; i++) {
                const priceValue = parseInt(parts[i+1].replace(/\D/g, ""));
                if (!isNaN(priceValue) && priceValue > 100) {
                  newVariants.push({ name: parts[i].charAt(0).toUpperCase() + parts[i].slice(1), price: priceValue });
                  i++;
                }
              }

              if (newVariants.length > 0) {
                const newProd: Product = {
                  id: Date.now(),
                  name: newName.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
                  category: "Sembako",
                  image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80",
                  stock: 20,
                  variants: newVariants
                };
                setProducts(prev => [...prev, newProd]);
                reply = `Alhamdulillah Pak, barang baru *${newProd.name}* sudah saya daftarkan dengan varian ${newVariants.map(v => v.name).join(", ")}. Sudah muncul di halaman depan ya Ayah!`;
              } else {
                reply = `Ayah mau tambah produk "${newName}" ya? Tapi tolong tulis varian dan harganya juga biar jelas Pak. Contoh: "tambah ${newName} sachet 2500".`;
              }
            }
          } else {
            reply = "Maaf Ayah, saya agak bingung perintahnya. 🙏\n\nTips:\n- Ganti stok: 'stok [Nama] [Jumlah]'\n- Ganti harga: '[Nama] [Varian] [Harga]'\n- Tambah kategori & barang: 'tambah kategori [Kategori] produk [Nama] harganya [Harga]'\n- Tambah barang saja: 'tambah [Nama] [Varian] [Harga]'";
          }
        }
      } 
      else {
        const genericWord = lower.split(/\s+/).pop() || "";
        const found = findProductFuzzy(genericWord);
        
        if (found) {
          reply = `Saya menemukan produk "${found.name}". Apakah Ayah ingin mengubah stok atau harganya? Coba katakan "ganti stok ${found.name} jadi 50" ya Bah!`;
        } else {
          const cleanMessage = text.replace(/[?!.]/g, "");
          reply = `Aduh Ayah, saya bingung dengan perintah "${cleanMessage}". Saya tidak dapat menemukan produk tersebut. Apakah Ayah ingin menambahkannya? Atau mungkin Ayah bisa sebutkan nama produknya lebih jelas ya Pak! 🙏`;
        }
      }
    }

    setTimeout(() => {
      setChatMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "ai",
        text: reply,
        timestamp: new Date()
      }]);
    }, 800);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // --- LOGIC: CHECKOUT ---
  const handleFinalSend = () => {
    if (!customerName || !customerAddress) {
      alert("Isi nama dan alamat dulu Pak/Bu, biar Ayah antar ke rumah yang benar!");
      return;
    }

    // FINAL BULLETPROOF STOCK CHECK
    for (const item of cart) {
      const p = products.find(pr => pr.id === item.productId);
      if (p && item.quantity > p.stock) {
        setNotification({ 
          msg: `Waduh Maaf Pak/Bu! Maunya beli ${item.quantity} ${p.name}, tapi stok Ayah tinggal ${p.stock} lagi nih. Diatur lagi ya keranjangnya! 🙏`, 
          type: "warning" 
        });
        return;
      }
    }

    const cartText = cart.map(item => {
      const p = products.find(pr => pr.id === item.productId);
      const isCustom = item.variantName === "Custom";
      const v = p?.variants.find(va => va.name === (isCustom ? "1 kg" : item.variantName));
      const price = isCustom ? (v?.price || 0) * item.quantity : (v?.price || 0) * item.quantity;
      return `- *${p?.name}* ${isCustom ? `(${item.quantity} kg)` : `(${item.variantName})`} x${isCustom ? "1" : item.quantity}: Rp${price.toLocaleString("id-ID")}`;
    }).join("\n");

    const timeWarning = storeStatus.code === "CLOSED" ? "*[PESANAN DISIAPKAN BESOK PAGI]*\n\n" : "";
    const paymentText = paymentMethod === "COD" ? "Bayar Tunai di Rumah (COD)" : "Transfer QRIS / BRImo";
    const deliveryText = deliveryMethod === "Ambil" ? "Ambil Sendiri ke Toko" : "Kirim via Ojek Langganan (Ongkir Bayar di Tempat)";
    const shippingText = deliveryMethod === "Ambil" ? "Rp0 (Ambil Sendiri)" : (totalCartPrice >= 100000 ? "GRATIS! (Promo)" : "Ojek (Ongkir Bayar di Tempat)");

    const deliveryFee = deliveryMethod === "Ambil" ? 0 : (totalCartPrice >= 100000 ? 0 : 5000);
    const finalTotal = totalCartPrice + deliveryFee;

    const waMsg = `${timeWarning}🏪 *PESANAN BARU - TOKO BANI AMIN*
===============================
*👤 Pembeli :* ${customerName}
*🏠 Alamat  :* ${customerAddress}
*🚚 Metode  :* ${deliveryText}
*💳 Bayar   :* ${paymentText}
===============================

*🛒 DAFTAR BELANJA:*
${cartText}

===============================
*💵 Total Belanja :* Rp${totalCartPrice.toLocaleString("id-ID")}
*🚚 Ongkir        :* ${shippingText}
-------------------------------
*💰 TOTAL AKHIR   : Rp${finalTotal.toLocaleString("id-ID")}*
===============================

Mohon segera disiapkan ya Ayah/Ibu. Syukron! 🙏✨`;

    // Record order for Admin
    const newOrder: Order = {
      id: `TRX-${Date.now()}`,
      customerName,
      customerAddress,
      paymentMethod,
      deliveryMethod,
      items: cart.map(i => {
        const p = products.find(pr => pr.id === i.productId);
        const v = (i.variantName === "Custom" ? p?.variants.find(va => va.name === "1 kg") : p?.variants.find(va => va.name === i.variantName));
        return { 
          productName: p?.name || "", 
          variantName: i.variantName, 
          quantity: i.quantity, 
          price: v?.price || 0 
        };
      }),
      subtotal: totalCartPrice,
      deliveryFee: deliveryFee,
      total: finalTotal,
      timestamp: new Date()
    };
    setOrders(prev => [newOrder, ...prev]);

    // Admin Notification
    const newAdminNotif: AdminNotification = {
      id: `NOTIF-${Date.now()}`,
      type: "TRANSACTION",
      message: `🔔 Pesanan Baru dari ${customerName} seharga Rp${finalTotal.toLocaleString("id-ID")}`,
      time: new Date(),
      isRead: false
    };
    setAdminNotifications(prev => [newAdminNotif, ...prev]);

    setIsRedirectingToWA(true);
    
    setTimeout(() => {
      window.open(`https://wa.me/${NOMOR_WHATSAPP_AYAH}?text=${encodeURIComponent(waMsg)}`, "_blank");
      setCart([]);
      setIsCheckoutModalOpen(false);
      setCustomerName("");
      setCustomerAddress("");
      setIsRedirectingToWA(false);
    }, 1500);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans selection:bg-brand-primary/10 selection:text-brand-primary ${theme === "dark" ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      {/* Top Navigation */}
      <nav className={`sticky top-0 z-[60] border-b px-4 py-3 md:py-6 no-print transition-colors ${theme === "dark" ? "bg-slate-900/90 border-slate-800 backdrop-blur-xl" : "bg-white/90 border-slate-100 backdrop-blur-xl"}`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-12 md:h-12 bg-brand-primary rounded-[12px] md:rounded-[16px] flex items-center justify-center text-white shadow-lg shadow-brand-primary/20 rotate-1 md:rotate-3 transition-transform hover:rotate-0">
              <Store className="w-4 h-4 md:w-6 md:h-6" />
            </div>
            <h1 className="store-title text-xl md:text-3xl text-brand-primary tracking-tight">TOKO BANI AMIN</h1>
          </div>

          <div className={`flex w-full md:w-auto p-1 rounded-[16px] md:rounded-[20px] border transition-colors ${theme === "dark" ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-200/50"}`}>
            <button 
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className={`flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-xl transition-all ${theme === "dark" ? "bg-slate-700 text-yellow-400 hover:bg-slate-600" : "bg-white text-slate-600 hover:bg-slate-50 shadow-sm"}`}
              title="Ganti Tema"
            >
              {theme === "light" ? <Moon className="w-4 h-4 md:w-5 md:h-5" /> : <Sun className="w-4 h-4 md:w-5 md:h-5" />}
            </button>
            <button 
              onClick={() => setView("customer")}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 md:py-2.5 rounded-[12px] md:rounded-[14px] text-[10px] md:text-sm font-black uppercase tracking-widest md:tracking-normal transition-all ${view === "customer" ? "bg-white text-brand-primary shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <ShoppingCart className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span>Katalog</span>
            </button>
            <button 
              onClick={() => {
                if (view === "admin") setView("customer");
                else setIsLoginModalOpen(true);
              }}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 md:py-2.5 rounded-[12px] md:rounded-[14px] text-[10px] md:text-sm font-black uppercase tracking-widest md:tracking-normal transition-all ${view === "admin" ? "bg-white text-brand-primary shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <LayoutDashboard className="w-3.5 h-3.5 md:w-4 md:h-4" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence mode="wait">
        {view === "customer" ? (
          <motion.main 
            key="customer-view"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-7xl mx-auto px-4 py-8 md:py-16 no-print"
          >
            {/* Hero Section */}
            <header className="mb-16 entry-animation">
              <div className="banner-decoration mb-12 text-center">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-4"
                >
                  <div className={`status-badge mx-auto border bg-white/10 border-white/20 text-white mb-4`}>
                    <Clock className="w-4 h-4" />
                    {storeStatus.text}
                  </div>
                  <h2 className="store-title text-5xl md:text-8xl leading-none">
                    Toko <span className="gold-accent">Bani Amin</span>
                  </h2>
                  <p className="text-xl md:text-2xl font-display font-medium opacity-90 italic">
                    🛒 Siap Pesan, Siap Ambil / Kirim via Ojek*
                  </p>
                  <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest opacity-60 mt-6 border-t border-white/10 pt-4 max-w-lg mx-auto">
                    *Syarat & Ketentuan: Pesanan bisa diambil sendiri ke toko atau dikirim via Ojek (Ongkir ojek ditanggung oleh pembeli ya Bu/Pak/Teh/Kang!)
                  </p>
                </motion.div>
              </div>
            </header>

            {/* Global Search Bar */}
            <div className="search-input-container">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                <Search className="w-5 h-5" />
              </div>
              <input 
                type="text" 
                placeholder="🔍 Cari sembako (misal: Beras, Minyak, Mie)..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide no-print">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all border-2 flex-shrink-0 ${selectedCategory === cat ? "bg-brand-primary text-white border-brand-primary shadow-lg shadow-brand-primary/20" : "bg-white text-slate-400 border-slate-100 hover:border-brand-primary/30"}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Product Catalog */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-8">
              {filteredProducts.map(product => {
                const currentVName = selectedVariants[product.id] || product.variants[0]?.name;
                const currentV = product.variants.find(v => v.name === currentVName) || product.variants[0];
                const cartQty = cart.find(i => i.productId === product.id && i.variantName === currentVName)?.quantity || 0;

                return (
                  <motion.div 
                    layout
                    key={product.id}
                    className="product-card group relative flex flex-col h-full bg-white rounded-[24px] md:rounded-[32px] border border-slate-100 shadow-sm overflow-hidden"
                  >
                    <div className={`${theme === "dark" ? "bg-slate-900" : "bg-slate-50"} aspect-square p-3 md:p-8 flex flex-col items-center justify-center relative overflow-hidden`}>
                      <img 
                        src={currentV.image || product.image} 
                        alt={product.name} 
                        loading="lazy"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = FALLBACK_IMAGE; 
                          target.className = target.className + " opacity-50 grayscale";
                        }}
                        className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500 drop-shadow-md"
                      />
                      {product.stock === 0 && (
                        <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] flex items-center justify-center z-20">
                          <span className="bg-red-500 text-white px-3 py-1.5 md:px-5 md:py-2 rounded-xl font-black text-[8px] md:text-xs uppercase tracking-widest shadow-lg -rotate-2">STOK HABIS</span>
                        </div>
                      )}
                      {product.stock <= 5 && product.stock > 0 && (
                        <div className="absolute top-2 left-2 md:top-4 md:left-4 bg-brand-accent text-white text-[7px] md:text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-widest shadow-lg animate-pulse z-10">
                          Menipis!
                        </div>
                      )}
                    </div>
                    
                    <div className={`p-3 md:p-7 flex flex-col flex-1 gap-2 md:gap-4 ${theme === "dark" ? "bg-slate-900 border-t border-slate-800" : "bg-white"}`}>
                      <div className="flex-1 min-w-0">
                        <span className="text-[7px] md:text-[9px] font-black uppercase tracking-[0.15em] text-brand-primary/50 mb-1 block truncate">
                          {product.category}
                        </span>
                        <h3 className={`font-black text-sm md:text-xl leading-tight line-clamp-2 min-h-[2.5rem] md:min-h-0 ${theme === "dark" ? "text-slate-100" : "text-slate-800"}`}>
                          {product.name}
                        </h3>
                        
                        {/* Variants Bubble Selection */}
                        <div className="flex flex-wrap gap-1 md:gap-1.5 mt-2 md:mt-3">
                          {product.variants.map(v => {
                            const isKiloan = v.name.toLowerCase().includes("kg");
                            return (
                              <button 
                                key={v.name}
                                onClick={() => setSelectedVariants(prev => ({ ...prev, [product.id]: v.name }))}
                                className={`px-2 py-1 md:px-3 md:py-1.5 rounded-lg md:rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-tight transition-all border ${currentVName === v.name ? "bg-brand-primary text-white border-brand-primary shadow-lg shadow-brand-primary/20" : (theme === "dark" ? "bg-slate-800 text-slate-400 border-slate-700 font-bold" : "bg-white text-slate-400 border-slate-100 hover:border-brand-primary/30")}`}
                              >
                                <span className={isKiloan ? "text-[7px] md:text-[8px] normal-case" : ""}>{v.name}</span>
                              </button>
                            );
                          })}
                        </div>

                        {currentVName === "Custom" && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="mt-4 p-4 bg-brand-light/30 rounded-2xl border border-brand-primary/10 space-y-2"
                          >
                            <label className="text-[10px] font-black text-brand-primary uppercase tracking-widest block ml-1">Berapa Kilo (kg)?</label>
                            <div className="relative">
                              <input 
                                type="text" 
                                placeholder="Misal: 1.5 atau 2"
                                value={customQuantities[product.id] || ""}
                                onChange={(e) => {
                                  const val = e.target.value.replace(/,/g, ".").replace(/[^\d.]/g, "");
                                  const parts = val.split(".");
                                  const cleanVal = parts[0] + (parts.length > 1 ? "." + parts.slice(1).join("") : "");
                                  setCustomQuantities(prev => ({ ...prev, [product.id]: parseFloat(cleanVal) || 0 }));
                                }}
                                className="w-full bg-white border border-slate-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-4 focus:ring-brand-primary/10 font-black text-brand-primary transition-all"
                              />
                              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400 uppercase">KG</span>
                            </div>
                            {customQuantities[product.id] > 0 && (
                              <button 
                                onClick={() => updateCart(product.id, "Custom", 1)}
                                className="w-full bg-brand-primary text-white text-[10px] font-black py-2 rounded-xl uppercase tracking-widest shadow-lg shadow-brand-primary/10 hover:scale-[1.02] active:scale-95 transition-all"
                              >
                                Masukkan ke Keranjang
                              </button>
                            )}
                          </motion.div>
                        )}

                        <div className="flex items-baseline gap-1 mt-2 md:mt-4">
                          <span className="text-[10px] md:text-sm font-bold text-brand-primary/60">Rp</span>
                          <span className="text-lg md:text-2xl font-black text-brand-primary">
                            {currentVName === "Custom" 
                              ? ((product.variants.find(v => v.name === "1 kg")?.price || 0) * (customQuantities[product.id] || 0)).toLocaleString("id-ID")
                              : currentV?.price.toLocaleString("id-ID")
                            }
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2 md:gap-4 pt-1 md:pt-2">
                        {currentVName !== "Custom" ? (
                          <div className="control-capsule justify-between">
                            <button 
                              disabled={cartQty === 0}
                              onClick={() => updateCart(product.id, currentVName, -1)}
                              className="parent-friendly-btn w-9 h-9 md:w-12 md:h-12 disabled:opacity-30"
                            >
                              <Minus className="w-4 h-4 md:w-5 md:h-5 stroke-[3px]" />
                            </button>
                            <span className="w-8 md:w-10 text-center font-black text-sm md:text-lg text-slate-800">{cartQty}</span>
                            <button 
                              disabled={product.stock <= cartQty}
                              onClick={() => updateCart(product.id, currentVName, 1)}
                              className="parent-friendly-btn w-9 h-9 md:w-12 md:h-12 disabled:opacity-30"
                            >
                              <Plus className="w-4 h-4 md:w-5 md:h-5 stroke-[3px]" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 md:px-4 md:py-2 rounded-full border border-emerald-100">
                            <Package className="w-3 h-3 md:w-4 md:h-4 text-emerald-600" />
                            <span className="text-[8px] md:text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                              {cart.find(i => i.productId === product.id && i.variantName === "Custom") ? "Timbang" : "Bebas Kiloan"}
                            </span>
                          </div>
                        )}
                        <div className="text-left md:text-right flex md:block items-center gap-2">
                          <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">Sisa</p>
                          <p className={`text-[10px] md:text-xs font-black ${product.stock <= 5 ? "text-red-500" : "text-slate-600"}`}>{product.stock} {getStockUnit(product.category, product.name)}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Sticky Cart Bar */}
            <AnimatePresence>
              {cart.length > 0 && (
                <motion.div 
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 100, opacity: 0 }}
                  className="fixed bottom-0 left-0 right-0 md:bottom-6 md:left-auto md:right-8 md:w-[400px] z-[70] no-print"
                >
                  <div className="bg-white/80 backdrop-blur-xl md:rounded-[32px] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] md:shadow-2xl border-t md:border border-slate-100 overflow-hidden">
                    <div className="p-4 md:p-5 flex items-center justify-between border-b border-slate-50 bg-slate-50/30">
                      <div className="flex items-center gap-3">
                        <div className="bg-brand-primary w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center text-white">
                          <ShoppingBasket className="w-4 h-4 md:w-5 md:h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm md:text-base">Keranjang Belanja</p>
                          <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">{cart.length} Jenis Barang</p>
                        </div>
                      </div>
                      <button 
                        onClick={handleClearCart}
                        className="text-[9px] md:text-[10px] font-black uppercase text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Reset
                      </button>
                    </div>

                    <div className="p-4 md:p-6 max-h-[150px] md:max-h-[250px] overflow-y-auto scrollbar-hide space-y-3 md:space-y-4">
                      {cart.map((item, idx) => {
                         const p = products.find(pr => pr.id === item.productId);
                         const isCustom = item.variantName === "Custom";
                         const v = p?.variants.find(va => va.name === (isCustom ? "1 kg" : item.variantName));
                         const displayPrice = (v?.price || 0) * item.quantity;
                         
                         return (
                           <div key={idx} className="flex gap-3 md:gap-4 items-center">
                            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-100 rounded-xl flex items-center justify-center p-2 border border-slate-100">
                              <img 
                                src={p?.image} 
                                onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }} 
                                className="w-full h-full object-contain" 
                                alt="" 
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-slate-700 truncate text-xs md:text-sm">{p?.name}</p>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] md:text-[10px] font-black text-brand-primary uppercase">
                                  {isCustom ? `${item.quantity} kg` : item.variantName}
                                </span>
                              </div>
                            </div>
                            <span className="font-black text-brand-primary text-xs md:text-sm">
                               Rp{displayPrice.toLocaleString("id-ID")}
                            </span>
                            <button 
                              onClick={() => setCart(prev => prev.filter((_, i) => i !== idx))}
                              className="text-red-300 hover:text-red-500 transition-colors p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="p-4 md:p-6 bg-white/50 border-t border-slate-100 space-y-4">
                      {isRedirectingToWA && (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="absolute inset-0 z-20 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center"
                        >
                          <div className="w-12 h-12 md:w-16 md:h-16 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mb-4" />
                          <p className="font-black text-brand-primary uppercase tracking-widest text-[10px] md:text-sm">Pesanan Sedang Dialihkan <br /> ke WhatsApp Ayah...</p>
                        </motion.div>
                      )}
                      
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-400 font-bold uppercase text-[9px] md:text-[10px] tracking-widest">Total Belanja</span>
                        <div className="text-right">
                          <p className="text-xl md:text-2xl font-black text-brand-primary leading-tight">Rp{totalCartPrice.toLocaleString("id-ID")}</p>
                          <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase">Belum termasuk ongkir*</p>
                        </div>
                      </div>

                      {finalTotal >= 2000 ? (
                        <button 
                          onClick={() => setIsCheckoutModalOpen(true)}
                          className="w-full bg-brand-primary text-white font-black py-3.5 md:py-4 rounded-xl md:rounded-2xl flex items-center justify-center gap-2 hover:scale-[1.02] transition-all shadow-xl shadow-brand-primary/20 text-xs md:text-base border-b-4 border-brand-primary/20"
                        >
                          Checkout Sekarang
                        </button>
                      ) : (
                        <div className="bg-slate-100 p-3 md:p-4 rounded-xl md:rounded-2xl text-center">
                          <p className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest leading-normal">Minimal Belanja Rp2.000 <br /> (Sisa Rp{(2000 - finalTotal).toLocaleString("id-ID")})</p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Privacy-First Modal Popup */}
            <AnimatePresence>
              {isCheckoutModalOpen && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
                >
                  <motion.div 
                    initial={{ scale: 0.9, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.9, y: 20 }}
                    className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
                  >
                    <button 
                      onClick={() => setIsCheckoutModalOpen(false)}
                      className="absolute top-6 right-6 w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition-all z-10"
                    >
                      <X className="w-5 h-5" />
                    </button>

                    <div className="p-8 md:p-10 flex-1 overflow-y-auto scrollbar-hide">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-14 h-14 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary">
                          <ReceiptText className="w-8 h-8" />
                        </div>
                        <div>
                          <h3 className="store-title text-2xl text-slate-800">🔒 Formulir Pembayaran Privat</h3>
                          <p className="text-slate-500 text-xs font-bold uppercase tracking-widest opacity-60">Langsung Terkirim ke WA Ayah Toko</p>
                        </div>
                      </div>

                      <div className="space-y-8">
                        {cart.length === 0 ? (
                          <div className="py-12 flex flex-col items-center text-center space-y-5">
                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-3xl shadow-inner">🛒</div>
                            <div className="space-y-1">
                              <p className="font-black text-slate-800">Keranjang Belanja Kosong!</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Yuk pilih sembako dulu Pak/Bu!</p>
                            </div>
                            <button 
                              onClick={() => setIsCheckoutModalOpen(false)}
                              className="px-6 py-3 bg-brand-primary text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-brand-primary/20"
                            >
                              Balik ke Katalog
                            </button>
                          </div>
                        ) : (
                          <>
                            {/* Inputs */}
                            <div className="space-y-4">
                          <div className="relative">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Nama Lengkap</label>
                            <input 
                              type="text" 
                              placeholder="Ketik nama Ayah/Bunda (Maks 30 huruf)..."
                              value={customerName}
                              onChange={(e) => updateCustomerName(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all font-bold placeholder:font-medium"
                            />
                          </div>
                          <div className="relative">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Alamat Pengiriman</label>
                            <textarea 
                              placeholder="Ketik alamat jelas (Contoh: Kp. Juara RT 01/02 No. 12)..."
                              value={customerAddress}
                              onChange={(e) => setCustomerAddress(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all font-bold placeholder:font-medium resize-none min-h-[80px]"
                            />
                          </div>
                          <div className="relative">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Metode Penyelenggaraan / Penyerahan</label>
                            <div className="grid grid-cols-2 gap-3">
                              <button 
                                onClick={() => setDeliveryMethod("Ambil")}
                                className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${deliveryMethod === "Ambil" ? "border-brand-primary bg-brand-primary/5 text-brand-primary" : "border-slate-50 bg-white text-slate-400"}`}
                              >
                                <Store className="w-5 h-5" />
                                <span className="text-[10px] font-black uppercase tracking-tight">Ambil Sendiri</span>
                              </button>
                              <button 
                                onClick={() => setDeliveryMethod("Ojek")}
                                className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${deliveryMethod === "Ojek" ? "border-brand-primary bg-brand-primary/5 text-brand-primary" : "border-slate-50 bg-white text-slate-400"}`}
                              >
                                <Plus className="w-5 h-5" />
                                <span className="text-[10px] font-black uppercase tracking-tight">Kirim via Ojek</span>
                              </button>
                            </div>
                            <p className="text-[9px] text-slate-400 mt-2 ml-1">* Ongkir ojek dibayar di tempat oleh pembeli.</p>
                          </div>
                        </div>

                        {/* Payment Method Selector */}
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Pilih Cara Bayar</label>
                          <div className="grid grid-cols-2 gap-3">
                            <button 
                              onClick={() => setPaymentMethod("COD")}
                              className={`p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${paymentMethod === "COD" ? "border-brand-primary bg-brand-primary/5 text-brand-primary" : "border-slate-50 bg-white text-slate-400"}`}
                            >
                              <User className="w-6 h-6" />
                              <span className="text-xs font-black uppercase tracking-tight">Tunai (COD)</span>
                            </button>
                            <button 
                              onClick={() => setPaymentMethod("Transfer")}
                              className={`p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${paymentMethod === "Transfer" ? "border-brand-primary bg-brand-primary/5 text-brand-primary" : "border-slate-50 bg-white text-slate-400"}`}
                            >
                              <QrCode className="w-6 h-6" />
                              <span className="text-xs font-black uppercase tracking-tight">QRIS / BRImo</span>
                            </button>
                          </div>
                        </div>

                        {/* Payment Details Container */}
                        {paymentMethod === "Transfer" && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="bg-emerald-50 rounded-3xl p-6 border border-emerald-100 space-y-4"
                          >
                            <div className="flex items-center gap-4">
                              <div className="bg-white p-2 rounded-xl border border-emerald-200">
                                <img 
                                  src="https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" 
                                  alt="QRIS Toko" 
                                  className="w-20 h-20 md:w-24 md:h-24 mix-blend-multiply"
                                />
                              </div>
                              <div className="space-y-1 flex-1">
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Detail Rekening Resmi</p>
                                <div className="flex flex-col gap-1.5">
                                  <div className="flex items-center gap-2">
                                    <p className="text-sm font-black text-slate-800 uppercase">BRI: 123456789090</p>
                                    <button 
                                      onClick={() => {
                                        navigator.clipboard.writeText("123456789090");
                                        setCopyFeedback(true);
                                        setTimeout(() => setCopyFeedback(false), 2000);
                                        setNotification({ msg: "Nomor Rekening Berhasil Disalin!", type: "success" });
                                      }}
                                      className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${copyFeedback ? "bg-emerald-600 text-white" : "bg-emerald-100 text-emerald-600 hover:bg-emerald-200"}`}
                                    >
                                      {copyFeedback ? "✅ Tersalin!" : "📋 Salin"}
                                    </button>
                                  </div>
                                  <p className="text-xs font-bold text-slate-600">a.n. Toko Bani Amin/ Fitri</p>
                                </div>
                                <div className="flex items-center gap-1.5 text-[9px] text-emerald-600 font-bold bg-white/50 w-fit px-2 py-1 rounded-lg border border-emerald-100 mt-2">
                                  <ShieldCheck className="w-3 h-3" />
                                  <span>Transfer Aman via BRImo</span>
                                </div>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-500 italic opacity-70">Salin No. Rekening di atas untuk pembayaran via BRImo atau M-Banking lainnya.</p>
                          </motion.div>
                        )}
                        </>
                        )}
                      </div>
                    </div>

                    {cart.length > 0 && (
                      <>
                        <div className="p-4 bg-emerald-50/50 border-t border-slate-100 flex items-center justify-center gap-6">
                          <div className="flex items-center gap-2">
                            <Lock className="w-3 h-3 text-emerald-600" />
                            <span className="text-[8px] font-black uppercase tracking-widest text-emerald-600">Encrypted Data</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Shield className="w-3 h-3 text-emerald-600" />
                            <span className="text-[8px] font-black uppercase tracking-widest text-emerald-600">Toko Verified Secure</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <EyeOff className="w-3 h-3 text-emerald-600" />
                            <span className="text-[8px] font-black uppercase tracking-widest text-emerald-600">Privacy First</span>
                          </div>
                        </div>
                        <div className="p-8 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
                          <div className="text-center md:text-left">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Total Belanja</p>
                            <p className="text-2xl md:text-3xl font-black text-brand-primary">Rp{finalTotal.toLocaleString("id-ID")}</p>
                          </div>
                          <button 
                            onClick={handleFinalSend}
                            disabled={isRedirectingToWA}
                            className="w-full md:w-auto bg-brand-primary text-white font-black px-10 py-5 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-brand-primary/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale"
                          >
                            {isRedirectingToWA ? (
                              <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Membuka WhatsApp...
                              </>
                            ) : (
                              <>
                                <Send className="w-5 h-5" />
                                Kirim Pesanan ke WA Ayah
                              </>
                            )}
                          </button>
                        </div>
                      </>
                    )}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.main>
        ) : (
          <motion.main 
            key="admin-view"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-7xl mx-auto px-4 py-8 md:py-16 no-print"
          >
            {/* Admin Notifications Panel */}
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="mb-10 bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="bg-indigo-50 px-8 py-5 border-b border-indigo-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 text-indigo-600" />
                  <h3 className="font-display font-black text-slate-800 uppercase tracking-tighter">🔔 Notifikasi Transaksi Real-time</h3>
                </div>
                {adminNotifications.length > 0 && (
                  <button 
                    onClick={() => setAdminNotifications([])}
                    className="text-[9px] font-black uppercase text-indigo-400 hover:text-indigo-600 transition-colors"
                  >
                    Bersihkan Semua
                  </button>
                )}
              </div>
              <div className="p-8">
                {adminNotifications.length > 0 ? (
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
                    {adminNotifications.map(notif => (
                      <motion.div 
                        initial={{ x: -10, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        key={notif.id} 
                        className="flex items-center justify-between p-5 bg-indigo-50/30 rounded-2xl border border-indigo-50 group hover:border-indigo-100 transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                             <ShoppingCart className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-black text-slate-800 leading-tight">{notif.message}</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase mt-1 tracking-widest">{notif.time.toLocaleTimeString()} - {notif.time.toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="w-2 h-2 bg-indigo-600 rounded-full animate-pulse group-hover:scale-125 transition-transform" />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
                       <Bot className="w-8 h-8 text-slate-200" />
                    </div>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">Belum ada aktivitas baru hari ini, Yah!</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Stock Warning Panel */}
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="mb-10 bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="bg-slate-50 px-8 py-5 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-brand-primary" />
                  <h3 className="font-display font-black text-slate-800 uppercase tracking-tighter">⚠️ Kontrol Stok & Barang</h3>
                </div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setIsAddProductModalOpen(true)}
                    className="flex items-center gap-2 bg-brand-primary text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-brand-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah Barang Baru
                  </button>
                  <div className="text-[10px] font-black uppercase text-slate-400">Scan Real-time: {currentTime.toLocaleTimeString()}</div>
                </div>
              </div>
              <div className="p-8">
                {lowStockItems.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {lowStockItems.map(p => (
                      <div 
                        key={p.id} 
                        className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${p.stock === 0 ? "bg-red-50 border-red-100 animate-pulse" : "bg-amber-50 border-amber-100"}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-white rounded-lg p-1.5 border border-slate-100">
                            <img 
                              src={p.image} 
                              onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                              className="w-full h-full object-contain" 
                              alt="" 
                            />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{p.name}</p>
                            <p className="text-[10px] font-black uppercase text-slate-400">ID: {p.id}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${p.stock === 0 ? "bg-red-500 text-white" : "bg-brand-accent text-white"}`}>
                            {p.stock === 0 ? "HABIS TOTAL" : "MENIPIS"}
                          </span>
                          <p className={`text-sm font-black mt-1 ${p.stock === 0 ? "text-red-600" : "text-amber-600"}`}>{p.stock} {getStockUnit(p.category, p.name)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-4 text-emerald-600 bg-emerald-50 p-8 rounded-[24px] border border-emerald-100">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xl font-black tracking-tight">🟢 Semua stok aman terkendali, Yah!</p>
                      <p className="text-sm font-medium opacity-70">Belum ada barang yang perlu kulakan mendadak hari ini. Kerja bagus Pak!</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Dashboard Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <div className="dashboard-card bg-emerald-50/50 border-emerald-100">
                <div className="bg-emerald-600 w-10 h-10 rounded-xl flex items-center justify-center text-white mb-3">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <p className="text-[10px] font-black uppercase text-emerald-600 tracking-wider">Total Omset</p>
                <p className="text-3xl font-black text-slate-800">Rp{dashboardStats.omset.toLocaleString("id-ID")}</p>
                <div className="absolute top-0 right-0 p-8 opacity-[0.03] rotate-12 pointer-events-none">
                  <TrendingUp className="w-32 h-32" />
                </div>
              </div>

              <div className="dashboard-card bg-brand-accent/10 border-brand-accent/20">
                <div className="bg-brand-accent text-brand-primary w-10 h-10 rounded-xl flex items-center justify-center mb-3">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <p className="text-[10px] font-black uppercase text-brand-primary tracking-wider">Laba Bersih (15%)</p>
                <p className="text-3xl font-black text-slate-800">Rp{dashboardStats.untung.toLocaleString("id-ID")}</p>
              </div>

              <div className="dashboard-card pt-10 col-span-1 lg:col-span-2">
                <p className="text-slate-400 font-bold italic text-sm">"Semoga laris manis dan berkah ya Ayah dagangannya! Doa anak-anak menyertai setiap langkah Ayah." ❤️</p>
                <div className="absolute top-6 right-8 opacity-10">
                  <Bot className="w-12 h-12" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Tables */}
              <div className="lg:col-span-8 space-y-12">
                {/* Stock Table */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="store-title text-3xl text-slate-800">Monitor Stok</h3>
                    <div className="px-4 py-1.5 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest border border-blue-100 animate-pulse">
                      Live Update Enabled
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50/50 border-b border-slate-50">
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Produk</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Harga/Varian</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Stok</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {products.map(p => (
                            <tr key={p.id} className={`group hover:bg-slate-50/70 transition-all ${lastUpdatedId === p.id ? "flash-glow" : ""}`}>
                              <td className="px-6 py-5">
                                <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200/50 p-2">
                                    <img 
                                  src={p.image} 
                                  loading="lazy"
                                  onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                                  className="w-full h-full object-contain" 
                                  alt="" 
                                />
                                  </div>
                                  <p className="font-bold text-slate-800">{p.name}</p>
                                </div>
                              </td>
                              <td className="px-6 py-5">
                                <div className="flex flex-wrap gap-2">
                                  {p.variants.map(v => (
                                    <span key={v.name} className="px-2 py-1 bg-slate-50 rounded-lg text-[10px] font-bold text-brand-primary border border-slate-100">
                                      {v.name}: Rp{v.price.toLocaleString("id-ID")}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="px-6 py-5 text-center">
                                <span className={`font-black text-lg ${p.stock <= 5 ? "text-red-500" : "text-slate-700"}`}>{p.stock}</span>
                                <span className="text-[10px] font-bold text-slate-400 ml-1 uppercase">{getStockUnit(p.category, p.name)}</span>
                              </td>
                              <td className="px-6 py-5">
                                {p.stock === 0 ? (
                                  <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-[10px] font-black uppercase">Habis</span>
                                ) : p.stock <= 10 ? (
                                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-[10px] font-black uppercase">Menipis</span>
                                ) : (
                                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase">Aman</span>
                                )}
                              </td>
                              <td className="px-6 py-5 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button 
                                    onClick={() => setEditingProduct(p)}
                                    className="p-2.5 bg-brand-primary/10 text-brand-primary rounded-xl hover:bg-brand-primary hover:text-white transition-all active:scale-95"
                                    title="Edit Barang"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteProduct(p.id)}
                                    className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all active:scale-95"
                                    title="Hapus Barang"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Mobile View: Card List for Stock */}
                    <div className="md:hidden divide-y divide-slate-100">
                      {products.map(p => (
                        <div key={p.id} className={`p-4 transition-colors ${lastUpdatedId === p.id ? "flash-glow" : ""}`}>
                          <div className="flex items-center gap-4">
                             <div className="w-14 h-14 bg-slate-50 rounded-xl p-2 border border-slate-100 shrink-0">
                               <img 
                                 src={p.image} 
                                 className="w-full h-full object-contain mix-blend-multiply" 
                                 alt="" 
                                 onError={(e) => {
                                   const target = e.target as HTMLImageElement;
                                   target.src = FALLBACK_IMAGE;
                                   target.className = target.className + " opacity-30 grayscale";
                                 }}
                               />
                             </div>
                             <div className="min-w-0 flex-1">
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{p.category}</p>
                               <p className="font-black text-slate-800 truncate">{p.name}</p>
                               <div className="flex items-center gap-2 mt-1">
                                 <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${p.stock === 0 ? "bg-red-500 text-white" : p.stock <= 10 ? "bg-brand-accent text-white" : "bg-emerald-500 text-white"}`}>
                                   {p.stock === 0 ? "Habis" : p.stock <= 10 ? "Menipis" : "Aman"}
                                 </span>
                                 <p className="text-xs font-black text-slate-700">{p.stock} {getStockUnit(p.category, p.name)}</p>
                               </div>
                             </div>
                             <div className="flex flex-col gap-2">
                               <button 
                                 onClick={() => setEditingProduct(p)}
                                 className="p-2.5 bg-brand-primary/10 text-brand-primary rounded-xl"
                               >
                                 <Edit3 className="w-4 h-4" />
                               </button>
                               <button 
                                 onClick={() => handleDeleteProduct(p.id)}
                                 className="p-2.5 bg-red-50 text-red-500 rounded-xl"
                               >
                                 <Trash2 className="w-4 h-4" />
                               </button>
                             </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-3">
                             {p.variants.map(v => (
                               <span key={v.name} className="px-2 py-1 bg-white rounded-lg text-[8px] font-bold text-slate-500 border border-slate-100">
                                 {v.name}: Rp{v.price.toLocaleString("id-ID")}
                               </span>
                             ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* History Table */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <History className="w-6 h-6 text-slate-400" />
                    <h3 className="store-title text-3xl text-slate-800">Pesanan Masuk</h3>
                  </div>
                  <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50/50 border-b border-slate-50">
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">ID / Waktu</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Pembeli</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Total</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {orders.map(order => (
                            <tr key={order.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-6 py-5">
                                <p className="font-bold text-slate-700 text-sm">#{order.id.split("-")[1]}</p>
                                <p className="text-[10px] font-bold text-slate-400">{order.timestamp.toLocaleTimeString("id-ID")}</p>
                              </td>
                              <td className="px-6 py-5">
                                <p className="font-bold text-slate-800">{order.customerName}</p>
                                <p className="text-xs text-slate-400 font-medium truncate max-w-[200px]">{order.customerAddress}</p>
                              </td>
                              <td className="px-6 py-5 text-right font-black text-brand-primary">
                                Rp{order.total.toLocaleString("id-ID")}
                              </td>
                              <td className="px-6 py-5 text-center">
                                <button 
                                  onClick={() => printToken(order)}
                                  className="p-3 bg-slate-100 rounded-xl text-slate-600 hover:bg-brand-primary hover:text-white transition-all shadow-sm active:scale-90"
                                  title="Cetak Struk"
                                >
                                  <Printer className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile View: Order Cards */}
                    <div className="md:hidden divide-y divide-slate-100">
                      {orders.map(order => (
                        <div key={order.id} className="p-4 space-y-3">
                          <div className="flex justify-between items-start gap-4">
                             <div className="min-w-0 flex-1">
                               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">#{order.id.split("-")[1]} • {order.timestamp.toLocaleTimeString("id-ID")}</p>
                               <p className="font-black text-slate-800 text-sm leading-tight truncate">{order.customerName}</p>
                               <p className="text-[10px] text-slate-400 font-medium line-clamp-1 mt-0.5">{order.customerAddress}</p>
                             </div>
                             <div className="text-right shrink-0">
                               <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Total</p>
                               <p className="font-black text-brand-primary text-sm">Rp{order.total.toLocaleString("id-ID")}</p>
                             </div>
                          </div>
                          <div className="flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                             <div className="flex gap-2">
                                <span className={`text-[8px] font-black px-2 py-0.5 rounded-full ${order.paymentMethod === "COD" ? "bg-amber-100 text-amber-600" : "bg-emerald-100 text-emerald-600"}`}>
                                  {order.paymentMethod}
                                </span>
                             </div>
                             <button 
                               onClick={() => setSelectedOrderForPrint(order)}
                               className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 text-[9px] font-black text-brand-primary shadow-sm"
                             >
                               <Printer className="w-3 h-3" />
                               Print
                             </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {orders.length === 0 && (
                      <div className="p-12 text-center text-slate-400 border-t border-slate-50">
                        <History className="w-12 h-12 mx-auto mb-4 opacity-20" />
                        <p className="font-bold italic">Belum ada pesanan masuk hari ini, Ayah!</p>
                      </div>
                    )}
                         {/* Desktop Sidebar / Mobile Bottom Sheet: AI Assistant */}
              <div className={`lg:col-span-4 ${isChatOpen ? "fixed inset-0 z-[200] lg:relative lg:inset-auto" : "hidden lg:block"} lg:sticky lg:top-32`}>
                {/* Mobile Backdrop */}
                {isChatOpen && <div className="lg:hidden absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsChatOpen(false)} />}
                
                <motion.div 
                  initial={isChatOpen ? { y: "100%" } : { opacity: 1 }}
                  animate={isChatOpen ? { y: 0 } : { opacity: 1 }}
                  className="bg-white rounded-[32px] md:rounded-[32px] rounded-b-none lg:rounded-[32px] border border-slate-100 shadow-2xl lg:shadow-xl overflow-hidden flex flex-col h-[85vh] lg:h-[700px] absolute bottom-0 left-0 right-0 lg:relative lg:bottom-auto"
                >
                  <div className="p-6 bg-brand-primary flex items-center justify-between text-white shrink-0">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                        <Bot className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-black tracking-widest text-[10px] uppercase opacity-70">AI Assistant</p>
                        <p className="font-bold text-lg">Asisten Ayah</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse shadow-glow shadow-green-400" />
                      <button onClick={() => setIsChatOpen(false)} className="lg:hidden w-8 h-8 flex items-center justify-center bg-white/10 rounded-full">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide bg-slate-50/30">
                    {chatMessages.length === 0 && (
                      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-center space-y-4">
                        <div className="bg-blue-600 w-12 h-12 rounded-2xl flex items-center justify-center text-white mx-auto shadow-lg shadow-blue-500/20">
                          <MessageSquare className="w-6 h-6" />
                        </div>
                        <p className="text-sm text-blue-700 font-bold leading-relaxed">
                          "Ayah bisa ketik perintah di bawah untuk ganti harga, ganti stok, atau nambah barang baru lho!"
                        </p>
                      </div>
                    )}

                    {chatMessages.map(msg => (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        key={msg.id} 
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div className={`max-w-[85%] ${msg.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}`}>
                          <p className="font-medium whitespace-pre-wrap">{msg.text}</p>
                          <p className={`text-[9px] mt-2 font-bold uppercase tracking-widest opacity-40 ${msg.role === "user" ? "text-right" : ""}`}>
                            {msg.timestamp.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>

                  <div className="p-6 bg-white border-t border-slate-100 shrink-0">
                    <form onSubmit={handleChatSubmit} className="relative">
                      <input 
                        type="text" 
                        placeholder="Ketik perintah Ayah..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 pr-16 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all placeholder:font-medium shadow-sm transition-all focus:shadow-md"
                      />
                      <button 
                        type="submit"
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-brand-primary text-white p-3 rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg shadow-brand-primary/20"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                </motion.div>
              </div>

              {/* Mobile Chat Trigger */}
              {!isChatOpen && (
                <button 
                  onClick={() => setIsChatOpen(true)}
                  className="lg:hidden fixed bottom-6 right-6 w-16 h-16 bg-brand-primary text-white rounded-full shadow-2xl flex items-center justify-center z-[80] animate-bounce"
                >
                  <Bot className="w-8 h-8" />
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 border-2 border-white rounded-full flex items-center justify-center text-[8px] font-black">1</div>
                </button>
              )}         </div>
                </div>
              </div>
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Add Product Modal */}
      <AnimatePresence>
        {isAddProductModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl p-8 md:p-12 relative my-auto"
            >
              <button 
                onClick={() => setIsAddProductModalOpen(false)}
                className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>

              <div className="space-y-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary mx-auto mb-4">
                    <Plus className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight">Tambah Barang Baru</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Lengkapi data produk untuk katalog Ayah</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column: Image Capture */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Foto Produk</label>
                    <div className="aspect-square bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center relative overflow-hidden group">
                      {newProductData.image ? (
                        <>
                          <img 
                            src={newProductData.image} 
                            onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                            className="w-full h-full object-contain mix-blend-multiply" 
                            alt="Preview" 
                          />
                          <button 
                            onClick={() => setNewProductData(prev => ({ ...prev, image: "" }))}
                            className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <div className="text-center space-y-4 p-6">
                          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                            <ImageIcon className="w-8 h-8 text-slate-300" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] font-black text-slate-400 uppercase">Belum ada foto</p>
                            <p className="text-[9px] font-bold text-slate-300 leading-tight">Ambil dari kamera atau pilih file galeri</p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex items-center justify-center gap-2 bg-white border border-slate-200 p-4 rounded-2xl cursor-pointer hover:bg-slate-50 active:scale-95 transition-all shadow-sm">
                        <Camera className="w-5 h-5 text-brand-primary" />
                        <span className="text-[10px] font-black uppercase">Kamera</span>
                        <input type="file" accept="image/*" capture="environment" onChange={handleImageCapture} className="hidden" />
                      </label>
                      <label className="flex items-center justify-center gap-2 bg-white border border-slate-200 p-4 rounded-2xl cursor-pointer hover:bg-slate-50 active:scale-95 transition-all shadow-sm">
                        <Upload className="w-5 h-5 text-brand-primary" />
                        <span className="text-[10px] font-black uppercase">Galeri</span>
                        <input type="file" accept="image/*" onChange={handleImageCapture} className="hidden" />
                      </label>
                    </div>
                  </div>

                  {/* Right Column: Form Data */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Nama Barang</label>
                      <input 
                        type="text" 
                        placeholder="Contoh: Sabun Lifebuoy Cair"
                        value={newProductData.name}
                        onChange={(e) => setNewProductData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all placeholder:font-medium"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Kategori</label>
                      <select 
                        value={newProductData.category}
                        onChange={(e) => setNewProductData(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all appearance-none"
                      >
                        <option value="Mie">Mie Instan</option>
                        <option value="Minuman">Minuman / Sachet</option>
                        <option value="Sabun">Sabun / Deterjen</option>
                        <option value="Pokok">Sembako Pokok</option>
                        <option value="Lainnya">Lain-lain</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Stok Awal</label>
                        <input 
                          type="number" 
                          value={newProductData.stock}
                          onChange={(e) => setNewProductData(prev => ({ ...prev, stock: parseInt(e.target.value) || 0 }))}
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Satuan</label>
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-xs font-bold text-slate-400 uppercase">
                          {getStockUnit(newProductData.category || "Lainnya", newProductData.name)}
                        </div>
                      </div>
                    </div>

                    {/* Simple Variant Management */}
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Harga & Varian</label>
                      {newProductData.variants?.map((v, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="Varian"
                            value={v.name}
                            onChange={(e) => {
                              const newV = [...(newProductData.variants || [])];
                              newV[idx].name = e.target.value;
                              setNewProductData(prev => ({ ...prev, variants: newV }));
                            }}
                            className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-[10px] font-bold outline-none"
                          />
                          <input 
                            type="number" 
                            placeholder="Harga"
                            value={v.price}
                            onChange={(e) => {
                              const newV = [...(newProductData.variants || [])];
                              newV[idx].price = parseInt(e.target.value) || 0;
                              setNewProductData(prev => ({ ...prev, variants: newV }));
                            }}
                            className="w-24 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-[10px] font-bold outline-none"
                          />
                          {idx > 0 && (
                            <button 
                              onClick={() => {
                                const newV = (newProductData.variants || []).filter((_, i) => i !== idx);
                                setNewProductData(prev => ({ ...prev, variants: newV }));
                              }}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button 
                        onClick={() => {
                          setNewProductData(prev => ({ 
                            ...prev, 
                            variants: [...(prev.variants || []), { name: "", price: 0 }] 
                          }));
                        }}
                        className="text-[9px] font-black uppercase text-brand-primary hover:underline ml-1"
                      >
                        + Tambah Varian Lain
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    onClick={() => setIsAddProductModalOpen(false)}
                    className="flex-1 py-5 rounded-[24px] font-black text-xs uppercase tracking-widest text-slate-400 bg-slate-50 hover:bg-slate-100 transition-all active:scale-95"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={handleAddNewProduct}
                    className="flex-1 py-5 rounded-[24px] font-black text-xs uppercase tracking-widest text-white bg-brand-primary shadow-xl shadow-brand-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Simpan Barang
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingProduct && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl p-8 md:p-12 relative my-auto"
            >
              <button 
                onClick={() => setEditingProduct(null)}
                className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>

              <div className="space-y-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary mx-auto mb-4">
                    <Edit3 className="w-8 h-8" />
                  </div>
                  <h2 className="text-2xl font-black text-slate-800 tracking-tight">Edit Data Barang</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Update harga, stok, atau varian produk</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Column: Image Update */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Foto Produk</label>
                    <div className="aspect-square bg-slate-50 rounded-[32px] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center relative overflow-hidden group">
                      {editingProduct.image ? (
                        <>
                          <img 
                            src={editingProduct.image} 
                            onError={(e) => { (e.target as HTMLImageElement).src = FALLBACK_IMAGE; }}
                            className="w-full h-full object-contain mix-blend-multiply" 
                            alt="Preview" 
                          />
                          <button 
                            onClick={() => setEditingProduct({...editingProduct, image: ""})}
                            className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <div className="text-center space-y-4 p-6">
                          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                            <ImageIcon className="w-8 h-8 text-slate-300" />
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex items-center justify-center gap-2 bg-white border border-slate-200 p-4 rounded-2xl cursor-pointer hover:bg-slate-50 active:scale-95 transition-all shadow-sm text-center">
                        <Camera className="w-4 h-4 text-brand-primary" />
                        <span className="text-[9px] font-black uppercase">Ambil Foto</span>
                        <input type="file" accept="image/*" capture="environment" onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => setEditingProduct({...editingProduct, image: reader.result as string});
                            reader.readAsDataURL(file);
                          }
                        }} className="hidden" />
                      </label>
                      <label className="flex items-center justify-center gap-2 bg-white border border-slate-200 p-4 rounded-2xl cursor-pointer hover:bg-slate-50 active:scale-95 transition-all shadow-sm text-center">
                        <Upload className="w-4 h-4 text-brand-primary" />
                        <span className="text-[9px] font-black uppercase">Galeri</span>
                        <input type="file" accept="image/*" onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => setEditingProduct({...editingProduct, image: reader.result as string});
                            reader.readAsDataURL(file);
                          }
                        }} className="hidden" />
                      </label>
                    </div>
                  </div>

                  {/* Right Column: Form Data */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Nama Barang</label>
                      <input 
                        type="text" 
                        value={editingProduct.name}
                        onChange={(e) => setEditingProduct({...editingProduct, name: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3 text-sm font-bold outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Kategori</label>
                      <select 
                        value={editingProduct.category}
                        onChange={(e) => setEditingProduct({...editingProduct, category: e.target.value})}
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3 text-sm font-bold outline-none"
                      >
                        <option value="Mie">Mie Instan</option>
                        <option value="Minuman">Minuman / Sachet</option>
                        <option value="Sabun">Sabun / Deterjen</option>
                        <option value="Pokok">Sembako Pokok</option>
                        <option value="Lainnya">Lain-lain</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Stok</label>
                        <input 
                          type="number" 
                          value={editingProduct.stock}
                          onChange={(e) => setEditingProduct({...editingProduct, stock: parseInt(e.target.value) || 0})}
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3 text-sm font-bold outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-1.5 block">Satuan</label>
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl px-5 py-3 text-xs font-bold text-slate-400 uppercase">
                          {getStockUnit(editingProduct.category, editingProduct.name)}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 max-h-[150px] overflow-y-auto pr-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Varian & Harga (Rp)</label>
                      {editingProduct.variants.map((v, idx) => (
                        <div key={idx} className="flex gap-2">
                          <input 
                            type="text" 
                            value={v.name}
                            onChange={(e) => {
                              const newV = [...editingProduct.variants];
                              newV[idx].name = e.target.value;
                              setEditingProduct({...editingProduct, variants: newV});
                            }}
                            className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-[10px] font-bold outline-none"
                          />
                          <input 
                            type="number" 
                            value={v.price}
                            onChange={(e) => {
                              const newV = [...editingProduct.variants];
                              newV[idx].price = parseInt(e.target.value) || 0;
                              setEditingProduct({...editingProduct, variants: newV});
                            }}
                            className="w-24 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-[10px] font-bold outline-none"
                          />
                          <button 
                            onClick={() => {
                              const newV = editingProduct.variants.filter((_, i) => i !== idx);
                              setEditingProduct({...editingProduct, variants: newV});
                            }}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button 
                        onClick={() => setEditingProduct({...editingProduct, variants: [...editingProduct.variants, {name: "Baru", price: 0}]})}
                        className="text-[9px] font-black uppercase text-brand-primary hover:underline ml-1"
                      >
                        + Tambah Varian
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    onClick={() => setEditingProduct(null)}
                    className="flex-1 py-5 rounded-[24px] font-black text-xs uppercase tracking-widest text-slate-400 bg-slate-50 hover:bg-slate-100 transition-all active:scale-95"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={handleSaveEdit}
                    className="flex-1 py-5 rounded-[24px] font-black text-xs uppercase tracking-widest text-white bg-brand-primary shadow-xl shadow-brand-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Login Modal Container */}
      <AnimatePresence>
        {isLoginModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-sm rounded-[40px] shadow-2xl p-10 relative"
            >
              <button 
                onClick={() => setIsLoginModalOpen(false)}
                className="absolute top-6 right-6 w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition-all"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center space-y-8">
                <div className="bg-brand-primary w-20 h-20 rounded-[28px] flex items-center justify-center text-white mx-auto shadow-2xl shadow-brand-primary/20 rotate-12 transition-transform hover:rotate-0 duration-500">
                  <LayoutDashboard className="w-10 h-10" />
                </div>
                <div>
                  <h2 className="store-title text-3xl text-slate-800">Login Admin</h2>
                  <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1 opacity-60">Khusus Untuk Ayah & Ibu Toko</p>
                </div>

                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div className="relative">
                    <input 
                      type={passwordVisible ? "text" : "password"} 
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-5 text-center text-lg font-black tracking-[0.4em] focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all placeholder:tracking-normal placeholder:font-medium"
                    />
                    <button 
                      type="button"
                      onClick={() => setPasswordVisible(!passwordVisible)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-brand-primary transition-colors"
                    >
                      {passwordVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-brand-primary text-white font-black py-5 rounded-[20px] hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-brand-primary/20 flex items-center justify-center gap-2"
                  >
                    Masuk Ke Sistem
                  </button>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden Print Receipt Template */}
      <div id="print-area" className="hidden">
        {selectedOrderForPrint && (
          <div className="p-4 bg-white text-center">
            <h2 className="font-black text-xl mb-1 uppercase tracking-tighter">TOKO BANI AMIN</h2>
            <p className="text-[10pt] mb-1">Pasar Sembako Tetangga</p>
            <p className="text-[8pt] text-slate-500 mb-4 italic">Alamat: Kampung Juara Vibe No. 1</p>
            <div className="border-t border-dashed border-slate-300 my-4" />
            
            <div className="text-left space-y-1 text-[9pt] mb-4">
              <div className="flex justify-between">
                <span>No. TRX:</span>
                <span className="font-bold">{selectedOrderForPrint.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Tanggal:</span>
                <span>{selectedOrderForPrint.timestamp.toLocaleDateString("id-ID")}</span>
              </div>
              <div className="flex justify-between">
                <span>Pukul:</span>
                <span>{selectedOrderForPrint.timestamp.toLocaleTimeString("id-ID")}</span>
              </div>
              <div className="flex justify-between">
                <span>Pelanggan:</span>
                <span className="font-bold uppercase">{selectedOrderForPrint.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span>Pembayaran:</span>
                <span className="font-bold">{selectedOrderForPrint.paymentMethod}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-slate-300 my-4" />
            
            <div className="space-y-2 text-left text-[9pt]">
              {selectedOrderForPrint.items.map((item, idx) => (
                <div key={idx}>
                  <div className="flex justify-between font-bold">
                    <span>{item.productName}</span>
                    <span>Rp {(item.price * item.quantity).toLocaleString("id-ID")}</span>
                  </div>
                  <div className="flex justify-between text-[8pt] text-slate-600">
                    <span>- {item.variantName} x {item.quantity}</span>
                    <span>@ Rp {item.price.toLocaleString("id-ID")}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-slate-300 my-4" />
            
            <div className="space-y-1 text-[9pt]">
              <div className="flex justify-between">
                <span className="font-bold">Total Belanja:</span>
                <span>Rp {selectedOrderForPrint.subtotal.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span className="font-bold">Biaya Antar ({selectedOrderForPrint.deliveryMethod}):</span>
                <span>Rp {selectedOrderForPrint.deliveryFee.toLocaleString("id-ID")}</span>
              </div>
              <div className="flex justify-between text-lg font-black mt-2">
                <span>TOTAL:</span>
                <span>Rp {selectedOrderForPrint.total.toLocaleString("id-ID")}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-slate-300 my-4" />
            
            <p className="text-[10pt] font-black uppercase mt-4">--- TERIMA KASIH ---</p>
            <p className="text-[8pt] text-slate-500 mt-2 italic">Data Anda Aman & Privat. <br /> Berkah Melimpah untuk Tetangga!</p>
          </div>
        )}
      </div>

      {/* Floating Buttons: Back to Top & Mobile Chat */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-4 z-[80] no-print">
        <AnimatePresence>
          {showBackToTop && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="w-14 h-14 bg-white text-brand-primary rounded-full shadow-2xl flex items-center justify-center border border-slate-100 active:scale-90 transition-transform"
            >
              <TrendingUp className="w-6 h-6 rotate-[-90deg] translate-y-[-1px]" />
            </motion.button>
          )}
        </AnimatePresence>

        {!isChatOpen && (
          <button 
            onClick={() => setIsChatOpen(true)}
            className="w-16 h-16 bg-brand-primary text-white rounded-full shadow-2xl flex items-center justify-center z-[80] animate-bounce relative"
          >
            <Bot className="w-8 h-8" />
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 border-2 border-white rounded-full flex items-center justify-center text-[8px] font-black">1</div>
          </button>
        )}
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-[300] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 min-w-[320px] ${
              notification.type === "success" ? "bg-emerald-600 text-white" : 
              notification.type === "error" ? "bg-red-600 text-white" : 
              "bg-amber-500 text-white"
            }`}
          >
            {notification.type === "success" ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
            <span className="font-bold text-sm tracking-tight">{notification.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Branding */}
      <footer className="pb-32 pt-10 text-center opacity-40 px-6">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-300 mb-2">© 2026 TOKO BANI AMIN</p>
        <p className="text-[11px] font-bold italic text-slate-400">"Semoga laris manis dan berkah ya Ayah! Doa anak-anak menyertai setiap langkah Ayah." ❤️</p>
      </footer>
    </div>
  );
}
